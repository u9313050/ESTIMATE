import { deleteJson, getJson, postJson, putJson } from "./apiClient";

export type ManagedScreen = {
  screenId: number;
  screenCode: string;
  screenName: string;
  screenPath: string;
  sortOrder: number;
  useYn: "Y" | "N";
  description: string | null;
  createdAt: string;
  updatedAt: string | null;
};

export type SaveScreenRequest = {
  screenCode: string;
  screenName: string;
  screenPath: string;
  sortOrder: number;
  useYn: "Y" | "N";
  description: string | null;
};

export async function fetchScreens(): Promise<ManagedScreen[]> {
  const response = await getJson<ManagedScreen[]>("/screens");
  return response.data;
}

export async function createScreen(request: SaveScreenRequest): Promise<ManagedScreen> {
  const response = await postJson<ManagedScreen, SaveScreenRequest>("/screens", request);
  return response.data;
}

export async function updateScreen(screenId: number, request: SaveScreenRequest): Promise<ManagedScreen> {
  const response = await putJson<ManagedScreen, SaveScreenRequest>(`/screens/${screenId}`, request);
  return response.data;
}

export async function deleteScreen(screenId: number): Promise<ManagedScreen> {
  const response = await deleteJson<ManagedScreen>(`/screens/${screenId}`);
  return response.data;
}
