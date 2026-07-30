import DataGrid, { Column, Editing, FilterRow, Lookup, Pager, Paging, SearchPanel, Sorting } from "devextreme-react/data-grid";
import type { DataGridRef } from "devextreme-react/data-grid";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useWindowActions } from "../components/layout/windowActions";
import { createScreen, deleteScreen, fetchScreens, updateScreen, type ManagedScreen } from "../services/screenService";
import { useScreenPermission } from "../stores/permissionStore";
import { useGridSettings } from "../hooks/useGridSettings";
import { getGridHeight, getGridPageSize } from "../hooks/useGridPagination";
import { showMessage } from "../utils/notify";

const useOptions = [
  { value: "Y", text: "사용" },
  { value: "N", text: "미사용" }
];

const toSaveRequest = (screen: ManagedScreen) => ({
  screenCode: screen.screenCode,
  screenName: screen.screenName,
  screenPath: screen.screenPath,
  sortOrder: Number(screen.sortOrder ?? 0),
  useYn: screen.useYn,
  description: screen.description ?? null
});

export default function ScreenManagementPage() {
  const gridRef = useRef<DataGridRef<ManagedScreen, number> | null>(null);
  const permission = useScreenPermission("/screens");
  const gridSettings = useGridSettings();
  const [screens, setScreens] = useState<ManagedScreen[]>([]);
  const gridPageSize = getGridPageSize(screens.length, gridSettings.gridPageSize);
  const gridHeight = getGridHeight(screens.length, gridPageSize);
  const [selectedScreen, setSelectedScreen] = useState<ManagedScreen | null>(null);

  const loadScreens = useCallback(async () => {
    try {
      const nextScreens = await fetchScreens();
      setScreens(nextScreens);
      setSelectedScreen(null);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "화면 목록을 불러오지 못했습니다.", "error");
    }
  }, []);

  const removeScreen = useCallback(async (screen: ManagedScreen) => {
    if (!permission.delete) {
      showMessage("삭제 권한이 없습니다.", "info");
      return;
    }
    const saved = await deleteScreen(screen.screenId);
    setScreens((items) => items.map((item) => (item.screenId === saved.screenId ? saved : item)));
    setSelectedScreen((current) => (current?.screenId === saved.screenId ? saved : current));
    showMessage("화면이 미사용 처리되었습니다.", "success");
  }, [permission.delete]);

  const addScreen = useCallback(() => {
    if (!permission.save) {
      showMessage("저장 권한이 없습니다.", "info");
      return;
    }
    const hasNewRow = screens.some((screen) => screen.screenId < 0);

    if (hasNewRow) {
      showMessage("작성 중인 신규 행을 먼저 저장하세요.", "info");
      return;
    }

    const nextScreen: ManagedScreen = {
      screenId: -Date.now(),
      screenCode: "",
      screenName: "",
      screenPath: "/",
      sortOrder: 0,
      useYn: "Y",
      description: "",
      createdAt: "",
      updatedAt: null
    };

    setScreens((items) => [nextScreen, ...items]);
    setSelectedScreen(nextScreen);
  }, [permission.save, screens]);

  const windowActions = useMemo(
    () => ({
      clear: () => {
        setScreens([]);
        setSelectedScreen(null);
      },
      search: loadScreens,
      new: addScreen,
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
        if (!selectedScreen) {
          showMessage("삭제할 화면을 선택하세요.", "info");
          return;
        }

        if (selectedScreen.screenId < 0) {
          setScreens((items) => items.filter((item) => item.screenId !== selectedScreen.screenId));
          setSelectedScreen(null);
          return;
        }

        await removeScreen(selectedScreen);
      },
      print: () => window.print()
    }),
    [addScreen, loadScreens, permission.delete, permission.save, removeScreen, selectedScreen]
  );

  useWindowActions(windowActions);

  useEffect(() => {
    loadScreens();
  }, [loadScreens]);

  return (
    <section className="page page--fill">
      <div className="page-header">
        <div>
          <h2>화면 관리</h2>
          <p className="page-description">메뉴에 표시할 화면 정보와 URL, 사용 여부를 관리합니다.</p>
        </div>
      </div>

      <section className="grid-panel grid-panel--with-search">
        <div className="grid-panel__title">화면 목록</div>
        <DataGrid
          ref={gridRef}
          dataSource={screens}
          keyExpr="screenId"
          width="100%"
          height={gridHeight}
          showBorders
          columnAutoWidth
          focusedRowEnabled
          repaintChangesOnly
          onFocusedRowChanged={(event) => {
            setSelectedScreen((event.row?.data as ManagedScreen | undefined) ?? null);
          }}
          onRowUpdating={(event) => {
            if (!permission.save) {
              showMessage("저장 권한이 없습니다.", "info");
              event.cancel = true;
              return;
            }
            const current = { ...event.oldData, ...event.newData } as ManagedScreen;
            const saveRequest = current.screenId < 0 ? createScreen(toSaveRequest(current)) : updateScreen(current.screenId, toSaveRequest(current));

          event.cancel = saveRequest
            .then((saved) => {
              setScreens((items) => items.map((item) => (item.screenId === current.screenId ? saved : item)));
              setSelectedScreen(saved);
              showMessage("화면 정보가 저장되었습니다.", "success");
              return false;
            })
            .catch((error) => {
              showMessage(error instanceof Error ? error.message : "화면 정보를 저장하지 못했습니다.", "error");
              return true;
            });
          }}
        >
        <SearchPanel visible placeholder="화면 검색" />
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
        <Column dataField="screenId" caption="ID" allowEditing={false} width={80} cssClass="grid-cell-readonly" />
        <Column dataField="screenCode" caption="화면 코드" width={160} />
        <Column dataField="screenName" caption="화면명" width={180} />
        <Column dataField="screenPath" caption="URL 경로" width={220} />
        <Column dataField="sortOrder" caption="정렬" dataType="number" width={100} />
        <Column dataField="useYn" caption="사용여부" width={120}>
          <Lookup dataSource={useOptions} valueExpr="value" displayExpr="text" />
        </Column>
        <Column dataField="description" caption="설명" minWidth={260} />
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
