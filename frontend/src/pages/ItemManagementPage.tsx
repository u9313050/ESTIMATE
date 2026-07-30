import DataGrid, { Column, Editing, FilterRow, Lookup, Pager, Paging, Scrolling, SearchPanel, Sorting } from "devextreme-react/data-grid";
import type { DataGridRef } from "devextreme-react/data-grid";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useWindowActions } from "../components/layout/windowActions";
import { createItem, deleteItem, fetchItems, updateItem, type ManagedItem } from "../services/itemService";
import { useScreenPermission } from "../stores/permissionStore";
import { useGridSettings } from "../hooks/useGridSettings";
import { getGridHeight, getGridPageSize } from "../hooks/useGridPagination";
import { showMessage } from "../utils/notify";

const useOptions = [
  { value: "Y", text: "사용" },
  { value: "N", text: "미사용" }
];

const unitOptions = ["EA", "BOX", "SET", "KG", "M", "HOUR"];

const toSaveRequest = (item: ManagedItem) => ({
  itemCode: item.itemCode?.trim() || null,
  itemName: item.itemName,
  spec: item.spec?.trim() || null,
  unit: item.unit?.trim() || null,
  constructionPrice: Number(item.constructionPrice ?? 0),
  unitPrice: Number(item.unitPrice ?? 0),
  sortOrder: Number(item.sortOrder ?? 0),
  useYn: item.useYn,
  description: item.description?.trim() || null
});

export default function ItemManagementPage() {
  const gridRef = useRef<DataGridRef<ManagedItem, number> | null>(null);
  const permission = useScreenPermission("/items");
  const gridSettings = useGridSettings();
  const [items, setItems] = useState<ManagedItem[]>([]);
  const gridPageSize = getGridPageSize(items.length, gridSettings.gridPageSize);
  const gridHeight = getGridHeight(items.length, gridPageSize);
  const [selectedItem, setSelectedItem] = useState<ManagedItem | null>(null);

  const loadItems = useCallback(async () => {
    try {
      const nextItems = await fetchItems();
      setItems(nextItems);
      setSelectedItem(null);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "품목 목록을 불러오지 못했습니다.", "error");
    }
  }, []);

  const removeItem = useCallback(async (item: ManagedItem) => {
    if (!permission.delete) {
      showMessage("삭제 권한이 없습니다.", "info");
      return null;
    }
    const saved = await deleteItem(item.itemId);
    setItems((current) => current.map((currentItem) => (currentItem.itemId === saved.itemId ? saved : currentItem)));
    setSelectedItem((current) => (current?.itemId === saved.itemId ? saved : current));
    showMessage("품목이 미사용 처리되었습니다.", "success");
    return saved;
  }, [permission.delete]);

  const addItem = useCallback(() => {
    if (!permission.save) {
      showMessage("저장 권한이 없습니다.", "info");
      return;
    }
    const hasNewRow = items.some((item) => item.itemId < 0);

    if (hasNewRow) {
      showMessage("작성 중인 신규 행을 먼저 저장하세요.", "info");
      return;
    }

    const nextItem: ManagedItem = {
      itemId: -Date.now(),
      itemCode: "",
      itemName: "",
      spec: "",
      unit: "EA",
      constructionPrice: 0,
      unitPrice: 0,
      sortOrder: items.length > 0 ? Math.max(...items.map((item) => Number(item.sortOrder ?? 0))) + 10 : 10,
      useYn: "Y",
      description: "",
      createdAt: "",
      updatedAt: null
    };

    setItems((current) => [nextItem, ...current]);
    setSelectedItem(nextItem);
  }, [items, permission.save]);

  const windowActions = useMemo(
    () => ({
      clear: () => {
        setItems([]);
        setSelectedItem(null);
      },
      search: loadItems,
      new: addItem,
      save: async () => {
        if (!permission.save) {
          showMessage("저장 권한이 없습니다.", "info");
          return;
        }
        await gridRef.current?.instance().saveEditData();
      },
      delete: async () => {
        if (!permission.delete) {
          showMessage("삭제 권한이 없습니다.", "info");
          return;
        }
        if (!selectedItem) {
          showMessage("삭제할 품목을 선택하세요.", "info");
          return;
        }

        if (selectedItem.itemId < 0) {
          setItems((current) => current.filter((item) => item.itemId !== selectedItem.itemId));
          setSelectedItem(null);
          return;
        }

        await removeItem(selectedItem);
      },
      print: () => window.print()
    }),
    [addItem, loadItems, permission.delete, permission.save, removeItem, selectedItem]
  );

  useWindowActions(windowActions);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  return (
    <section className="page page--fill">
      <div className="page-header">
        <div>
          <h2>품목 관리</h2>
          <p className="page-description">견적서에 자주 사용하는 품목명, 규격, 단위, 구축비, 유지보수비를 관리합니다.</p>
        </div>
      </div>

      <section className="grid-panel grid-panel--with-search">
        <div className="grid-panel__title">품목 목록</div>
        <DataGrid
          ref={gridRef}
          dataSource={items}
          keyExpr="itemId"
          width="100%"
          height={gridHeight}
          showBorders
          columnAutoWidth={false}
          allowColumnResizing
          columnResizingMode="widget"
          focusedRowEnabled
          repaintChangesOnly
          onFocusedRowChanged={(event) => {
            setSelectedItem((event.row?.data as ManagedItem | undefined) ?? null);
          }}
          onRowUpdating={(event) => {
            if (!permission.save) {
              showMessage("저장 권한이 없습니다.", "info");
              event.cancel = true;
              return;
            }
            const current = { ...event.oldData, ...event.newData } as ManagedItem;
            const saveRequest = current.itemId < 0 ? createItem(toSaveRequest(current)) : updateItem(current.itemId, toSaveRequest(current));

            event.cancel = saveRequest
              .then((saved) => {
                setItems((currentItems) => currentItems.map((item) => (item.itemId === current.itemId ? saved : item)));
                setSelectedItem(saved);
                showMessage("품목 정보가 저장되었습니다.", "success");
                return false;
              })
              .catch((error) => {
                showMessage(error instanceof Error ? error.message : "품목 정보를 저장하지 못했습니다.", "error");
                return true;
              });
          }}
        >
          <SearchPanel visible placeholder="품목 검색" />
          <Scrolling mode="standard" showScrollbar="always" useNative={false} />
          <FilterRow visible={gridSettings.gridShowFilterRow} />
          <Sorting mode={gridSettings.gridAllowSorting ? "single" : "none"} />
          <Editing
            mode="batch"
            allowUpdating={permission.save}
            texts={{
              saveRowChanges: "저장",
              cancelRowChanges: "취소"
            }}
          />
          <Paging pageSize={gridPageSize} />
          <Pager
            visible
            displayMode="full"
            showNavigationButtons
            showPageSizeSelector={false}
            showInfo={false}
          />
          <Column dataField="itemId" caption="ID" allowEditing={false} width={80} cssClass="grid-cell-readonly" />
          <Column dataField="itemCode" caption="품목 코드" width={150} />
          <Column dataField="itemName" caption="품목명" width={180} />
          <Column dataField="spec" caption="규격" width={180} />
          <Column dataField="unit" caption="단위" width={110}>
            <Lookup dataSource={unitOptions} />
          </Column>
          <Column dataField="constructionPrice" caption="구축비" dataType="number" format="#,##0.##" width={140} cssClass="grid-cell-number" />
          <Column dataField="unitPrice" caption="유지보수비" dataType="number" format="#,##0.##" width={140} cssClass="grid-cell-number" />
          <Column dataField="sortOrder" caption="정렬순서" dataType="number" format="#,##0" width={110} cssClass="grid-cell-number" />
          <Column dataField="useYn" caption="사용여부" width={120}>
            <Lookup dataSource={useOptions} valueExpr="value" displayExpr="text" />
          </Column>
          <Column dataField="description" caption="설명" width={240} />
          <Column
            dataField="createdAt"
            caption="등록일"
            dataType="datetime"
            format="yyyy-MM-dd HH:mm"
            allowEditing={false}
            cssClass="grid-cell-readonly"
            width={170}
          />
          <Column
            dataField="updatedAt"
            caption="수정일"
            dataType="datetime"
            format="yyyy-MM-dd HH:mm"
            allowEditing={false}
            cssClass="grid-cell-readonly"
            width={170}
          />
        </DataGrid>
      </section>
    </section>
  );
}
