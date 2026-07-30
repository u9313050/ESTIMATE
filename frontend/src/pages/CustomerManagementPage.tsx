import DataGrid, { Column, Editing, FilterRow, Lookup, Pager, Paging, Scrolling, SearchPanel, Sorting } from "devextreme-react/data-grid";
import type { DataGridRef } from "devextreme-react/data-grid";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useWindowActions } from "../components/layout/windowActions";
import { createCustomer, deleteCustomer, fetchCustomers, updateCustomer, type ManagedCustomer } from "../services/customerService";
import { useScreenPermission } from "../stores/permissionStore";
import { useGridSettings } from "../hooks/useGridSettings";
import { getGridHeight, getGridPageSize } from "../hooks/useGridPagination";
import { showMessage } from "../utils/notify";

const useOptions = [
  { value: "Y", text: "사용" },
  { value: "N", text: "미사용" }
];

const toSaveRequest = (customer: ManagedCustomer) => ({
  customerName: customer.customerName,
  businessNo: customer.businessNo?.trim() || null,
  representative: customer.representative?.trim() || null,
  phone: customer.phone?.trim() || null,
  email: customer.email?.trim() || null,
  address: customer.address?.trim() || null,
  useYn: customer.useYn,
  memo: customer.memo?.trim() || null
});

export default function CustomerManagementPage() {
  const gridRef = useRef<DataGridRef<ManagedCustomer, number> | null>(null);
  const permission = useScreenPermission("/customers");
  const gridSettings = useGridSettings();
  const [customers, setCustomers] = useState<ManagedCustomer[]>([]);
  const gridPageSize = getGridPageSize(customers.length, gridSettings.gridPageSize);
  const gridHeight = getGridHeight(customers.length, gridPageSize);
  const [selectedCustomer, setSelectedCustomer] = useState<ManagedCustomer | null>(null);

  const loadCustomers = useCallback(async () => {
    try {
      const nextCustomers = await fetchCustomers();
      setCustomers(nextCustomers);
      setSelectedCustomer(null);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "고객 목록을 불러오지 못했습니다.", "error");
    }
  }, []);

  const removeCustomer = useCallback(async (customer: ManagedCustomer) => {
    if (!permission.delete) {
      showMessage("삭제 권한이 없습니다.", "info");
      return;
    }
    const saved = await deleteCustomer(customer.customerId);
    setCustomers((current) => current.map((item) => (item.customerId === saved.customerId ? saved : item)));
    setSelectedCustomer((current) => (current?.customerId === saved.customerId ? saved : current));
    showMessage("고객이 미사용 처리되었습니다.", "success");
  }, [permission.delete]);

  const addCustomer = useCallback(() => {
    if (!permission.save) {
      showMessage("저장 권한이 없습니다.", "info");
      return;
    }
    const hasNewRow = customers.some((customer) => customer.customerId < 0);

    if (hasNewRow) {
      showMessage("작성 중인 신규 행을 먼저 저장하세요.", "info");
      return;
    }

    const nextCustomer: ManagedCustomer = {
      customerId: -Date.now(),
      customerName: "",
      businessNo: "",
      representative: "",
      phone: "",
      email: "",
      address: "",
      useYn: "Y",
      memo: "",
      createdAt: "",
      updatedAt: null
    };

    setCustomers((current) => [nextCustomer, ...current]);
    setSelectedCustomer(nextCustomer);
  }, [customers, permission.save]);

  const windowActions = useMemo(
    () => ({
      clear: () => {
        setCustomers([]);
        setSelectedCustomer(null);
      },
      search: loadCustomers,
      new: addCustomer,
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
        if (!selectedCustomer) {
          showMessage("삭제할 고객을 선택하세요.", "info");
          return;
        }

        if (selectedCustomer.customerId < 0) {
          setCustomers((current) => current.filter((customer) => customer.customerId !== selectedCustomer.customerId));
          setSelectedCustomer(null);
          return;
        }

        await removeCustomer(selectedCustomer);
      },
      print: () => window.print()
    }),
    [addCustomer, loadCustomers, permission.delete, permission.save, removeCustomer, selectedCustomer]
  );

  useWindowActions(windowActions);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  return (
    <section className="page page--fill">
      <div className="page-header">
        <div>
          <h2>고객 관리</h2>
          <p className="page-description">고객사 정보와 담당 연락처를 관리합니다.</p>
        </div>
      </div>

      <section className="grid-panel grid-panel--with-search">
        <div className="grid-panel__title">고객 목록</div>
        <DataGrid
          ref={gridRef}
          dataSource={customers}
          keyExpr="customerId"
          width="100%"
          height={gridHeight}
          showBorders
          columnAutoWidth={false}
          allowColumnResizing
          columnResizingMode="widget"
          focusedRowEnabled
          repaintChangesOnly
          onFocusedRowChanged={(event) => {
            setSelectedCustomer((event.row?.data as ManagedCustomer | undefined) ?? null);
          }}
          onRowUpdating={(event) => {
            if (!permission.save) {
              showMessage("저장 권한이 없습니다.", "info");
              event.cancel = true;
              return;
            }
            const current = { ...event.oldData, ...event.newData } as ManagedCustomer;
            const saveRequest = current.customerId < 0 ? createCustomer(toSaveRequest(current)) : updateCustomer(current.customerId, toSaveRequest(current));

            event.cancel = saveRequest
              .then((saved) => {
                setCustomers((currentCustomers) => currentCustomers.map((customer) => (customer.customerId === current.customerId ? saved : customer)));
                setSelectedCustomer(saved);
                showMessage("고객 정보가 저장되었습니다.", "success");
                return false;
              })
              .catch((error) => {
                showMessage(error instanceof Error ? error.message : "고객 정보를 저장하지 못했습니다.", "error");
                return true;
              });
          }}
        >
          <SearchPanel visible placeholder="고객 검색" />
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
          <Column dataField="customerId" caption="ID" allowEditing={false} width={80} cssClass="grid-cell-readonly" />
          <Column dataField="customerName" caption="고객사명" width={180} />
          <Column dataField="businessNo" caption="사업자번호" width={150} />
          <Column dataField="representative" caption="대표자" width={120} />
          <Column dataField="phone" caption="연락처" width={150} />
          <Column dataField="email" caption="이메일" width={200} />
          <Column dataField="address" caption="주소" width={280} />
          <Column dataField="useYn" caption="사용여부" width={120}>
            <Lookup dataSource={useOptions} valueExpr="value" displayExpr="text" />
          </Column>
          <Column dataField="memo" caption="메모" width={220} />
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
