import Button from "devextreme-react/button";
import DataGrid, {
  Button as GridButton,
  Column,
  Editing,
  Lookup,
  FilterRow,
  Pager,
  Paging,
  SearchPanel,
  Sorting
} from "devextreme-react/data-grid";
import type { DataGridRef } from "devextreme-react/data-grid";
import Popup from "devextreme-react/popup";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useWindowActions } from "../components/layout/windowActions";
import { resetUserPassword, deleteUser, fetchUsers, updateUser, type ManagedUser } from "../services/userService";
import { useScreenPermission } from "../stores/permissionStore";
import { useGridSettings } from "../hooks/useGridSettings";
import { getGridHeight, getGridPageSize } from "../hooks/useGridPagination";
import { showMessage } from "../utils/notify";

const roleOptions = [
  { value: "ADMIN", text: "관리자" },
  { value: "USER", text: "일반 사용자" }
];

const useOptions = [
  { value: "Y", text: "승인" },
  { value: "N", text: "미승인" }
];

export default function UserManagementPage() {
  const gridRef = useRef<DataGridRef<ManagedUser, number> | null>(null);
  const permission = useScreenPermission("/users");
  const gridSettings = useGridSettings();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const gridPageSize = getGridPageSize(users.length, gridSettings.gridPageSize);
  const gridHeight = getGridHeight(users.length, gridPageSize);
  const [passwordTarget, setPasswordTarget] = useState<ManagedUser | null>(null);
  const [isPasswordSaving, setIsPasswordSaving] = useState(false);
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);

  const loadUsers = useCallback(async () => {
    try {
      const nextUsers = await fetchUsers();
      setUsers(nextUsers);
      setSelectedUser(null);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "사용자 목록을 불러오지 못했습니다.", "error");
    }
  }, []);

  const removeUser = useCallback(async (user: ManagedUser) => {
    if (!permission.delete) {
      showMessage("삭제 권한이 없습니다.", "info");
      return null;
    }
    const saved = await deleteUser(user.userId);
    setUsers((items) => items.filter((item) => item.userId !== saved.userId));
    setSelectedUser((current) => (current?.userId === saved.userId ? null : current));
    showMessage("사용자가 삭제되었습니다.", "success");
    return saved;
  }, [permission.delete]);

  const windowActions = useMemo(
    () => ({
      clear: () => {
        setUsers([]);
        setSelectedUser(null);
      },
      search: loadUsers,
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
        if (!selectedUser) {
          showMessage("삭제할 사용자를 선택하세요.", "info");
          return;
        }

        await removeUser(selectedUser);
      },
      print: () => window.print()
    }),
    [loadUsers, permission.delete, permission.save, removeUser, selectedUser]
  );

  useWindowActions(windowActions);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openPasswordPopup = (user: ManagedUser) => {
    if (!permission.save) {
      showMessage("저장 권한이 없습니다.", "info");
      return;
    }
    setPasswordTarget(user);
  };

  const closePasswordPopup = () => {
    if (!isPasswordSaving) {
      setPasswordTarget(null);
    }
  };

  const handleResetPassword = async () => {
    if (!passwordTarget) {
      return;
    }
    if (!permission.save) {
      showMessage("저장 권한이 없습니다.", "info");
      return;
    }

    setIsPasswordSaving(true);

    try {
      await resetUserPassword(passwordTarget.userId);
      showMessage("비밀번호가 로그인 ID로 초기화되었습니다.", "success");
      setPasswordTarget(null);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "비밀번호를 초기화하지 못했습니다.", "error");
    } finally {
      setIsPasswordSaving(false);
    }
  };

  return (
    <section className="page page--fill">
      <div className="page-header">
        <div>
          <h2>사용자 관리</h2>
          <p className="page-description">회원가입 사용자와 관리자 권한, 승인 여부를 관리합니다.</p>
        </div>
      </div>

      <section className="grid-panel grid-panel--with-search">
        <div className="grid-panel__title">사용자 목록</div>
        <DataGrid
          ref={gridRef}
          dataSource={users}
          keyExpr="userId"
          width="100%"
          height={gridHeight}
          showBorders
          columnAutoWidth
          focusedRowEnabled
          repaintChangesOnly
          onFocusedRowChanged={(event) => {
            setSelectedUser((event.row?.data as ManagedUser | undefined) ?? null);
          }}
          onRowUpdating={(event) => {
            if (!permission.save) {
              showMessage("저장 권한이 없습니다.", "info");
              event.cancel = true;
              return;
            }
            const current = { ...event.oldData, ...event.newData } as ManagedUser;

          event.cancel = updateUser(current.userId, {
            userName: current.userName,
            email: current.email,
            roleCode: current.roleCode,
            useYn: current.useYn
          })
            .then((saved) => {
              setUsers((items) => items.map((item) => (item.userId === saved.userId ? saved : item)));
              setSelectedUser((current) => (current?.userId === saved.userId ? saved : current));
              showMessage("사용자 정보가 저장되었습니다.", "success");
              return false;
            })
            .catch((error) => {
              showMessage(error instanceof Error ? error.message : "사용자 정보를 저장하지 못했습니다.", "error");
              return true;
            });
          }}
          onRowRemoving={(event) => {
            if (!permission.delete) {
              showMessage("삭제 권한이 없습니다.", "info");
              event.cancel = true;
              return;
            }
            const current = event.data as ManagedUser;

          event.cancel = removeUser(current)
            .then(() => {
              return true;
            })
            .catch((error) => {
              showMessage(error instanceof Error ? error.message : "사용자를 삭제하지 못했습니다.", "error");
              return true;
            });
          }}
        >
          <FilterRow visible={gridSettings.gridShowFilterRow} />
          <Sorting mode={gridSettings.gridAllowSorting ? "single" : "none"} />
        <SearchPanel visible placeholder="사용자 검색" />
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
        <Column dataField="userId" caption="ID" allowEditing={false} width={80} cssClass="grid-cell-readonly" />
        <Column dataField="loginId" caption="로그인 ID" allowEditing={false} cssClass="grid-cell-readonly" />
        <Column dataField="userName" caption="이름" />
        <Column dataField="email" caption="이메일" />
        <Column dataField="roleCode" caption="권한" width={140}>
          <Lookup dataSource={roleOptions} valueExpr="value" displayExpr="text" />
        </Column>
        <Column dataField="useYn" caption="승인여부" width={120}>
          <Lookup dataSource={useOptions} valueExpr="value" displayExpr="text" />
        </Column>
        <Column
          dataField="lastLoginAt"
          caption="최근 로그인"
          dataType="datetime"
          format="yyyy-MM-dd HH:mm"
          allowEditing={false}
          cssClass="grid-cell-readonly"
        />
        <Column
          dataField="createdAt"
          caption="등록일"
          dataType="datetime"
          format="yyyy-MM-dd HH:mm"
          allowEditing={false}
          cssClass="grid-cell-readonly"
        />
        <Column type="buttons" caption="관리" width={80}>
          <GridButton
            hint="비밀번호 초기화"
            icon="key"
            onClick={(event) => {
              if (event.row?.data) {
                openPasswordPopup(event.row.data as ManagedUser);
              }
            }}
          />
        </Column>
        </DataGrid>
      </section>

      <Popup
        visible={!!passwordTarget}
        title="비밀번호 초기화"
        showCloseButton
        dragEnabled={false}
        hideOnOutsideClick={!isPasswordSaving}
        width="min(420px, calc(100vw - 32px))"
        height="auto"
        onHiding={closePasswordPopup}
      >
        <section className="dialog-panel">
          <Button
            text={isPasswordSaving ? "초기화 중..." : "비밀번호 초기화"}
            type="default"
            stylingMode="contained"
            width="100%"
            disabled={isPasswordSaving}
            onClick={handleResetPassword}
          />
        </section>
      </Popup>
    </section>
  );
}
