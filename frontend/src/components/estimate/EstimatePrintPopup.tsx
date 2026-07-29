import Button from "devextreme-react/button";
import Popup from "devextreme-react/popup";
import { useEffect, useState } from "react";
import { fetchEstimateForPrint, type ManagedEstimate, type ManagedEstimateDetail, type SaveEstimateItemRequest } from "../../services/estimateService";
import {
  defaultSettings,
  fetchSettings,
  readCachedSettings,
  settingsChangedEventName,
  type SystemSettings
} from "../../services/settingsService";
import { showMessage } from "../../utils/notify";

type EstimatePrintPopupProps = {
  visible: boolean;
  estimate: ManagedEstimate | null;
  onClose: () => void;
};

const printLogoPath = "/assets/mpls-logo.png";
const printStampPath = "/assets/mpls-stamp.png";

type PrintSettings = Pick<SystemSettings, "companyName" | "businessNo" | "ceoName" | "companyTel" | "companyFax" | "companyEmail" | "companyAddress" | "companyLogoDataUrl" | "estimateValidityText">;

const formatNumber = (value: number | null | undefined) => Number(value ?? 0).toLocaleString();
const formatAmount = (value: number | null | undefined) => {
  const amount = Number(value ?? 0);
  return amount === 0 ? "-" : amount.toLocaleString();
};
const calculateSupply = (unitPrice: number | null | undefined, discountRate: number | null | undefined) =>
  Number(unitPrice ?? 0) - Number(unitPrice ?? 0) * (Math.min(100, Math.max(0, Number(discountRate ?? 0))) / 100);
const calculateMaintenanceSupply = (
  unitPrice: number | null | undefined,
  discountRate: number | null | undefined
) => Math.max(calculateSupply(unitPrice, discountRate), 0);
const isSpecOnlyItem = (item: SaveEstimateItemRequest) => String(item.itemCode ?? "").toUpperCase() === "Z001";
const getPrintableItemCells = (item: SaveEstimateItemRequest, includeConstruction: boolean) =>
  isSpecOnlyItem(item)
    ? {
        itemName: "",
        spec: item.spec ?? "",
        constructionPrice: "",
        unitPrice: "",
        discountRate: "",
        supply: "",
        remark: item.remark ?? ""
      }
    : {
        itemName: item.itemName ?? "",
        spec: item.spec ?? "",
        constructionPrice: includeConstruction ? formatAmount(item.constructionPrice) : "",
        unitPrice: formatAmount(item.unitPrice),
        discountRate: `${formatNumber(item.discountRate)}%`,
        supply: formatAmount(calculateMaintenanceSupply(item.unitPrice, item.discountRate)),
        remark: item.remark ?? ""
      };
const formatKoreanDate = (value: string | null | undefined) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return value ?? "";
  return `${date.getFullYear()}년 ${String(date.getMonth() + 1).padStart(2, "0")}월 ${String(date.getDate()).padStart(2, "0")}일`;
};
const escapeHtml = (value: string | number | null | undefined) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

function toPrintSettings(settings: SystemSettings): PrintSettings {
  return {
    companyName: settings.companyName,
    businessNo: settings.businessNo,
    ceoName: settings.ceoName,
    companyTel: settings.companyTel,
    companyFax: settings.companyFax,
    companyEmail: settings.companyEmail,
    companyAddress: settings.companyAddress,
    companyLogoDataUrl: settings.companyLogoDataUrl,
    estimateValidityText: settings.estimateValidityText
  };
}

function getPrintSettings(): PrintSettings {
  try {
    return toPrintSettings(readCachedSettings());
  } catch {
    return toPrintSettings(defaultSettings);
  }
}

export default function EstimatePrintPopup({ visible, estimate, onClose }: EstimatePrintPopupProps) {
  const [detail, setDetail] = useState<ManagedEstimateDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [printSettings, setPrintSettings] = useState<PrintSettings>(() => getPrintSettings());

  useEffect(() => {
    const refreshPrintSettings = () => {
      fetchSettings()
        .then((settings) => setPrintSettings(toPrintSettings(settings)))
        .catch(() => setPrintSettings(getPrintSettings()));
    };

    window.addEventListener(settingsChangedEventName, refreshPrintSettings);
    window.addEventListener("storage", refreshPrintSettings);
    window.addEventListener("focus", refreshPrintSettings);

    return () => {
      window.removeEventListener(settingsChangedEventName, refreshPrintSettings);
      window.removeEventListener("storage", refreshPrintSettings);
      window.removeEventListener("focus", refreshPrintSettings);
    };
  }, []);

  useEffect(() => {
    if (visible) {
      fetchSettings()
        .then((settings) => setPrintSettings(toPrintSettings(settings)))
        .catch(() => setPrintSettings(getPrintSettings()));
    }
  }, [visible]);

  useEffect(() => {
    if (!visible) return undefined;

    const timer = window.setInterval(() => {
      fetchSettings()
        .then((settings) => setPrintSettings(toPrintSettings(settings)))
        .catch(() => setPrintSettings(getPrintSettings()));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [visible]);

  useEffect(() => {
    if (!visible || !estimate) {
      setDetail(null);
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    fetchEstimateForPrint(estimate.estimateId)
      .then((nextDetail) => {
        if (isMounted) {
          setDetail(nextDetail);
        }
      })
      .catch((error) => {
        showMessage(error instanceof Error ? error.message : "견적서 출력 정보를 불러오지 못했습니다.", "error");
        onClose();
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [estimate, onClose, visible]);

  const source = detail?.estimate ?? estimate;
  const items = detail?.items ?? [];
  const includeConstruction = source?.constructionIncludedYn === "Y";
  const constructionSubtotal = items.reduce((sum, item) => sum + Number(item.constructionPrice ?? 0), 0);
  const constructionDiscountAmount = Math.min(constructionSubtotal, Math.max(0, Number(source?.constructionDiscountAmount ?? 0)));
  const constructionTotal = includeConstruction ? constructionSubtotal - constructionDiscountAmount : 0;
  const maintenanceSupplyTotal = items.reduce((sum, item) => sum + calculateMaintenanceSupply(item.unitPrice, item.discountRate), 0);
  const netSupplyTotal = includeConstruction ? maintenanceSupplyTotal : source ? Math.max(Number(source.subtotal ?? 0), 0) : 0;
  const printTax = source ? Number(source.tax ?? 0) : 0;
  const printTotal = netSupplyTotal + printTax;
  const estimateAmountText = includeConstruction ? "하단 참조" : `${formatAmount(printTotal)} 원`;

  const printEstimate = () => {
    if (!source) return;
    const activePrintSettings = printSettings;
    const activeLogoPath = activePrintSettings.companyLogoDataUrl || printLogoPath;
    setPrintSettings(activePrintSettings);

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const rows =
      items.length > 0
        ? items
            .map(
              (item) => {
                const cells = getPrintableItemCells(item, includeConstruction);
                return `
                <tr>
                  <td>${escapeHtml(cells.itemName)}</td>
                  <td>${escapeHtml(cells.spec)}</td>
                  ${includeConstruction ? `<td class="number">${escapeHtml(cells.constructionPrice)}</td>` : ""}
                  <td class="number">${escapeHtml(cells.unitPrice)}</td>
                  <td class="number">${escapeHtml(cells.discountRate)}</td>
                  <td class="number">${escapeHtml(cells.supply)}</td>
                  <td>${escapeHtml(cells.remark)}</td>
                </tr>
              `;
              }
            )
            .join("")
        : `<tr><td colspan="${includeConstruction ? 7 : 6}">등록된 상세 품목이 없습니다.</td></tr>`;

    const documentHtml = `
      <!doctype html>
      <html lang="ko">
        <head>
          <meta charset="utf-8" />
          <title>${escapeHtml(source.estimateNo)} 견적서</title>
          <style>
            @page { size: A4 portrait; margin: 14mm; }
            * { box-sizing: border-box; }
            body { margin: 0; color: #111827; font-family: "Malgun Gothic", Arial, sans-serif; font-size: 13px; }
            .paper, .paper * { font-family: "Malgun Gothic", Arial, sans-serif; font-size: 13px; }
            .paper { width: 100%; }
            .quote-title-row { position: relative; min-height: 46px; }
            .quote-title { margin: 0; text-align: center; font-size: 28px; font-weight: 900; letter-spacing: 10px; text-decoration: underline; text-underline-offset: 5px; }
            .quote-top { display: grid; grid-template-columns: minmax(0, 1fr); align-items: end; gap: 16px; margin-top: 0; }
            .recipient { font-size: 13px; font-weight: 900; }
            .recipient-name { font-size: 20px; font-weight: 900; }
            .logo { position: absolute; right: 0; top: -2px; width: 138px; max-height: 48px; object-fit: contain; }
            .print-date { margin-top: -2px; text-align: right; font-size: 13px; font-weight: 900; }
            .top-rule { height: 2px; margin: 2px 0 4px; background: #111827; }
            .quote-head-grid { display: grid; grid-template-columns: minmax(0, 48%) minmax(0, 52%); gap: 10px; align-items: start; }
            .amount-box { display: grid; grid-template-columns: 78px 1fr; width: 273px; border: 2px solid #111827; font-weight: 900; }
            .amount-box span { min-height: 44px; padding: 11px 6px; text-align: center; font-size: 15px; }
            .amount-box span:first-child { border-right: 1px solid #111827; }
            .validity { margin-top: 2px; font-size: 13px; }
            .company-info { position: relative; display: grid; gap: 1px; min-height: 112px; padding-right: 92px; font-size: 13px; font-weight: 800; }
            .company-info div { display: grid; grid-template-columns: 88px minmax(0, 1fr); gap: 5px; line-height: 2; }
            .company-info span { text-align: justify; text-align-last: justify; }
            .company-info strong { white-space: pre-wrap; word-break: keep-all; }
            .company-info .contact-row { grid-template-columns: 88px minmax(0, 1fr); }
            .stamp { position: absolute; right: 94px; top: 65px; width: 58px; height: 58px; object-fit: contain; opacity: 0.76; pointer-events: none; }
            .quote-name { display: flex; justify-content: space-between; gap: 16px; margin-top: 6px; font-size: 13px; font-weight: 900; }
            .quote-name small { font-size: 13px; }
            table { width: 100%; margin-top: 6px; border-collapse: collapse; table-layout: fixed; }
            th, td { border: 1px solid #d1d5db; padding: 7px 6px; line-height: 1.35; word-break: break-word; overflow-wrap: anywhere; white-space: normal; }
            tbody td { font-size: 12px; }
            th { background: #f3f4f6; text-align: center; font-weight: 900; }
            .number { text-align: right; }
            .bottom { display: grid; grid-template-columns: minmax(0, 1fr) 280px; align-items: start; gap: 18px; margin-top: 20px; }
            .memo { min-height: 96px; border: 1px solid #d1d5db; padding: 10px; }
            .memo p { margin: 8px 0 0; white-space: pre-wrap; }
            dl { margin: 0; border: 1px solid #d1d5db; align-self: start; }
            dl div { display: grid; grid-template-columns: 100px 1fr; min-height: 38px; border-bottom: 1px solid #d1d5db; }
            dl div:last-child { border-bottom: 0; }
            dt, dd { margin: 0; padding: 9px 10px; }
            dt { background: #f3f4f6; font-weight: 900; }
            dd { text-align: right; font-weight: 800; }
            .total dt, .total dd { background: #111827; color: #fff; font-size: 13px; }
            .quote-title { font-size: 28px; }
          </style>
        </head>
        <body>
          <main class="paper">
            <div class="quote-title-row">
              <h1 class="quote-title">견 적 서</h1>
              <img class="logo" src="${escapeHtml(activeLogoPath)}" alt="${escapeHtml(activePrintSettings.companyName)}" />
            </div>
            <section class="quote-top">
              <div class="recipient"><span class="recipient-name">${escapeHtml(source.customerName)}</span> 귀중</div>
            </section>
            <div class="print-date">일자: ${escapeHtml(formatKoreanDate(source.estimateDate))}</div>
            <div class="top-rule"></div>
            <section class="quote-head-grid">
              <div>
                <div class="amount-box">
                  <span>견적금액</span>
                  <span>${escapeHtml(estimateAmountText)}</span>
                </div>
                <div class="validity">유효기간 : ${escapeHtml(activePrintSettings.estimateValidityText)}</div>
              </div>
              <div class="company-info">
                <div><span>회 사 명</span><strong>: ${escapeHtml(activePrintSettings.companyName)}</strong></div>
                <div><span>주 소</span><strong>: ${escapeHtml(activePrintSettings.companyAddress || "-")}</strong></div>
                <div><span>대 표 자</span><strong>: ${escapeHtml(activePrintSettings.ceoName || "-")}</strong></div>
                <div class="contact-row"><span>TEL / FAX</span><strong>: ${escapeHtml(activePrintSettings.companyTel || "-")} / ${escapeHtml(activePrintSettings.companyFax || "-")}</strong></div>
                <img class="stamp" src="${printStampPath}" alt="도장" />
              </div>
            </section>
            <div class="quote-name">
              <span>견적명 : ${escapeHtml(source.estimateName || source.estimateNo)}</span>
              <small>(단위:원, 부가세 별도)</small>
            </div>
            <table>
              <colgroup>
                <col style="width: 140px;" />
                <col style="width: ${includeConstruction ? 290 : 330}px;" />
                ${includeConstruction ? `<col style="width: 76px;" />` : ""}
                <col style="width: 70px;" />
                <col style="width: 50px;" />
                <col style="width: 70px;" />
                <col style="width: ${includeConstruction ? 150 : 170}px;" />
              </colgroup>
              <thead>
                <tr>
                  <th>품목명</th>
                  <th>규격</th>
                  ${includeConstruction ? "<th>구축비</th>" : ""}
                  <th>단가</th>
                  <th>DC</th>
                  <th>공급가</th>
                  <th>비고</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
            <section class="bottom">
              <div class="memo">
                <span class="label">메모</span>
                <p>${escapeHtml(source.memo)}</p>
              </div>
              <dl>
                ${
                  includeConstruction
                    ? constructionDiscountAmount > 0
                      ? `
                        <div><dt>구축비 합계</dt><dd>${formatAmount(constructionSubtotal)}</dd></div>
                        <div><dt>구축비 할인액</dt><dd>${formatAmount(constructionDiscountAmount)}</dd></div>
                        <div><dt>최종 구축비</dt><dd>${formatAmount(constructionTotal)}</dd></div>
                        <div><dt>월유지보수료</dt><dd>${formatAmount(maintenanceSupplyTotal)}</dd></div>
                      `
                      : `
                        <div><dt>구축비</dt><dd>${formatAmount(constructionTotal)}</dd></div>
                        <div><dt>월유지보수료</dt><dd>${formatAmount(maintenanceSupplyTotal)}</dd></div>
                      `
                    : `
                      <div><dt>월유지보수료</dt><dd>${formatAmount(netSupplyTotal)}</dd></div>
                    `
                }
              </dl>
            </section>
          </main>
        </body>
      </html>
    `;

    const printDocument = iframe.contentWindow?.document;
    if (!printDocument || !iframe.contentWindow) {
      iframe.remove();
      showMessage("인쇄 화면을 만들 수 없습니다.", "error");
      return;
    }

    printDocument.open();
    printDocument.write(documentHtml);
    printDocument.close();

    window.setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      window.setTimeout(() => iframe.remove(), 1000);
    }, 250);
  };

  return (
    <Popup
      visible={visible}
      title={source ? `견적서 출력 - ${source.estimateNo}` : "견적서 출력"}
      showCloseButton
      dragEnabled={false}
      width="min(980px, calc(100vw - 40px))"
      height="min(860px, calc(100vh - 40px))"
      onHiding={onClose}
    >
      <section className="estimate-print-dialog">
        <div className="estimate-print-actions">
          <Button text="인쇄" icon="print" type="default" disabled={isLoading || !source} onClick={printEstimate} />
          <Button text="닫기" icon="close" stylingMode="outlined" onClick={onClose} />
        </div>

        <article className="estimate-print-paper">
          {source ? (
            <>
              <header className="estimate-print-header">
                <div className="estimate-print-title-row">
                  <h1 className="estimate-print-title">견 적 서</h1>
                  <img className="estimate-print-logo" src={printSettings.companyLogoDataUrl || printLogoPath} alt={printSettings.companyName} />
                </div>
                <section className="estimate-print-top">
                  <div className="estimate-print-recipient">
                    <span className="estimate-print-recipient-name">{source.customerName}</span> 귀중
                  </div>
                </section>
                <div className="estimate-print-date">일자: {formatKoreanDate(source.estimateDate)}</div>
                <div className="estimate-print-rule" />
                <section className="estimate-print-head-grid">
                  <div>
                    <div className="estimate-print-amount">
                      <span>견적금액</span>
                      <strong>{estimateAmountText}</strong>
                    </div>
                    <div className="estimate-print-validity">유효기간 : {printSettings.estimateValidityText}</div>
                  </div>
                  <div className="estimate-print-company-info">
                    <div><span>회 사 명</span><strong>: {printSettings.companyName}</strong></div>
                    <div><span>주 소</span><strong>: {printSettings.companyAddress || "-"}</strong></div>
                    <div><span>대 표 자</span><strong>: {printSettings.ceoName || "-"}</strong></div>
                    <div className="estimate-print-contact-row">
                      <span>TEL / FAX</span>
                      <strong>: {printSettings.companyTel || "-"} / {printSettings.companyFax || "-"}</strong>
                    </div>
                    <img className="estimate-print-stamp" src={printStampPath} alt="도장" />
                  </div>
                </section>
                <div className="estimate-print-name">
                  <span>견적명 : {source.estimateName || source.estimateNo}</span>
                  <small>(단위:원, 부가세 별도)</small>
                </div>
              </header>

              <table className="estimate-print-table">
                <colgroup>
                  <col style={{ width: 140 }} />
                  <col style={{ width: includeConstruction ? 290 : 330 }} />
                  {includeConstruction ? <col style={{ width: 76 }} /> : null}
                  <col style={{ width: 70 }} />
                  <col style={{ width: 50 }} />
                  <col style={{ width: 70 }} />
                  <col style={{ width: includeConstruction ? 150 : 170 }} />
                </colgroup>
                <thead>
                  <tr>
                    <th>품목명</th>
                    <th>규격</th>
                    {includeConstruction ? <th>구축비</th> : null}
                    <th>단가</th>
                    <th>DC</th>
                    <th>공급가</th>
                    <th>비고</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length > 0 ? (
                    items.map((item, index) => {
                      const cells = getPrintableItemCells(item, includeConstruction);
                      return (
                        <tr key={`${item.itemName}-${index}`}>
                          <td>{cells.itemName}</td>
                          <td>{cells.spec}</td>
                          {includeConstruction ? <td className="number">{cells.constructionPrice}</td> : null}
                          <td className="number">{cells.unitPrice}</td>
                          <td className="number">{cells.discountRate}</td>
                          <td className="number">{cells.supply}</td>
                          <td>{cells.remark}</td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={includeConstruction ? 7 : 6}>등록된 상세 품목이 없습니다.</td>
                    </tr>
                  )}
                </tbody>
              </table>

              <section className="estimate-print-bottom">
                <div className="estimate-print-memo">
                  <span>메모</span>
                  <p>{source.memo || ""}</p>
                </div>
                <dl className="estimate-print-summary">
                  {includeConstruction ? constructionDiscountAmount > 0 ? (
                    <>
                      <div>
                        <dt>구축비 합계</dt>
                        <dd>{formatAmount(constructionSubtotal)}</dd>
                      </div>
                      <div>
                        <dt>구축비 할인액</dt>
                        <dd>{formatAmount(constructionDiscountAmount)}</dd>
                      </div>
                      <div>
                        <dt>최종 구축비</dt>
                        <dd>{formatAmount(constructionTotal)}</dd>
                      </div>
                      <div>
                        <dt>월유지보수료</dt>
                        <dd>{formatAmount(maintenanceSupplyTotal)}</dd>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <dt>구축비</dt>
                        <dd>{formatAmount(constructionTotal)}</dd>
                      </div>
                      <div>
                        <dt>월유지보수료</dt>
                        <dd>{formatAmount(maintenanceSupplyTotal)}</dd>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <dt>월유지보수료</dt>
                        <dd>{formatAmount(netSupplyTotal)}</dd>
                      </div>
                    </>
                  )}
                </dl>
              </section>
            </>
          ) : (
            <div className="estimate-print-loading">출력 정보를 불러오는 중입니다.</div>
          )}
        </article>
      </section>
    </Popup>
  );
}

