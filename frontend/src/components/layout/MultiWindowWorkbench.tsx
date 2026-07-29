import Button from "devextreme-react/button";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import CustomerManagementPage from "../../pages/CustomerManagementPage";
import DashboardPage from "../../pages/DashboardPage";
import EstimateListPage from "../../pages/EstimateListPage";
import ItemManagementPage from "../../pages/ItemManagementPage";
import PermissionManagementPage from "../../pages/PermissionManagementPage";
import PlaceholderPage from "../../pages/PlaceholderPage";
import ScreenManagementPage from "../../pages/ScreenManagementPage";
import SettingsPage from "../../pages/SettingsPage";
import UserManagementPage from "../../pages/UserManagementPage";
import { usePermissions, type PermissionAction } from "../../stores/permissionStore";
import { showMessage } from "../../utils/notify";
import { WindowActionContext, WindowActions } from "./windowActions";

type MenuItem = {
  text: string;
  path: string;
};

type WorkWindow = MenuItem;

type MultiWindowWorkbenchProps = {
  activePath: string;
  menuItems: MenuItem[];
  reopenToken: number;
  requestedWindowPath: string | null;
  dashboardResetToken: number;
  onActivePathChange: (path: string) => void;
};

const renderWindow = (path: string): ReactNode => {
  if (path === "/dashboard") return <DashboardPage />;
  if (path === "/estimates") return <EstimateListPage />;
  if (path === "/users") return <UserManagementPage />;
  if (path === "/customers") return <CustomerManagementPage />;
  if (path === "/items") return <ItemManagementPage />;
  if (path === "/screens") return <ScreenManagementPage />;
  if (path === "/permissions") return <PermissionManagementPage />;
  if (path === "/settings") return <SettingsPage />;
  return <DashboardPage />;
};

const permissionActionByButton = (key: keyof WindowActions): PermissionAction => {
  if (key === "clear" || key === "search") return "read";
  if (key === "new" || key === "save") return "save";
  if (key === "delete") return "delete";
  return "print";
};

export default function MultiWindowWorkbench({
  activePath,
  menuItems,
  reopenToken,
  requestedWindowPath,
  dashboardResetToken,
  onActivePathChange
}: MultiWindowWorkbenchProps) {
  const firstWindow = menuItems.find((item) => item.path === activePath) ?? menuItems[0];
  const [windows, setWindows] = useState<WorkWindow[]>(firstWindow ? [firstWindow] : []);
  const [actionsByPath, setActionsByPath] = useState<Record<string, WindowActions>>({});
  const [allWindowsClosed, setAllWindowsClosed] = useState(false);
  const lastReopenTokenRef = useRef(reopenToken);
  const lastDashboardResetTokenRef = useRef(dashboardResetToken);
  const { hasPermission } = usePermissions();

  useEffect(() => {
    if (dashboardResetToken === lastDashboardResetTokenRef.current) return;

    lastDashboardResetTokenRef.current = dashboardResetToken;
    const dashboard = menuItems.find((item) => item.path === "/dashboard");
    if (!dashboard) return;

    setAllWindowsClosed(false);
    setWindows([dashboard]);
    onActivePathChange(dashboard.path);
  }, [dashboardResetToken, menuItems, onActivePathChange]);

  const activeWindow = windows.find((item) => item.path === activePath) ?? windows[0] ?? (allWindowsClosed ? undefined : firstWindow);

  useEffect(() => {
    if (allWindowsClosed) return;

    const nextWindow = menuItems.find((item) => item.path === activePath);
    if (!nextWindow) {
      setWindows((current) => current.filter((window) => menuItems.some((item) => item.path === window.path)));
      return;
    }

    setAllWindowsClosed(false);
    setWindows((current) => (current.some((window) => window.path === nextWindow.path) ? current : [...current, nextWindow]));
  }, [activePath, allWindowsClosed, menuItems]);

  useEffect(() => {
    if (reopenToken === lastReopenTokenRef.current || windows.length > 0) return;

    lastReopenTokenRef.current = reopenToken;
    const nextWindow = menuItems.find((item) => item.path === requestedWindowPath);
    if (!nextWindow) return;

    setAllWindowsClosed(false);
    setWindows([nextWindow]);
  }, [menuItems, reopenToken, requestedWindowPath, windows.length]);

  const closeWindow = useCallback(
    (path: string) => {
      setWindows((current) => {
        if (current.length === 1) {
          showMessage("마지막 창은 닫을 수 없습니다.", "info", 1800);
          return current;
        }

        const next = current.filter((window) => window.path !== path);
        if (path === activePath) {
          onActivePathChange(next[next.length - 1].path);
        }
        return next;
      });
    },
    [activePath, onActivePathChange]
  );

  const runAction = useCallback(
    async (key: keyof WindowActions) => {
      if (!activeWindow) {
        showMessage("접근 가능한 화면이 없습니다.", "info", 1800);
        return;
      }

      const permissionKey = permissionActionByButton(key);
      if (permissionKey && !hasPermission(activeWindow.path, permissionKey)) {
        showMessage("현재 화면에 대한 권한이 없습니다.", "info", 1800);
        return;
      }

      const action = actionsByPath[activeWindow.path]?.[key];

      if (!action) {
        showMessage("현재 창에서 지원하지 않는 기능입니다.", "info", 1800);
        return;
      }

      await action();
    },
    [actionsByPath, activeWindow, hasPermission]
  );

  const actionButtons = [
    { key: "clear", text: "초기화", icon: "clear" },
    { key: "search", text: "조회", icon: "search" },
    { key: "new", text: "신규", icon: "plus" },
    { key: "save", text: "저장", icon: "save" },
    { key: "delete", text: "삭제", icon: "trash" },
    { key: "print", text: "출력", icon: "print" }
  ] as const;

  return (
    <section className="workbench">
      {!activeWindow ? (
        <div className="workbench-empty">
          <strong>접근 가능한 화면이 없습니다.</strong>
          <span>관리자에게 화면 조회 권한을 요청하세요.</span>
        </div>
      ) : (
        <>
      <div className="workbench-tabs" role="tablist">
        {windows.map((window) => (
          <div
            key={window.path}
            className={`workbench-tab${window.path === activeWindow.path ? " workbench-tab--active" : ""}`}
            role="tab"
            aria-selected={window.path === activeWindow.path}
            tabIndex={0}
            onClick={() => onActivePathChange(window.path)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onActivePathChange(window.path);
              }
            }}
          >
            <span>{window.text}</span>
            <button
              className="workbench-tab__close"
              type="button"
              aria-label={`${window.text} 닫기`}
              disabled={windows.length === 1}
              onClick={(event) => {
                event.stopPropagation();
                closeWindow(window.path);
              }}
            >
              x
            </button>
          </div>
        ))}
      </div>

      {windows.map((window) => (
        <WindowActionContext.Provider
          key={window.path}
          value={{
            registerActions: (actions: WindowActions) => {
              setActionsByPath((current) => (current[window.path] === actions ? current : { ...current, [window.path]: actions }));
            }
          }}
        >
          <div className={`workbench-window${window.path === activeWindow.path ? "" : " workbench-window--hidden"}`}>
            {renderWindow(window.path)}
          </div>
        </WindowActionContext.Provider>
      ))}

      <div className="workbench-actions">
        {actionButtons.map((button) => (
          <Button
            key={button.key}
            text={button.text}
            icon={button.icon}
            stylingMode="text"
            hint={actionsByPath[activeWindow.path]?.[button.key] ? button.text : `${button.text} 기능 없음`}
            disabled={!actionsByPath[activeWindow.path]?.[button.key] || !hasPermission(activeWindow.path, permissionActionByButton(button.key))}
            onClick={() => runAction(button.key)}
          />
        ))}
        <Button
          text="닫기"
          icon="close"
          stylingMode="text"
          disabled={windows.length === 1}
          onClick={() => closeWindow(activeWindow.path)}
        />
      </div>
        </>
      )}
    </section>
  );
}
