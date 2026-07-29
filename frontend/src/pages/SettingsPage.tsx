import Button from "devextreme-react/button";
import CheckBox from "devextreme-react/check-box";
import ColorBox from "devextreme-react/color-box";
import NumberBox from "devextreme-react/number-box";
import SelectBox from "devextreme-react/select-box";
import TextBox from "devextreme-react/text-box";
import { type ChangeEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useWindowActions } from "../components/layout/windowActions";
import {
  defaultSettings,
  fetchSettings,
  readCachedSettings,
  saveSettings as persistSettings,
  type SystemSettings
} from "../services/settingsService";
import { applyDisplaySettings } from "../services/themeService";
import { useScreenPermission } from "../stores/permissionStore";
import { showMessage } from "../utils/notify";

export default function SettingsPage() {
  const permission = useScreenPermission("/settings");
  const [settings, setSettings] = useState<SystemSettings>(() => readCachedSettings());

  const update = <K extends keyof SystemSettings>(key: K, value: SystemSettings[K]) => {
    setSettings((current) => {
      return { ...current, [key]: value };
    });
  };

  const updateCompanyLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showMessage("이미지 파일만 등록할 수 있습니다.", "info");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      update("companyLogoDataUrl", String(reader.result ?? ""));
      event.target.value = "";
    };
    reader.onerror = () => {
      showMessage("회사 로고 이미지를 읽지 못했습니다.", "error");
      event.target.value = "";
    };
    reader.readAsDataURL(file);
  };

  const loadSettings = useCallback(async () => {
    try {
      const serverSettings = await fetchSettings();

      setSettings(serverSettings);
      applyDisplaySettings(serverSettings);

      if (false) {
        showMessage("브라우저에 남아 있던 설정값을 DB로 이전했습니다.", "success");
      }
    } catch (error) {
      setSettings(readCachedSettings());
      showMessage(error instanceof Error ? error.message : "설정 정보를 불러오지 못했습니다.", "error");
    }
  }, []);

  const saveSettings = useCallback(async () => {
    if (!permission.save) {
      showMessage("저장 권한이 없습니다.", "info");
      return;
    }

    try {
      const savedSettings = await persistSettings(settings);
      setSettings(savedSettings);
      applyDisplaySettings(savedSettings);
      showMessage("설정 정보가 저장되었습니다.", "success");
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "설정 정보를 저장하지 못했습니다.", "error");
    }
  }, [permission.save, settings]);

  const windowActions = useMemo(
    () => ({
      clear: () => {
        setSettings({ ...defaultSettings });
        showMessage("?ㅼ젙 ?붾쾭?쒖쓣 珥덇린?붾릺?덉뒿?덈떎. DB?먮뒗 ??ν븷 ???諛섏쁺?⑸땲??", "info");
        /*
        if (!permission.save) {
          showMessage("저장 권한이 없습니다.", "info");
          return;
        }

        try {
          const savedSettings = await persistSettings(defaultSettings);
          setSettings(savedSettings);
          applyDisplaySettings(savedSettings);
          showMessage("설정 정보가 초기화되었습니다.", "info");
        } catch (error) {
          showMessage(error instanceof Error ? error.message : "설정 정보를 초기화하지 못했습니다.", "error");
        }
        */
      },
      search: loadSettings,
      save: saveSettings,
      print: () => window.print()
    }),
    [loadSettings, saveSettings]
  );

  useWindowActions(windowActions);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  return (
    <section className="page page--fill">
      <div className="page-header">
        <div>
          <h2>설정</h2>
          <p className="page-description">회사 정보, 견적번호 규칙, 세금과 화면 기본값을 관리합니다.</p>
        </div>
      </div>

      <section className="settings-panel">
        <div className="settings-section">
          <div className="settings-section__title">회사 정보</div>
          <div className="settings-form-grid">
            <label className="field">
              <span>회사명</span>
              <TextBox value={settings.companyName} onValueChanged={(event) => update("companyName", event.value ?? "")} />
            </label>
            <label className="field">
              <span>사업자번호</span>
              <TextBox value={settings.businessNo} onValueChanged={(event) => update("businessNo", event.value ?? "")} />
            </label>
            <label className="field">
              <span>대표자명</span>
              <TextBox value={settings.ceoName} onValueChanged={(event) => update("ceoName", event.value ?? "")} />
            </label>
            <label className="field">
              <span>대표 전화</span>
              <TextBox value={settings.companyTel} onValueChanged={(event) => update("companyTel", event.value ?? "")} />
            </label>
            <label className="field">
              <span>대표 팩스</span>
              <TextBox value={settings.companyFax} onValueChanged={(event) => update("companyFax", event.value ?? "")} />
            </label>
            <label className="field field--wide field--address">
              <span>회사 주소</span>
              <TextBox value={settings.companyAddress} onValueChanged={(event) => update("companyAddress", event.value ?? "")} />
            </label>
            <label className="field">
              <span>대표 이메일</span>
              <TextBox value={settings.companyEmail} onValueChanged={(event) => update("companyEmail", event.value ?? "")} />
            </label>
            <label className="field">
              <span>견적 유효기간</span>
              <TextBox value={settings.estimateValidityText} onValueChanged={(event) => update("estimateValidityText", event.value ?? "")} />
            </label>
            <label className="field field--wide field--logo">
              <span>회사 로고 이미지</span>
              <div className="settings-image-field">
                <input type="file" accept="image/*" onChange={updateCompanyLogo} disabled={!permission.save} />
                {settings.companyLogoDataUrl ? (
                  <>
                    <img src={settings.companyLogoDataUrl} alt="회사 로고 미리보기" />
                    <Button text="기본 이미지 사용" stylingMode="outlined" onClick={() => update("companyLogoDataUrl", "")} disabled={!permission.save} />
                  </>
                ) : (
                  <span>기본 MPLS 로고를 사용합니다.</span>
                )}
              </div>
            </label>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-section__title">화면 디자인</div>
          <div className="settings-form-grid">
            <label className="field">
              <span>기본 글꼴</span>
              <SelectBox
                items={[
                  { value: "Pretendard, Noto Sans KR, Arial, sans-serif", text: "Pretendard" },
                  { value: "Malgun Gothic, Arial, sans-serif", text: "맑은 고딕" },
                  { value: "Noto Sans KR, Arial, sans-serif", text: "Noto Sans KR" },
                  { value: "Nanum Gothic, Noto Sans KR, Arial, sans-serif", text: "나눔고딕" },
                  { value: "IBM Plex Sans KR, Noto Sans KR, Arial, sans-serif", text: "IBM Plex Sans KR" },
                  { value: "Spoqa Han Sans Neo, Noto Sans KR, Arial, sans-serif", text: "Spoqa Han Sans Neo" },
                  { value: "SUIT, Noto Sans KR, Arial, sans-serif", text: "SUIT" },
                  { value: "Open Sans, Arial, sans-serif", text: "Open Sans" }
                ]}
                valueExpr="value"
                displayExpr="text"
                value={settings.fontFamily}
                onValueChanged={(event) => update("fontFamily", event.value)}
              />
            </label>
            <label className="field">
              <span>기본 글자 크기</span>
              <NumberBox value={settings.baseFontSize} min={11} max={20} showSpinButtons onValueChanged={(event) => update("baseFontSize", Number(event.value ?? 14))} />
            </label>
            <label className="field">
              <span>제목 글자 크기</span>
              <NumberBox value={settings.titleFontSize} min={16} max={36} showSpinButtons onValueChanged={(event) => update("titleFontSize", Number(event.value ?? 24))} />
            </label>
            <label className="field">
              <span>버튼 글자 크기</span>
              <NumberBox value={settings.buttonFontSize} min={11} max={18} showSpinButtons onValueChanged={(event) => update("buttonFontSize", Number(event.value ?? 14))} />
            </label>
            <label className="field">
              <span>줄 간격</span>
              <NumberBox value={settings.lineHeight} min={1.1} max={2.2} step={0.1} showSpinButtons onValueChanged={(event) => update("lineHeight", Number(event.value ?? 1.5))} />
            </label>
            <label className="field">
              <span>테마 색상</span>
              <ColorBox value={settings.themeColor} applyValueMode="instantly" editAlphaChannel={false} onValueChanged={(event) => update("themeColor", event.value ?? "#14535a")} />
            </label>
            <label className="field">
              <span>비활성 항목 색상</span>
              <ColorBox value={settings.disabledFieldColor} applyValueMode="instantly" editAlphaChannel={false} onValueChanged={(event) => update("disabledFieldColor", event.value ?? "#f3f4f6")} />
            </label>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-section__title">그리드 기본값</div>
          <div className="settings-form-grid">
            <label className="field">
              <span>기본 페이지 행 수</span>
              <SelectBox items={[10, 20, 50, 100]} value={settings.gridPageSize} onValueChanged={(event) => update("gridPageSize", Number(event.value ?? 20))} />
            </label>
            <label className="field">
              <span>그리드 글자 크기</span>
              <NumberBox value={settings.gridFontSize} min={11} max={18} showSpinButtons onValueChanged={(event) => update("gridFontSize", Number(event.value ?? 13))} />
            </label>
            <label className="field">
              <span>헤더 높이</span>
              <NumberBox value={settings.gridHeaderHeight} min={26} max={64} showSpinButtons onValueChanged={(event) => update("gridHeaderHeight", Number(event.value ?? 36))} />
            </label>
            <label className="field">
              <span>행 높이</span>
              <NumberBox value={settings.gridRowHeight} min={24} max={56} showSpinButtons onValueChanged={(event) => update("gridRowHeight", Number(event.value ?? 34))} />
            </label>
            <label className="field">
              <span>헤더 배경 색상</span>
              <ColorBox value={settings.gridHeaderColor} applyValueMode="instantly" editAlphaChannel={false} onValueChanged={(event) => update("gridHeaderColor", event.value ?? "#e8f0f2")} />
            </label>
            <label className="field">
              <span>선택 행 색상</span>
              <ColorBox value={settings.gridSelectedRowColor} applyValueMode="instantly" editAlphaChannel={false} onValueChanged={(event) => update("gridSelectedRowColor", event.value ?? "#fff7cc")} />
            </label>
            <label className="field">
              <span>필터 행 표시</span>
              <CheckBox value={settings.gridShowFilterRow} text="그리드 필터 사용" onValueChanged={(event) => update("gridShowFilterRow", !!event.value)} />
            </label>
            <label className="field">
              <span>정렬 허용</span>
              <CheckBox value={settings.gridAllowSorting} text="컬럼 정렬 사용" onValueChanged={(event) => update("gridAllowSorting", !!event.value)} />
            </label>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-section__title">견적번호 규칙</div>
          <div className="settings-form-grid">
            <label className="field">
              <span>번호 Prefix</span>
              <TextBox value={settings.estimatePrefix} onValueChanged={(event) => update("estimatePrefix", event.value ?? "")} />
            </label>
            <label className="field">
              <span>날짜 형식</span>
              <SelectBox
                items={["YYYYMMDD", "YYYY-MM-DD", "YYMMDD"]}
                value={settings.estimateDateFormat}
                onValueChanged={(event) => update("estimateDateFormat", event.value)}
              />
            </label>
            <label className="field">
              <span>시작 번호</span>
              <NumberBox
                value={settings.estimateStartNo}
                min={1}
                showSpinButtons
                onValueChanged={(event) => update("estimateStartNo", Number(event.value ?? 1))}
              />
            </label>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-section__title">세금 및 기본값</div>
          <div className="settings-form-grid">
            <label className="field">
              <span>VAT 사용</span>
              <CheckBox value={settings.useVat} text="부가세 적용" onValueChanged={(event) => update("useVat", !!event.value)} />
            </label>
            <label className="field">
              <span>세율(%)</span>
              <NumberBox value={settings.taxRate} min={0} max={100} showSpinButtons onValueChanged={(event) => update("taxRate", Number(event.value ?? 0))} />
            </label>
            <label className="field">
              <span>기본 통화</span>
              <SelectBox items={["KRW", "USD", "JPY", "EUR"]} value={settings.defaultCurrency} onValueChanged={(event) => update("defaultCurrency", event.value)} />
            </label>
          </div>
        </div>
      </section>
    </section>
  );
}
