import DataGrid, { Column, Editing, FilterRow, Pager, Paging, Sorting } from "devextreme-react/data-grid";
import type { DataGridRef } from "devextreme-react/data-grid";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useWindowActions } from "../components/layout/windowActions";
import {
  fetchPermissionUsers,
  fetchScreenPermissions,
  saveScreenPermissions,
  type PermissionUser,
  type ScreenPermission
} from "../services/permissionService";
import { useScreenPermission } from "../stores/permissionStore";
import { useGridSettings } from "../hooks/useGridSettings";
import { getGridHeight, getGridPageSize } from "../hooks/useGridPagination";
import { showMessage } from "../utils/notify";

const ynToBoolean = (value: "Y" | "N") => value === "Y";
const booleanToYn = (value: boolean): "Y" | "N" => (value ? "Y" : "N");
const approvalLabel = (value: "Y" | "N") => (value === "Y" ? "승인" : "미승인");

type PermissionRow = Omit<ScreenPermission, "readYn" | "saveYn" | "deleteYn" | "printYn"> & {
  readYn: boolean;
  saveYn: boolean;
  deleteYn: boolean;
  printYn: boolean;
};

const toRows = (items: ScreenPermission[]): PermissionRow[] =>
  items.map((item) => ({
    ...item,
    readYn: ynToBoolean(item.readYn),
    saveYn: ynToBoolean(item.saveYn),
    deleteYn: ynToBoolean(item.deleteYn),
    printYn: ynToBoolean(item.printYn)
  }));

export default function PermissionManagementPage() {
  const gridRef = useRef<DataGridRef<PermissionRow, number> | null>(null);
  const screenPermission = useScreenPermission("/permissions");
  const gridSettings = useGridSettings();
  const permissionsRef = useRef<PermissionRow[]>([]);
  const [users, setUsers] = useState<PermissionUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [permissions, setPermissions] = useState<PermissionRow[]>([]);
  const userGridPageSize = getGridPageSize(users.length, gridSettings.gridPageSize);
  const permissionGridPageSize = getGridPageSize(permissions.length, gridSettings.gridPageSize);
  const userGridHeight = getGridHeight(users.length, userGridPageSize);
  const permissionGridHeight = getGridHeight(permissions.length, permissionGridPageSize);

  const selectedUser = users.find((user) => user.userId === selectedUserId) ?? null;
  const isAdmin = selectedUser?.roleCode === "ADMIN";

  const loadUsers = useCallback(async () => {
    const nextUsers = await fetchPermissionUsers();
    setUsers(nextUsers);
    setSelectedUserId((current) => current ?? nextUsers[0]?.userId ?? null);
  }, []);

  const loadPermissions = useCallback(async (userId: number | null = selectedUserId) => {
    if (!userId) {
      setPermissions([]);
      return;
    }

    try {
      const nextPermissions = await fetchScreenPermissions(userId);
      const nextRows = toRows(nextPermissions);
      permissionsRef.current = nextRows;
      setPermissions(nextRows);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "권한 정보를 불러오지 못했습니다.", "error");
    }
  }, [selectedUserId]);

  const savePermissions = useCallback(async () => {
    if (!screenPermission.save) {
      showMessage("저장 권한이 없습니다.", "info");
      return;
    }
    if (!selectedUserId) {
      showMessage("권한을 저장할 사용자를 선택하세요.", "info");
      return;
    }

    if (isAdmin) {
      showMessage("관리자는 모든 권한이 자동 부여됩니다.", "info");
      return;
    }

    await gridRef.current?.instance().saveEditData();
    const saved = await saveScreenPermissions(selectedUserId, {
      permissions: permissionsRef.current.map((permission) => ({
        screenId: permission.screenId,
        readYn: booleanToYn(permission.readYn),
        saveYn: booleanToYn(permission.saveYn),
        deleteYn: booleanToYn(permission.deleteYn),
        printYn: booleanToYn(permission.printYn)
      }))
    });
    const savedRows = toRows(saved);
    permissionsRef.current = savedRows;
    setPermissions(savedRows);
    showMessage("화면 권한이 저장되었습니다.", "success");
  }, [isAdmin, screenPermission.save, selectedUserId]);

  const togglePermissionColumn = useCallback((field: "readYn" | "saveYn" | "deleteYn" | "printYn") => {
    if (!screenPermission.save) {
      showMessage("저장 권한이 없습니다.", "info");
      return;
    }
    if (isAdmin) {
      showMessage("관리자는 모든 권한이 자동 부여됩니다.", "info");
      return;
    }

    const nextValue = permissionsRef.current.some((permission) => !permission[field]);
    const nextRows = permissionsRef.current.map((permission) => ({
      ...permission,
      [field]: nextValue
    }));

    permissionsRef.current = nextRows;
    setPermissions(nextRows);
  }, [isAdmin, screenPermission.save]);

  const windowActions = useMemo(
    () => ({
      clear: () => {
        setUsers([]);
        setSelectedUserId(null);
        setPermissions([]);
        permissionsRef.current = [];
      },
      search: async () => {
        await loadUsers();
        await loadPermissions();
      },
      save: savePermissions,
      print: () => window.print()
    }),
    [loadPermissions, loadUsers, savePermissions]
  );

  useWindowActions(windowActions);

  useEffect(() => {
    loadUsers().catch((error) => {
      showMessage(error instanceof Error ? error.message : "사용자 목록을 불러오지 못했습니다.", "error");
    });
  }, [loadUsers]);

  useEffect(() => {
    loadPermissions(selectedUserId);
  }, [loadPermissions, selectedUserId]);

  return (
    <section className="page page--fill">
      <div className="page-header">
        <div>
          <h2>권한 관리</h2>
          <p className="page-description">사용자별 화면 조회, 저장, 삭제, 출력 권한을 관리합니다.</p>
        </div>
      </div>

      <div className="permission-split">
        <section className="permission-panel">
          <div className="permission-panel__title">사용자 목록</div>
          <DataGrid
            className="permission-user-grid"
            dataSource={users}
            keyExpr="userId"
            width="100%"
            height={userGridHeight}
            showBorders
            focusedRowEnabled
            focusedRowKey={selectedUserId ?? undefined}
            onFocusedRowChanged={(event) => {
              const user = event.row?.data as PermissionUser | undefined;
            setSelectedUserId(user?.userId ?? null);
          }}
          >
            <FilterRow visible={gridSettings.gridShowFilterRow} />
            <Sorting mode={gridSettings.gridAllowSorting ? "single" : "none"} />
          <Paging pageSize={userGridPageSize} />
          <Pager
            visible
            displayMode="full"
            showNavigationButtons
            showPageSizeSelector={false}
            showInfo={false}
          />
            <Column dataField="loginId" caption="로그인 ID" minWidth={150} />
            <Column dataField="userName" caption="이름" width={120} />
            <Column dataField="roleCode" caption="권한" width={90} />
            <Column dataField="useYn" caption="승인" width={80} calculateDisplayValue={(row: PermissionUser) => approvalLabel(row.useYn)} />
          </DataGrid>
        </section>

        <section className="permission-panel permission-panel--wide">
          <div className="permission-panel__title">
            화면별 권한
            {selectedUser && <span>{selectedUser.loginId} / {selectedUser.userName}</span>}
          </div>
          <DataGrid
            ref={gridRef}
            dataSource={permissions}
            keyExpr="screenId"
            width="100%"
            height={permissionGridHeight}
            showBorders
            columnAutoWidth
            focusedRowEnabled
            repaintChangesOnly
            onCellDblClick={(event) => {
              const field = event.column?.dataField;
              if (event.rowType === "header" && (field === "readYn" || field === "saveYn" || field === "deleteYn" || field === "printYn")) {
                togglePermissionColumn(field);
              }
            }}
            onRowUpdating={(event) => {
              if (!screenPermission.save) {
                showMessage("저장 권한이 없습니다.", "info");
                event.cancel = true;
                return;
              }
              const current = { ...event.oldData, ...event.newData } as PermissionRow;
              const nextRows = permissionsRef.current.map((item) => (item.screenId === current.screenId ? current : item));
              permissionsRef.current = nextRows;
              setPermissions(nextRows);
            }}
          >
            <Editing mode="batch" allowUpdating={!isAdmin && screenPermission.save} />
            <FilterRow visible={gridSettings.gridShowFilterRow} />
            <Sorting mode={gridSettings.gridAllowSorting ? "single" : "none"} />
          <Paging pageSize={permissionGridPageSize} />
          <Pager
            visible
            displayMode="full"
            showNavigationButtons
            showPageSizeSelector={false}
            showInfo={false}
          />
            <Column dataField="screenCode" caption="화면 코드" allowEditing={false} width={160} cssClass="grid-cell-readonly" />
            <Column dataField="screenName" caption="화면명" allowEditing={false} width={180} cssClass="grid-cell-readonly" />
            <Column dataField="screenPath" caption="URL 경로" allowEditing={false} minWidth={220} cssClass="grid-cell-readonly" />
            <Column dataField="readYn" caption="조회" dataType="boolean" width={100} />
            <Column dataField="saveYn" caption="저장" dataType="boolean" width={100} />
            <Column dataField="deleteYn" caption="삭제" dataType="boolean" width={100} />
            <Column dataField="printYn" caption="출력" dataType="boolean" width={100} />
          </DataGrid>
        </section>
      </div>
    </section>
  );
}
