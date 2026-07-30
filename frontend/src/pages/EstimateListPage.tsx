import Button from "devextreme-react/button";
import CheckBox from "devextreme-react/check-box";
import DataGrid, { Column, FilterRow, Lookup, Pager, Paging, Scrolling, SearchPanel, Sorting } from "devextreme-react/data-grid";
import { useCallback, useEffect, useMemo, useState } from "react";
import EstimateEditorPopup from "../components/estimate/EstimateEditorPopup";
import EstimatePrintPopup from "../components/estimate/EstimatePrintPopup";
import { useWindowActions } from "../components/layout/windowActions";
import {
  createEstimate,
  deleteEstimate,
  fetchEstimate,
  fetchEstimates,
  type ManagedEstimate,
  type SaveEstimateRequest
} from "../services/estimateService";
import { useScreenPermission } from "../stores/permissionStore";
import { useGridSettings } from "../hooks/useGridSettings";
import { getGridHeight, getGridPageSize } from "../hooks/useGridPagination";
import { showMessage } from "../utils/notify";

const statusOptions = [
  { value: "DRAFT", text: "작성중" },
  { value: "READY", text: "발송대기" },
  { value: "SENT", text: "발송완료" },
  { value: "APPROVED", text: "승인" },
  { value: "REJECTED", text: "반려" },
  { value: "CANCELLED", text: "취소" }
];

const today = () => new Date().toISOString().slice(0, 10);

export default function EstimateListPage() {
  const permission = useScreenPermission("/estimates");
  const gridSettings = useGridSettings();
const [estimates, setEstimates] = useState<ManagedEstimate[]>([]);
  const gridPageSize = getGridPageSize(estimates.length, gridSettings.gridPageSize);
  const gridHeight = getGridHeight(estimates.length, gridPageSize);
  const [selectedEstimate, setSelectedEstimate] = useState<ManagedEstimate | null>(null);
  const [editorEstimate, setEditorEstimate] = useState<ManagedEstimate | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [printEstimate, setPrintEstimate] = useState<ManagedEstimate | null>(null);

  const loadEstimates = useCallback(async () => {
    try {
      const nextEstimates = await fetchEstimates();
      setEstimates(nextEstimates);
      setSelectedEstimate(null);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "견적 목록을 불러오지 못했습니다.", "error");
    }
  }, []);

  const openNewPopup = useCallback(() => {
    if (!permission.save) {
      showMessage("저장 권한이 없습니다.", "info");
      return;
    }
    setEditorEstimate(null);
    setIsEditorOpen(true);
  }, [permission.save]);

  const openEditPopup = useCallback((estimate: ManagedEstimate | null) => {
    if (!estimate) {
      showMessage("수정할 견적서를 선택하세요.", "info");
      return;
    }

    setEditorEstimate(estimate);
    setIsEditorOpen(true);
  }, []);

  const cancelEstimate = useCallback(async () => {
    if (!permission.delete) {
      showMessage("삭제 권한이 없습니다.", "info");
      return;
    }
    if (!selectedEstimate) {
      showMessage("취소할 견적서를 체크하세요.", "info");
      return;
    }

    try {
      const deleted = await deleteEstimate(selectedEstimate.estimateId);
      setEstimates((current) => current.filter((estimate) => estimate.estimateId !== deleted.estimateId));
      setSelectedEstimate(null);
      showMessage("견적서가 삭제되었습니다.", "success");
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "견적서를 삭제하지 못했습니다.", "error");
    }
  }, [permission.delete, selectedEstimate]);

  const openPrintPopup = useCallback(() => {
    if (!permission.print) {
      showMessage("출력 권한이 없습니다.", "info");
      return;
    }
    if (!selectedEstimate) {
      showMessage("출력할 견적서를 체크하세요.", "info");
      return;
    }

    setPrintEstimate(selectedEstimate);
  }, [permission.print, selectedEstimate]);

  const copyEstimate = useCallback(async () => {
    if (!permission.save) {
      showMessage("저장 권한이 없습니다.", "info");
      return;
    }
    if (!selectedEstimate) {
      showMessage("복사할 견적서를 체크하세요.", "info");
      return;
    }

    try {
      const detail = await fetchEstimate(selectedEstimate.estimateId);
      const source = detail.estimate;
      const request: SaveEstimateRequest = {
        customerId: source.customerId,
        estimateName: `${source.estimateName || source.estimateNo} 복사`,
        customerName: source.customerName,
        managerName: source.managerName,
        estimateDate: today(),
        status: "DRAFT",
        constructionIncludedYn: source.constructionIncludedYn ?? "N",
        constructionDiscountAmount: Number(source.constructionDiscountAmount ?? 0),
        subtotal: 0,
        tax: 0,
        discount: 0,
        memo: source.memo,
        items: detail.items.map((item, index) => ({
          itemName: item.itemName,
          spec: item.spec,
          unit: item.unit,
          quantity: Number(item.quantity ?? 0),
          constructionPrice: Number(item.constructionPrice ?? 0),
          unitPrice: Number(item.unitPrice ?? 0),
          discountRate: Number(item.discountRate ?? 0),
          discountAmount: Number(item.discountAmount ?? 0),
          remark: item.remark,
          sortOrder: (index + 1) * 10
        }))
      };
      const copied = await createEstimate(request);
      const nextEstimates = await fetchEstimates();
      setEstimates(nextEstimates);
      setSelectedEstimate(copied);
      showMessage("견적서가 복사되었습니다.", "success");
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "견적서를 복사하지 못했습니다.", "error");
    }
  }, [permission.save, selectedEstimate]);

  const windowActions = useMemo(
    () => ({
      clear: () => {
        setEstimates([]);
        setSelectedEstimate(null);
      },
      search: loadEstimates,
      new: openNewPopup,
      save: () => openEditPopup(selectedEstimate),
      delete: cancelEstimate,
      print: openPrintPopup
    }),
    [cancelEstimate, loadEstimates, openEditPopup, openNewPopup, openPrintPopup, selectedEstimate]
  );

  useWindowActions(windowActions);

  useEffect(() => {
    loadEstimates();
  }, [loadEstimates]);

  return (
    <section className="page page--fill">
      <div className="page-header">
        <div>
          <h2>견적 관리</h2>
          <p className="page-description">등록된 견적서를 조회하고 신규 견적은 마스터와 상세 품목을 함께 등록합니다.</p>
        </div>
      </div>

      <section className="grid-panel grid-panel--with-search">
        <div className="grid-panel__title">
          <strong>견적 목록</strong>
          <Button
            text="복사"
            icon="copy"
            stylingMode="outlined"
            disabled={!permission.save || !selectedEstimate}
            onClick={copyEstimate}
          />
        </div>
        <DataGrid
          dataSource={estimates}
          keyExpr="estimateId"
          width="100%"
          height={gridHeight}
          showBorders
          columnAutoWidth={false}
          allowColumnResizing
          columnResizingMode="widget"
          focusedRowEnabled
          onRowDblClick={(event) => openEditPopup((event.data as ManagedEstimate | undefined) ?? null)}
        >
          <SearchPanel visible placeholder="견적 검색" />
          <Scrolling mode="standard" showScrollbar="always" useNative={false} />
          <FilterRow visible={gridSettings.gridShowFilterRow} />
          <Sorting mode={gridSettings.gridAllowSorting ? "single" : "none"} />
          <Paging pageSize={gridPageSize} />
          <Pager
            visible
            displayMode="full"
            showNavigationButtons
            showPageSizeSelector={false}
            showInfo={false}
          />
          <Column
            caption=""
            width={52}
            alignment="center"
            allowSorting={false}
            allowFiltering={false}
            allowEditing={false}
            cellRender={(cell) => {
              const estimate = cell.data as ManagedEstimate;
              return (
                <CheckBox
                  value={selectedEstimate?.estimateId === estimate.estimateId}
                  onValueChanged={(event) => {
                    setSelectedEstimate(event.value ? estimate : null);
                  }}
                />
              );
            }}
          />
          <Column dataField="estimateId" caption="ID" width={80} cssClass="grid-cell-readonly" />
          <Column dataField="estimateNo" caption="견적번호" width={170} cssClass="grid-cell-readonly" />
          <Column dataField="estimateName" caption="견적서명" width={220} />
          <Column
            caption="상세"
            width={70}
            alignment="center"
            allowSorting={false}
            allowFiltering={false}
            cellRender={(cell) => (
              <Button
                icon="edit"
                hint="상세"
                elementAttr={{ class: "grid-icon-button" }}
                stylingMode="contained"
                type="default"
                onClick={() => openEditPopup(cell.data as ManagedEstimate)}
              />
            )}
          />
          <Column dataField="customerName" caption="고객명" width={180} />
          <Column dataField="managerName" caption="담당자" width={120} />
          <Column dataField="estimateDate" caption="견적일" dataType="date" format="yyyy-MM-dd" width={130} />
          <Column dataField="status" caption="상태" width={120}>
            <Lookup dataSource={statusOptions} valueExpr="value" displayExpr="text" />
          </Column>
          <Column
            dataField="constructionTotal"
            caption="구축비"
            dataType="number"
            format="#,##0.##"
            width={130}
            cssClass="grid-cell-number"
          />
          <Column
            caption="공급가"
            dataType="number"
            format="#,##0.##"
            width={130}
            cssClass="grid-cell-number"
            calculateCellValue={(row: ManagedEstimate) => Math.max(Number(row.subtotal ?? 0), 0)}
          />
          <Column dataField="memo" caption="메모" width={220} />
          <Column dataField="createdAt" caption="등록일" dataType="datetime" format="yyyy-MM-dd HH:mm" width={170} />
        </DataGrid>
      </section>

      <EstimateEditorPopup
        visible={isEditorOpen}
        estimate={editorEstimate}
        onClose={() => setIsEditorOpen(false)}
        onSaved={loadEstimates}
        canSave={permission.save}
        canDelete={permission.delete}
        canPrint={permission.print}
      />
      <EstimatePrintPopup visible={printEstimate !== null} estimate={printEstimate} onClose={() => setPrintEstimate(null)} />
    </section>
  );
}
