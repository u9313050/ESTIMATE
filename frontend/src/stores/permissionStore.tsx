import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchPermissionUsers, fetchScreenPermissions, type ScreenPermission } from "../services/permissionService";
import { useAuth } from "./authStore";

export type PermissionAction = "read" | "save" | "delete" | "print";

type PermissionContextValue = {
  isAdmin: boolean;
  isLoading: boolean;
  permissions: ScreenPermission[];
  hasPermission: (screenPath: string, action: PermissionAction) => boolean;
  getPermission: (screenPath: string) => {
    read: boolean;
    save: boolean;
    delete: boolean;
    print: boolean;
  };
  refreshPermissions: () => Promise<void>;
};

const PermissionContext = createContext<PermissionContextValue | null>(null);

const emptyPermission = {
  read: false,
  save: false,
  delete: false,
  print: false
};

const adminPermission = {
  read: true,
  save: true,
  delete: true,
  print: true
};

const normalizePath = (screenPath: string) => (screenPath.startsWith("/") ? screenPath : `/${screenPath}`);

export function PermissionProvider({ children }: PropsWithChildren) {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<ScreenPermission[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const isAdmin = user?.roleCode === "ADMIN";

  const refreshPermissions = useCallback(async () => {
    if (!user?.loginId || isAdmin) {
      setPermissions([]);
      return;
    }

    setIsLoading(true);
    try {
      const users = await fetchPermissionUsers();
      const currentUser = users.find((item) => item.loginId === user.loginId);
      if (!currentUser) {
        setPermissions([]);
        return;
      }

      const nextPermissions = await fetchScreenPermissions(currentUser.userId);
      setPermissions(nextPermissions);
    } catch {
      setPermissions([]);
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, user?.loginId]);

  useEffect(() => {
    refreshPermissions();
  }, [refreshPermissions]);

  const permissionByPath = useMemo(() => {
    const map = new Map<string, ScreenPermission>();
    permissions.forEach((permission) => {
      map.set(normalizePath(permission.screenPath), permission);
    });
    return map;
  }, [permissions]);

  const getPermission = useCallback(
    (screenPath: string) => {
      if (isAdmin) return adminPermission;

      const permission = permissionByPath.get(normalizePath(screenPath));
      if (!permission) return emptyPermission;

      return {
        read: permission.readYn === "Y",
        save: permission.saveYn === "Y",
        delete: permission.deleteYn === "Y",
        print: permission.printYn === "Y"
      };
    },
    [isAdmin, permissionByPath]
  );

  const hasPermission = useCallback(
    (screenPath: string, action: PermissionAction) => getPermission(screenPath)[action],
    [getPermission]
  );

  const value = useMemo<PermissionContextValue>(
    () => ({
      isAdmin,
      isLoading,
      permissions,
      hasPermission,
      getPermission,
      refreshPermissions
    }),
    [getPermission, hasPermission, isAdmin, isLoading, permissions, refreshPermissions]
  );

  return <PermissionContext.Provider value={value}>{children}</PermissionContext.Provider>;
}

export function usePermissions() {
  const context = useContext(PermissionContext);
  if (!context) {
    throw new Error("usePermissions must be used within PermissionProvider.");
  }
  return context;
}

export function useScreenPermission(screenPath: string) {
  const { getPermission } = usePermissions();
  return getPermission(screenPath);
}
