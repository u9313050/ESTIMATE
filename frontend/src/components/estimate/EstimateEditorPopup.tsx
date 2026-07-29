import Button from "devextreme-react/button";
import DateBox from "devextreme-react/date-box";
import DataGrid, { Column, Editing, KeyboardNavigation, Lookup, Paging, Scrolling, Sorting } from "devextreme-react/data-grid";
import Popup from "devextreme-react/popup";
import NumberBox from "devextreme-react/number-box";
import SelectBox from "devextreme-react/select-box";
import TextArea from "devextreme-react/text-area";
import TextBox from "devextreme-react/text-box";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchCustomers, type ManagedCustomer } from "../../services/customerService";
import {
  createEstimate,
  deleteEstimateFile,
  downloadEstimateFile,
  fetchEstimate,
  fetchEstimateFiles,
  updateEstimate,
  uploadEstimateFile,
  type EstimateFile,
  type ManagedEstimate,
  type SaveEstimateItemRequest
} from "../../services/estimateService";
import { fetchItems, type ManagedItem } from "../../services/itemService";
import { showMessage } from "../../utils/notify";
import EstimatePrintPopup from "./EstimatePrintPopup";

type EstimateForm = {
  customerId: number | null;
  estimateName: string;
  customerName: string;
  managerName: string;
  estimateDate: string;
  status: ManagedEstimate["status"];
  constructionIncludedYn: "Y" | "N";
  constructionDiscountAmount: number;
  memo: string;
};

type DetailRow = SaveEstimateItemRequest & {
  rowId: number;
};

type EstimateEditorPopupProps = {
  visible: boolean;
  estimate: ManagedEstimate | null;
  onClose: () => void;
  onSaved?: (estimate: ManagedEstimate) => void | Promise<void>;
  canSave?: boolean;
  canDelete?: boolean;
  canPrint?: boolean;
};

const statusOptions = [
  { value: "DRAFT", text: "작성중" },
  { value: "READY", text: "발송대기" },
  { value: "SENT", text: "발송완료" },
  { value: "APPROVED", text: "승인" },
  { value: "REJECTED", text: "반려" },
  { value: "CANCELLED", text: "취소" }
];

const unitOptions = ["EA", "BOX", "SET", "KG", "M", "HOUR"];
const today = () => new Date().toISOString().slice(0, 10);
const clampDiscountRate = (value: number) => Math.min(100, Math.max(0, Number(value ?? 0)));
const calculateGrossAmount = (item: Pick<DetailRow, "quantity" | "unitPrice">) => Number(item.quantity ?? 0) * Number(item.unitPrice ?? 0);
const calculateSupplyAmount = (item: Pick<DetailRow, "unitPrice" | "discountRate">) =>
  Number(item.unitPrice ?? 0) - Number(item.unitPrice ?? 0) * (clampDiscountRate(Number(item.discountRate ?? 0)) / 100);
const calculateDiscountAmount = (item: Pick<DetailRow, "quantity" | "unitPrice" | "discountRate">) => {
  return Number(item.unitPrice ?? 0) * (clampDiscountRate(Number(item.discountRate ?? 0)) / 100);
};
const calculateDiscountRate = (item: Pick<DetailRow, "quantity" | "unitPrice" | "discountAmount">) => {
  const unitPrice = Number(item.unitPrice ?? 0);
  if (unitPrice <= 0) return 0;
  return clampDiscountRate((Number(item.discountAmount ?? 0) / unitPrice) * 100);
};
const calculateNetSupplyAmount = (item: Pick<DetailRow, "unitPrice" | "discountRate">) => calculateSupplyAmount(item);
const formatFileSize = (size: number) => {
  if (size >= 1024 * 1024) return `${(size / 1024 / 1024).toFixed(1)} MB`;
  if (size >= 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${size.toLocaleString()} B`;
};

const initialForm = (): EstimateForm => ({
  customerId: null,
  estimateName: "",
  customerName: "",
  managerName: "",
  estimateDate: today(),
  status: "DRAFT",
  constructionIncludedYn: "N",
  constructionDiscountAmount: 0,
  memo: ""
});

const initialDetail = (): DetailRow => ({
  rowId: -Date.now(),
  itemName: "",
  spec: null,
  unit: "EA",
  quantity: 1,
  constructionPrice: 0,
  unitPrice: 0,
  discountRate: 0,
  discountAmount: 0,
  remark: null,
  sortOrder: 10
});

const normalizeDetailSortOrders = (rows: DetailRow[]) => {
  const ordered = rows
    .map((row, index) => ({ row, index, value: Number(row.sortOrder) }))
    .sort((left, right) => {
      const leftSpecified = Number.isFinite(left.value) && left.value > 0;
      const rightSpecified = Number.isFinite(right.value) && right.value > 0;
      if (leftSpecified !== rightSpecified) return leftSpecified ? -1 : 1;
      if (leftSpecified && left.value !== right.value) return left.value - right.value;
      return left.index - right.index;
    });

  const used = new Set<number>();
  let nextAutomaticOrder = 10;

  return ordered.map(({ row, value }) => {
    const specified = Number.isFinite(value) && value > 0 && !used.has(value);
    let sortOrder = specified ? value : nextAutomaticOrder;
    while (used.has(sortOrder)) sortOrder += 10;
    used.add(sortOrder);
    nextAutomaticOrder = Math.max(nextAutomaticOrder, sortOrder + 10);
    return { ...row, sortOrder };
  });
};

export default function EstimateEditorPopup({ visible, estimate, onClose, onSaved, canSave = true, canDelete = canSave, canPrint = true }: EstimateEditorPopupProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editingEstimate, setEditingEstimate] = useState<ManagedEstimate | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [form, setForm] = useState<EstimateForm>(() => initialForm());
  const [details, setDetails] = useState<DetailRow[]>([]);
  const [files, setFiles] = useState<EstimateFile[]>([]);
  const [deleteDetailTarget, setDeleteDetailTarget] = useState<DetailRow | null>(null);
  const [printEstimate, setPrintEstimate] = useState<ManagedEstimate | null>(null);
  const [customers, setCustomers] = useState<ManagedCustomer[]>([]);
  const [masterItems, setMasterItems] = useState<ManagedItem[]>([]);
  const [focusedDetailRowId, setFocusedDetailRowId] = useState<number | null>(null);

  const activeMasterItems = useMemo(
    () =>
      masterItems
        .filter((item) => item.useYn === "Y")
        .slice()
        .sort((left, right) => {
          const orderDiff = Number(left.sortOrder ?? 0) - Number(right.sortOrder ?? 0);
          if (orderDiff !== 0) return orderDiff;
          const codeDiff = String(left.itemCode ?? "").localeCompare(String(right.itemCode ?? ""));
          if (codeDiff !== 0) return codeDiff;
          return left.itemName.localeCompare(right.itemName);
        }),
    [masterItems]
  );

  const sortedDetails = useMemo(
    () =>
      details
        .slice()
        .sort((left, right) => {
          const orderDiff = Number(left.sortOrder ?? 0) - Number(right.sortOrder ?? 0);
          if (orderDiff !== 0) return orderDiff;
          return left.rowId - right.rowId;
        }),
    [details]
  );

  const activeCustomers = useMemo(
    () => customers.filter((customer) => customer.useYn === "Y").sort((left, right) => left.customerName.localeCompare(right.customerName)),
    [customers]
  );

  const includeConstruction = form.constructionIncludedYn === "Y";
  const constructionSubtotal = useMemo(() => details.reduce((sum, item) => sum + Number(item.constructionPrice ?? 0), 0), [details]);
  const constructionDiscountAmount = Math.min(constructionSubtotal, Math.max(0, Number(form.constructionDiscountAmount ?? 0)));
  const netConstructionTotal = includeConstruction ? constructionSubtotal - constructionDiscountAmount : 0;
  const maintenanceSupplySubtotal = useMemo(
    () => details.reduce((sum, item) => sum + calculateSupplyAmount(item), 0),
    [details]
  );
  const grossSubtotal = maintenanceSupplySubtotal;
  const discountAmount = useMemo(() => details.reduce((sum, item) => sum + Number(item.discountAmount ?? 0), 0), [details]);
  const taxableAmount = maintenanceSupplySubtotal;
  const detailTax = taxableAmount * 0.1;
  const detailTotal = taxableAmount + detailTax;
  const popupTitle = editingEstimate ? `견적서 수정 - ${editingEstimate.estimateNo}` : "견적서 신규 등록";

  const moveDetailEditorFocus = useCallback((component: any, rowKey: number, dataField: string | undefined, direction: "up" | "down" | "left" | "right") => {
    if (!dataField) return;

    const rows = (component.getVisibleRows?.() ?? []).filter((row: any) => row.rowType === "data" && row.data);
    const columns = (component.getVisibleColumns?.() ?? []).filter((column: any) => column.dataField);
    const editableColumnIndexes = columns
      .map((column: any, index: number) => ({ column, index }))
      .filter(({ column }: any) => column.allowEditing !== false)
      .map(({ index }: any) => index);

    if (rows.length === 0 || editableColumnIndexes.length === 0) return;

    const currentRowIndex = Math.max(0, rows.findIndex((row: any) => Number(row.key ?? row.data?.rowId) === rowKey));
    const currentColumnIndex = Math.max(0, columns.findIndex((column: any) => column.dataField === dataField));
    let nextRowIndex = currentRowIndex;
    let nextColumnIndex = currentColumnIndex;

    if (direction === "up") nextRowIndex -= 1;
    if (direction === "down") nextRowIndex += 1;
    if (direction === "left") nextColumnIndex -= 1;
    if (direction === "right") nextColumnIndex += 1;

    nextRowIndex = Math.min(Math.max(nextRowIndex, 0), rows.length - 1);

    if (direction === "left" || direction === "right") {
      const orderedIndexes = direction === "left" ? editableColumnIndexes.slice().reverse() : editableColumnIndexes;
      const fallbackIndex = direction === "left" ? editableColumnIndexes[0] : editableColumnIndexes[editableColumnIndexes.length - 1];
      nextColumnIndex = orderedIndexes.find((index: number) => (direction === "left" ? index <= nextColumnIndex : index >= nextColumnIndex)) ?? fallbackIndex;
    } else if (!editableColumnIndexes.includes(nextColumnIndex)) {
      nextColumnIndex = editableColumnIndexes.reduce((nearest: number, index: number) =>
        Math.abs(index - currentColumnIndex) < Math.abs(nearest - currentColumnIndex) ? index : nearest
      );
    }

    const nextRow = rows[nextRowIndex];
    const nextRowKey = Number(nextRow.key ?? nextRow.data?.rowId);

    const applyFocus = () => {
      setFocusedDetailRowId(nextRowKey);
      window.setTimeout(() => {
        component.option("focusedRowKey", nextRowKey);
        component.editCell?.(nextRowIndex, nextColumnIndex);
      }, 0);
    };

    const saveResult = component.saveEditData?.();
    if (saveResult && typeof saveResult.then === "function") {
      saveResult.then(applyFocus).catch(applyFocus);
      return;
    }

    applyFocus();
  }, []);

  const loadAttachedFiles = useCallback(async (estimateId: number) => {
    try {
      const nextFiles = await fetchEstimateFiles(estimateId);
      setFiles(nextFiles);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "첨부파일 목록을 불러오지 못했습니다.", "error");
    }
  }, []);

  useEffect(() => {
    if (!visible || !editingEstimate) {
      setFiles([]);
      return;
    }
    loadAttachedFiles(editingEstimate.estimateId);
  }, [editingEstimate?.estimateId, loadAttachedFiles, visible]);

  useEffect(() => {
    if (!visible) return;

    let isMounted = true;

    const loadEditor = async () => {
      try {
        const [nextItems, nextCustomers] = await Promise.all([fetchItems(), fetchCustomers()]);
        if (!isMounted) return;
        setMasterItems(nextItems);
        setCustomers(nextCustomers);

        if (!estimate) {
          setEditingEstimate(null);
          setForm(initialForm());
          setDetails([initialDetail()]);
          setFiles([]);
          setFocusedDetailRowId(null);
          return;
        }

        const detail = await fetchEstimate(estimate.estimateId);
        if (!isMounted) return;

        const source = detail.estimate;
        const linkedCustomer =
          nextCustomers.find((customer) => customer.customerId === source.customerId) ??
          nextCustomers.find((customer) => customer.customerName === source.customerName) ??
          null;

        setEditingEstimate(source);
        setForm({
          customerId: linkedCustomer?.customerId ?? null,
          estimateName: source.estimateName ?? "",
          customerName: linkedCustomer?.customerName ?? source.customerName ?? "",
          managerName: source.managerName ?? "",
          estimateDate: source.estimateDate ?? today(),
          status: source.status,
          constructionIncludedYn: source.constructionIncludedYn ?? "N",
          constructionDiscountAmount: Number(source.constructionDiscountAmount ?? 0),
          memo: source.memo ?? ""
        });
        setDetails(
          detail.items.length > 0
            ? detail.items.map((item, index) => ({
                ...item,
                rowId: index + 1,
                quantity: Number(item.quantity ?? 0),
                constructionPrice: Number(item.constructionPrice ?? 0),
                unitPrice: Number(item.unitPrice ?? 0),
                discountRate: Number(item.unitPrice ?? 0) > 0 ? Number(item.discountRate ?? 0) : 0,
                discountAmount: Number(item.unitPrice ?? 0) > 0 ? Number(item.discountAmount ?? 0) : 0,
                sortOrder: item.sortOrder ?? (index + 1) * 10
              }))
            : [initialDetail()]
        );
        setFocusedDetailRowId(null);
      } catch (error) {
        showMessage(error instanceof Error ? error.message : "견적서 정보를 불러오지 못했습니다.", "error");
        onClose();
      }
    };

    loadEditor();

    return () => {
      isMounted = false;
    };
  }, [estimate?.estimateId, visible]);

  const addDetail = () => {
    if (!canSave) {
      showMessage("저장 권한이 없습니다.", "info");
      return;
    }
    const newRowId = -Date.now();
    setDetails((current) => {
      const ordered = current
        .slice()
        .sort((left, right) => {
          const orderDiff = Number(left.sortOrder ?? 0) - Number(right.sortOrder ?? 0);
          if (orderDiff !== 0) return orderDiff;
          return left.rowId - right.rowId;
        });
      const focusedIndex = focusedDetailRowId === null ? -1 : ordered.findIndex((item) => item.rowId === focusedDetailRowId);
      const insertIndex = focusedIndex >= 0 ? focusedIndex + 1 : ordered.length;
      ordered.splice(insertIndex, 0, {
        ...initialDetail(),
        rowId: newRowId
      });
      return ordered.map((item, index) => ({
        ...item,
        sortOrder: (index + 1) * 10
      }));
    });
    setFocusedDetailRowId(newRowId);
  };

  const saveEstimate = async () => {
    if (!canSave) {
      showMessage("저장 권한이 없습니다.", "info");
      return;
    }
    if (!form.customerId) {
      showMessage("고객관리에서 등록된 고객을 선택하세요.", "info");
      return;
    }

    const normalizedDetails = normalizeDetailSortOrders(sortedDetails.filter((item) => item.itemName.trim()));
    const items = normalizedDetails.map((item) => ({
        itemCode: item.itemCode ?? null,
        itemName: item.itemName.trim(),
        spec: item.spec?.trim() || null,
        unit: item.unit?.trim() || null,
        quantity: Number(item.quantity ?? 0),
        constructionPrice: Number(item.constructionPrice ?? 0),
        unitPrice: Number(item.unitPrice ?? 0),
        discountRate: Number(item.unitPrice ?? 0) > 0 ? clampDiscountRate(Number(item.discountRate ?? 0)) : 0,
        discountAmount: Number(item.unitPrice ?? 0) > 0
          ? Math.min(calculateGrossAmount(item), Math.max(0, Number(item.discountAmount ?? 0)))
          : 0,
        remark: item.remark?.trim() || null,
        sortOrder: item.sortOrder
      }));

    if (items.length === 0) {
      showMessage("상세 품목을 1개 이상 입력하세요.", "info");
      return;
    }

    setIsSaving(true);
    try {
      const request = {
        versionNo: editingEstimate?.versionNo ?? null,
        customerId: form.customerId,
        estimateName: form.estimateName.trim() || null,
        customerName: form.customerName.trim(),
        managerName: form.managerName.trim() || null,
        estimateDate: form.estimateDate,
        status: form.status,
        constructionIncludedYn: form.constructionIncludedYn,
        constructionDiscountAmount: includeConstruction ? constructionDiscountAmount : 0,
        subtotal: 0,
        tax: 0,
        discount: discountAmount,
        memo: form.memo.trim() || null,
        items
      };
      const saved = await (editingEstimate ? updateEstimate(editingEstimate.estimateId, request) : createEstimate(request));
      setEditingEstimate(saved);
      const normalizedByRowId = new Map(normalizedDetails.map((item) => [item.rowId, item.sortOrder]));
      setDetails((current) => current.map((item) => normalizedByRowId.has(item.rowId)
        ? { ...item, sortOrder: normalizedByRowId.get(item.rowId) ?? item.sortOrder }
        : item));
      showMessage("견적서가 저장되었습니다.", "success");
      setIsSaving(false);
      void loadAttachedFiles(saved.estimateId);
      void onSaved?.(saved);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "견적서를 저장하지 못했습니다.", "error");
      setIsSaving(false);
    } finally {
      setIsSaving(false);
    }
  };

  const closeEditor = useCallback(() => {
    onClose();
  }, [onClose]);

  const uploadFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      if (!editingEstimate) {
        showMessage("견적서를 먼저 저장한 뒤 파일을 첨부하세요.", "info");
        return;
      }
      if (!canSave) {
        showMessage("저장 권한이 없습니다.", "info");
        return;
      }

      setIsUploadingFile(true);
      try {
        await uploadEstimateFile(editingEstimate.estimateId, file);
        await loadAttachedFiles(editingEstimate.estimateId);
        showMessage("첨부파일이 저장되었습니다.", "success");
      } catch (error) {
        showMessage(error instanceof Error ? error.message : "첨부파일을 저장하지 못했습니다.", "error");
      } finally {
        setIsUploadingFile(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    },
    [canSave, editingEstimate, loadAttachedFiles]
  );

  const removeFile = useCallback(
    async (file: EstimateFile) => {
      if (!canDelete) {
        showMessage("삭제 권한이 없습니다.", "info");
        return;
      }
      try {
        await deleteEstimateFile(file.estimateId, file.fileId);
        setFiles((current) => current.filter((item) => item.fileId !== file.fileId));
        showMessage("첨부파일을 삭제했습니다.", "success");
      } catch (error) {
        showMessage(error instanceof Error ? error.message : "첨부파일을 삭제하지 못했습니다.", "error");
      }
    },
    [canDelete]
  );

  const downloadFile = useCallback(async (file: EstimateFile) => {
    try {
      await downloadEstimateFile(file);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "첨부파일을 다운로드하지 못했습니다.", "error");
    }
  }, []);

  const openPrintPopup = useCallback(() => {
    if (!canPrint) {
      showMessage("출력 권한이 없습니다.", "info");
      return;
    }
    if (!editingEstimate) {
      showMessage("저장 후 출력할 수 있습니다.", "info");
      return;
    }
    setPrintEstimate(editingEstimate);
  }, [canPrint, editingEstimate]);

  return (
    <>
      <Popup
        visible={visible}
        title={popupTitle}
        showCloseButton
        dragEnabled={false}
        width="min(1180px, calc(100vw - 40px))"
        height="min(760px, calc(100vh - 40px))"
        onHiding={closeEditor}
      >
        <section className="estimate-dialog">
          <div className="estimate-dialog__body">
          <div className="settings-section">
            <div className="settings-section__title">마스터 정보</div>
            <div className="settings-form-grid">
              <label className="field">
                <span>견적서명</span>
                <TextBox value={form.estimateName} onValueChanged={(event) => setForm((current) => ({ ...current, estimateName: event.value ?? "" }))} />
              </label>
              <label className="field">
                <span>고객명</span>
                <SelectBox
                  dataSource={activeCustomers}
                  valueExpr="customerId"
                  displayExpr="customerName"
                  value={form.customerId}
                  searchEnabled
                  placeholder="고객을 선택하세요"
                  noDataText="등록된 고객이 없습니다."
                  onValueChanged={(event) => {
                    const selectedCustomer = activeCustomers.find((customer) => customer.customerId === event.value);
                    setForm((current) => ({
                      ...current,
                      customerId: selectedCustomer?.customerId ?? null,
                      customerName: selectedCustomer?.customerName ?? ""
                    }));
                  }}
                />
              </label>
              <label className="field">
                <span>담당자</span>
                <TextBox value={form.managerName} onValueChanged={(event) => setForm((current) => ({ ...current, managerName: event.value ?? "" }))} />
              </label>
              <label className="field">
                <span>견적일</span>
                <DateBox type="date" displayFormat="yyyy-MM-dd" value={form.estimateDate} onValueChanged={(event) => setForm((current) => ({ ...current, estimateDate: String(event.value ?? today()).slice(0, 10) }))} />
              </label>
              <label className="field">
                <span>상태</span>
                <SelectBox dataSource={statusOptions} valueExpr="value" displayExpr="text" value={form.status} onValueChanged={(event) => setForm((current) => ({ ...current, status: event.value }))} />
              </label>
              <label className="field">
                <span>구축비 포함여부</span>
                <SelectBox
                  dataSource={[
                    { value: "N", text: "미포함" },
                    { value: "Y", text: "포함" }
                  ]}
                  valueExpr="value"
                  displayExpr="text"
                  value={form.constructionIncludedYn}
                  onValueChanged={(event) => setForm((current) => ({ ...current, constructionIncludedYn: event.value ?? "N" }))}
                />
              </label>
              <label className="field">
                <span>구축비 할인금액</span>
                <NumberBox
                  value={form.constructionDiscountAmount}
                  min={0}
                  format="#,##0"
                  disabled={!includeConstruction}
                  onValueChanged={(event) => setForm((current) => ({ ...current, constructionDiscountAmount: Number(event.value ?? 0) }))}
                />
              </label>
              <div className="estimate-master-file-panel">
                <div className="estimate-master-file-panel__title">
                  <strong>첨부파일</strong>
                  <div className="estimate-file-actions">
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="estimate-file-input"
                      onChange={(event) => uploadFile(event.target.files?.[0])}
                    />
                    <Button
                      text={isUploadingFile ? "업로드 중" : "파일 첨부"}
                      icon="upload"
                      stylingMode="outlined"
                      disabled={isUploadingFile || !editingEstimate || !canSave}
                      onClick={() => fileInputRef.current?.click()}
                    />
                  </div>
                </div>
                {!editingEstimate ? (
                  <p className="estimate-file-empty">견적서를 저장한 뒤 파일을 첨부할 수 있습니다.</p>
                ) : files.length === 0 ? (
                  <p className="estimate-file-empty">첨부된 파일이 없습니다.</p>
                ) : (
                  <div className="estimate-file-list">
                    {files.map((file) => (
                      <div className="estimate-file-row" key={file.fileId}>
                        <button
                          type="button"
                          className="estimate-file-name"
                          onClick={() => void downloadFile(file)}
                        >
                          {file.originalFileName}
                        </button>
                        <span>{formatFileSize(Number(file.fileSize ?? 0))}</span>
                        <Button
                          icon="download"
                          hint="다운로드"
                          stylingMode="text"
                          onClick={() => void downloadFile(file)}
                        />
                        <Button icon="trash" hint="삭제" stylingMode="text" disabled={!canDelete} onClick={() => removeFile(file)} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <label className="field field--wide field--memo">
                <span>메모</span>
                <TextArea
                  className="estimate-memo-textarea"
                  value={form.memo}
                  height={56}
                  autoResizeEnabled={false}
                  onValueChanged={(event) => setForm((current) => ({ ...current, memo: event.value ?? "" }))}
                />
              </label>
            </div>
          </div>

          <div className="settings-section estimate-detail-section">
            <div className="settings-section__title">
              상세 품목
              <Button text="품목 추가" icon="plus" stylingMode="text" disabled={!canSave} onClick={addDetail} />
            </div>
            <div className="estimate-detail-grid">
              <DataGrid
                dataSource={sortedDetails}
                keyExpr="rowId"
                showBorders
                columnAutoWidth
                height="100%"
                focusedRowEnabled
                focusedRowKey={focusedDetailRowId ?? undefined}
                repaintChangesOnly
                onCellClick={(event) => {
                  const row = event.data as DetailRow | undefined;
                  if (row?.rowId !== undefined) {
                    setFocusedDetailRowId(row.rowId);
                  }

                  const cell = event as any;
                  if (
                    canSave &&
                    cell.rowType === "data" &&
                    cell.column?.dataField &&
                    cell.column.allowEditing !== false
                  ) {
                    window.setTimeout(() => {
                      cell.component.editCell?.(cell.rowIndex, cell.columnIndex);
                    }, 0);
                  }
                }}
                onFocusedRowChanged={(event) => {
                  const row = event.row?.data as DetailRow | undefined;
                  if (row?.rowId !== undefined) {
                    setFocusedDetailRowId(row.rowId);
                  }
                }}
                onRowUpdating={(event) => {
                  if (!canSave) {
                    showMessage("저장 권한이 없습니다.", "info");
                    event.cancel = true;
                    return;
                  }
                  const next = { ...event.oldData, ...event.newData } as DetailRow;
                  if (event.newData.itemName) {
                    const masterItem = activeMasterItems.find((item) => item.itemName === event.newData.itemName);
                    if (masterItem) {
                      next.itemCode = masterItem.itemCode;
                      next.spec = masterItem.spec;
                      next.unit = masterItem.unit ?? "EA";
                      next.constructionPrice = Number(masterItem.constructionPrice ?? 0);
                      next.unitPrice = Number(masterItem.unitPrice ?? 0);
                      next.discountRate = 0;
                      next.discountAmount = 0;
                    }
                  }
                  if ("quantity" in event.newData || "unitPrice" in event.newData || "discountRate" in event.newData) {
                    if (Number(next.unitPrice ?? 0) <= 0) {
                      next.discountRate = 0;
                      next.discountAmount = 0;
                    } else {
                      next.discountRate = clampDiscountRate(Number(next.discountRate ?? 0));
                      next.discountAmount = Math.min(calculateGrossAmount(next), Math.max(0, calculateDiscountAmount(next)));
                    }
                  }
                  if ("discountAmount" in event.newData) {
                    if (Number(next.unitPrice ?? 0) <= 0) {
                      next.discountRate = 0;
                      next.discountAmount = 0;
                    } else {
                      next.discountAmount = Math.min(calculateGrossAmount(next), Math.max(0, Number(next.discountAmount ?? 0)));
                      next.discountRate = calculateDiscountRate(next);
                    }
                  }
                  if ("sortOrder" in event.newData) {
                    const sortOrder = Number(event.newData.sortOrder);
                    next.sortOrder = Number.isFinite(sortOrder) && sortOrder > 0 ? sortOrder : null;
                  }
                  setDetails((current) => current.map((item) => (item.rowId === next.rowId ? next : item)));
                }}
                onEditorPreparing={(event) => {
                  if (event.parentType !== "dataRow") return;

                  const originalKeyDown = event.editorOptions.onKeyDown;
                  event.editorOptions.onKeyDown = (args: any) => {
                    originalKeyDown?.(args);

                    const keyboardEvent = args.event as KeyboardEvent | undefined;
                    const key = keyboardEvent?.key ?? "";
                    if (!keyboardEvent || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) return;

                    keyboardEvent.preventDefault();
                    keyboardEvent.stopPropagation();

                    const rowKey = Number(event.row?.key ?? event.row?.data?.rowId);
                    if (Number.isNaN(rowKey)) return;

                    const directionMap: Record<string, "up" | "down" | "left" | "right"> = {
                      ArrowUp: "up",
                      ArrowDown: "down",
                      ArrowLeft: "left",
                      ArrowRight: "right"
                    };
                    moveDetailEditorFocus(event.component, rowKey, event.dataField, directionMap[key]);
                  };
                }}
                onRowRemoving={(event) => {
                  if (!canSave) {
                    showMessage("삭제 권한이 없습니다.", "info");
                    event.cancel = true;
                    return;
                  }
                  const row = event.data as DetailRow;
                  event.cancel = true;
                  setDeleteDetailTarget(row);
                }}
              >
                <Paging enabled={false} />
                <Scrolling mode="standard" showScrollbar="always" useNative />
                <KeyboardNavigation enabled editOnKeyPress enterKeyAction="moveFocus" enterKeyDirection="column" />
                <Sorting mode="none" />
                <Editing mode="cell" allowUpdating={canSave} allowDeleting={false} confirmDelete={false} startEditAction="click" selectTextOnEditStart />
                <Column dataField="sortOrder" caption="정렬순서" dataType="number" format="#,##0" width={70} cssClass="grid-cell-number" />
                <Column dataField="itemName" caption="품목명" minWidth={160}>
                  <Lookup dataSource={activeMasterItems} valueExpr="itemName" displayExpr="itemName" />
                </Column>
                <Column dataField="spec" caption="규격" minWidth={300} />
                <Column dataField="constructionPrice" caption="구축비" dataType="number" format="#,##0.##" width={80} cssClass="grid-cell-number" />
                <Column dataField="unitPrice" caption="단가" dataType="number" format="#,##0.##" width={70} cssClass="grid-cell-number" />
                <Column dataField="discountRate" caption="DC(%)" dataType="number" format="#,##0.##" width={58} cssClass="grid-cell-number" />
                <Column
                  caption="공급가"
                  dataType="number"
                  format="#,##0.##"
                  width={70}
                  cssClass="grid-cell-number"
                  allowEditing={false}
                  calculateCellValue={(row: DetailRow) => calculateNetSupplyAmount(row)}
                />
                <Column dataField="remark" caption="비고" minWidth={240} />
                <Column
                  caption="삭제"
                  width={42}
                  minWidth={42}
                  allowEditing={false}
                  cellRender={(cell) => (
                    <Button
                      icon="trash"
                      hint="삭제"
                      stylingMode="text"
                      disabled={!canSave}
                      onClick={() => setDeleteDetailTarget(cell.data as DetailRow)}
                    />
                  )}
                />
              </DataGrid>
            </div>
          </div>

          </div>

          <div className="estimate-dialog__footer">
            <div className="estimate-summary">
              {includeConstruction ? <span>구축비 할인: {constructionDiscountAmount.toLocaleString()}</span> : null}
              <span>구축비 합계: {netConstructionTotal.toLocaleString()}</span>
              <span>공급가액 합계: {maintenanceSupplySubtotal.toLocaleString()}</span>
            </div>

            <div className="dialog-actions">
              <Button text="저장" icon="save" type="default" disabled={isSaving || !canSave} onClick={saveEstimate} />
              <Button text="출력" icon="print" stylingMode="outlined" disabled={isSaving || !editingEstimate || !canPrint} onClick={openPrintPopup} />
              <Button text="닫기" icon="close" stylingMode="outlined" onClick={closeEditor} />
            </div>
          </div>
        </section>
      </Popup>

      <Popup
        visible={deleteDetailTarget !== null}
        title="상세 품목 삭제"
        showCloseButton
        dragEnabled={false}
        width={360}
        height="auto"
        onHiding={() => setDeleteDetailTarget(null)}
      >
        <section className="dialog-panel">
          <p className="dialog-description">선택한 상세 품목을 삭제하시겠습니까?</p>
          <div className="dialog-actions">
            <Button
              text="삭제"
              icon="trash"
              type="danger"
              onClick={() => {
                if (deleteDetailTarget) {
                  setDetails((current) => current.filter((item) => item.rowId !== deleteDetailTarget.rowId));
                }
                setDeleteDetailTarget(null);
              }}
            />
            <Button text="취소" icon="close" stylingMode="outlined" onClick={() => setDeleteDetailTarget(null)} />
          </div>
        </section>
      </Popup>

      <EstimatePrintPopup visible={printEstimate !== null} estimate={printEstimate} onClose={() => setPrintEstimate(null)} />
    </>
  );
}

