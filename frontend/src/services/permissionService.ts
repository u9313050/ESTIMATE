import { getJson, putJson } from "./apiClient";

export type PermissionUser = {
  userId: number;
  loginId: string;
  userName: string;
  roleCode: string;
  useYn: "Y" | "N";
};

export type ScreenPermission = {
  permissionId: number | null;
  userId: number;
  screenId: number;
  screenCode: string;
  screenName: string;
  screenPath: string;
  sortOrder: number;
  readYn: "Y" | "N";
  saveYn: "Y" | "N";
  deleteYn: "Y" | "N";
  printYn: "Y" | "N";
};

export type SavePermissionRequest = {
  permissions: Array<{
    screenId: number;
    readYn: "Y" | "N";
    saveYn: "Y" | "N";
    deleteYn: "Y" | "N";
    printYn: "Y" | "N";
  }>;
};

export async function fetchPermissionUsers(): Promise<PermissionUser[]> {
  const response = await getJson<PermissionUser[]>("/permissions/users");
  return response.data;
}

export async function fetchScreenPermissions(userId: number): Promise<ScreenPermission[]> {
  const response = await getJson<ScreenPermission[]>(`/permissions/users/${userId}`);
  return response.data;
}

export async function saveScreenPermissions(userId: number, request: SavePermissionRequest): Promise<ScreenPermission[]> {
  const response = await putJson<ScreenPermission[], SavePermissionRequest>(`/permissions/users/${userId}`, request);
  return response.data;
}
