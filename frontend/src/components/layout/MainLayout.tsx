import { useLocation, useNavigate } from "react-router-dom";
import Button from "devextreme-react/button";
import Drawer from "devextreme-react/drawer";
import List from "devextreme-react/list";
import Toolbar, { Item } from "devextreme-react/toolbar";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../stores/authStore";
import { PermissionProvider, usePermissions } from "../../stores/permissionStore";
import MultiWindowWorkbench from "./MultiWindowWorkbench";

const menuItems = [
  { text: "대시보드", path: "/dashboard" },
  { text: "견적 관리", path: "/estimates" },
  { text: "고객 관리", path: "/customers" },
  { text: "품목 관리", path: "/items" },
  { text: "사용자 관리", path: "/users" },
  { text: "화면 관리", path: "/screens" },
  { text: "권한 관리", path: "/permissions" },
  { text: "설정", path: "/settings" }
];

function MainLayoutContent() {
  const [opened, setOpened] = useState(true);
  const [windowOpenToken, setWindowOpenToken] = useState(0);
  const [dashboardResetToken, setDashboardResetToken] = useState(0);
  const [requestedWindowPath, setRequestedWindowPath] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { hasPermission, isAdmin, isLoading } = usePermissions();
  const permittedMenuItems = useMemo(
    () => (isAdmin || isLoading ? menuItems : menuItems.filter((item) => hasPermission(item.path, "read"))),
    [hasPermission, isAdmin, isLoading]
  );
  const fallbackPath = permittedMenuItems[0]?.path ?? "/dashboard";
  const activePath = permittedMenuItems.some((item) => item.path === location.pathname) ? location.pathname : fallbackPath;

  const openDashboardOnly = () => {
    setRequestedWindowPath("/dashboard");
    setDashboardResetToken((value) => value + 1);
    navigate("/dashboard");
  };

  useEffect(() => {
    if (!isLoading && location.pathname !== activePath) {
      navigate(activePath, { replace: true });
    }
  }, [activePath, isLoading, location.pathname, navigate]);

  const drawerContent = useMemo(
    () => (
      <aside className="app-sidebar">
        <button
          type="button"
          className="app-sidebar__brand"
          aria-label="Open dashboard"
          title="Open dashboard"
          onClick={openDashboardOnly}
        >
          <img src="/assets/mpls-logo.png" alt="Estimate management system" />
        </button>
        <List
          dataSource={permittedMenuItems}
          keyExpr="path"
          displayExpr="text"
          selectionMode="single"
          onItemClick={(event) => {
            if (event.itemData?.path) {
              setRequestedWindowPath(event.itemData.path);
              setWindowOpenToken((value) => value + 1);
              navigate(event.itemData.path);
            }
          }}
        />
      </aside>
    ),
    [navigate, openDashboardOnly, permittedMenuItems]
  );

  return (
    <div className="app-shell">
      <Toolbar className="app-toolbar">
        <Item location="before">
          <Button icon="menu" stylingMode="text" onClick={() => setOpened((value) => !value)} />
        </Item>
        <Item location="before" text="견적서 관리 시스템" />
        <Item location="after" text={user?.userName ?? ""} />
        <Item location="after">
          <Button
            text="로그아웃"
            stylingMode="text"
            onClick={() => {
              signOut();
              navigate("/login");
            }}
          />
        </Item>
      </Toolbar>

      <Drawer
        opened={opened}
        openedStateMode="shrink"
        position="left"
        revealMode="slide"
        component={() => drawerContent}
      >
        <main className="app-content">
          <MultiWindowWorkbench
            key={user?.token ?? user?.loginId ?? "anonymous"}
            activePath={activePath}
            menuItems={permittedMenuItems}
            reopenToken={windowOpenToken}
            requestedWindowPath={requestedWindowPath}
            dashboardResetToken={dashboardResetToken}
            onActivePathChange={(path) => navigate(path)}
          />
        </main>
      </Drawer>
    </div>
  );
}

export default function MainLayout() {
  return (
    <PermissionProvider>
      <MainLayoutContent />
    </PermissionProvider>
  );
}
