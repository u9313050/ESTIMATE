import { deleteJson, getJson, postJson, putJson } from "./apiClient";

export type ManagedCustomer = {
  customerId: number;
  customerName: string;
  businessNo: string | null;
  representative: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  useYn: "Y" | "N";
  memo: string | null;
  createdAt: string;
  updatedAt: string | null;
};

export type SaveCustomerRequest = {
  customerName: string;
  businessNo: string | null;
  representative: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  useYn: "Y" | "N";
  memo: string | null;
};

export async function fetchCustomers(): Promise<ManagedCustomer[]> {
  const response = await getJson<ManagedCustomer[]>("/customers");
  return response.data;
}

export async function createCustomer(request: SaveCustomerRequest): Promise<ManagedCustomer> {
  const response = await postJson<ManagedCustomer, SaveCustomerRequest>("/customers", request);
  return response.data;
}

export async function updateCustomer(customerId: number, request: SaveCustomerRequest): Promise<ManagedCustomer> {
  const response = await putJson<ManagedCustomer, SaveCustomerRequest>(`/customers/${customerId}`, request);
  return response.data;
}

export async function deleteCustomer(customerId: number): Promise<ManagedCustomer> {
  const response = await deleteJson<ManagedCustomer>(`/customers/${customerId}`);
  return response.data;
}
