import { deleteJson, getJson, putJson } from "./apiClient";

export type ManagedUser = {
  userId: number;
  loginId: string;
  userName: string;
  email: string | null;
  roleCode: "ADMIN" | "USER" | string;
  useYn: "Y" | "N";
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string | null;
};

export type UpdateUserRequest = {
  userName: string;
  email: string | null;
  roleCode: string;
  useYn: "Y" | "N";
};

export async function fetchUsers(): Promise<ManagedUser[]> {
  const response = await getJson<ManagedUser[]>("/users");
  return response.data;
}

export async function updateUser(userId: number, request: UpdateUserRequest): Promise<ManagedUser> {
  const response = await putJson<ManagedUser, UpdateUserRequest>(`/users/${userId}`, request);
  return response.data;
}

export async function deleteUser(userId: number): Promise<ManagedUser> {
  const response = await deleteJson<ManagedUser>(`/users/${userId}`);
  return response.data;
}

export async function resetUserPassword(userId: number): Promise<void> {
  await putJson<void, undefined>(`/users/${userId}/password`, undefined);
}
