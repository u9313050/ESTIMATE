import { deleteJson, getJson, postJson, putJson } from "./apiClient";

export type ManagedItem = {
  itemId: number;
  itemCode: string | null;
  itemName: string;
  spec: string | null;
  unit: string | null;
  constructionPrice: number;
  unitPrice: number;
  sortOrder: number;
  useYn: "Y" | "N";
  description: string | null;
  createdAt: string;
  updatedAt: string | null;
};

export type SaveItemRequest = {
  itemCode: string | null;
  itemName: string;
  spec: string | null;
  unit: string | null;
  constructionPrice: number;
  unitPrice: number;
  sortOrder: number;
  useYn: "Y" | "N";
  description: string | null;
};

export async function fetchItems(): Promise<ManagedItem[]> {
  const response = await getJson<ManagedItem[]>("/items");
  return response.data;
}

export async function createItem(request: SaveItemRequest): Promise<ManagedItem> {
  const response = await postJson<ManagedItem, SaveItemRequest>("/items", request);
  return response.data;
}

export async function updateItem(itemId: number, request: SaveItemRequest): Promise<ManagedItem> {
  const response = await putJson<ManagedItem, SaveItemRequest>(`/items/${itemId}`, request);
  return response.data;
}

export async function deleteItem(itemId: number): Promise<ManagedItem> {
  const response = await deleteJson<ManagedItem>(`/items/${itemId}`);
  return response.data;
}
