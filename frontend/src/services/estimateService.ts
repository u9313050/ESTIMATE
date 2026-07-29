import { deleteJson, getApiBaseUrl, getAuthorizationHeaders, getJson, postJson, putJson, type ApiResponse } from "./apiClient";

export type ManagedEstimate = {
  estimateId: number;
  estimateNo: string;
  estimateName: string | null;
  customerId: number | null;
  customerName: string;
  managerName: string | null;
  estimateDate: string;
  status: "DRAFT" | "READY" | "SENT" | "APPROVED" | "REJECTED" | "CANCELLED";
  constructionIncludedYn: "Y" | "N";
  constructionDiscountAmount?: number;
  constructionTotal?: number;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  memo: string | null;
  createdAt: string;
  updatedAt: string | null;
  versionNo: number;
};

export type SaveEstimateRequest = {
  versionNo?: number | null;
  customerId: number | null;
  estimateName: string | null;
  customerName: string;
  managerName: string | null;
  estimateDate: string;
  status: ManagedEstimate["status"];
  constructionIncludedYn: "Y" | "N";
  constructionDiscountAmount: number;
  subtotal: number;
  tax: number;
  discount: number;
  memo: string | null;
  items: SaveEstimateItemRequest[];
};

export type SaveEstimateItemRequest = {
  itemCode?: string | null;
  itemName: string;
  spec: string | null;
  unit: string | null;
  quantity: number;
  constructionPrice: number;
  unitPrice: number;
  discountRate: number;
  discountAmount: number;
  remark: string | null;
  sortOrder: number | null;
};

export type ManagedEstimateDetail = {
  estimate: ManagedEstimate;
  items: SaveEstimateItemRequest[];
};

export type EstimateFile = {
  fileId: number;
  estimateId: number;
  originalFileName: string;
  storedFileName: string;
  filePath: string;
  contentType: string | null;
  fileSize: number;
  createdAt: string;
};

export async function fetchEstimates(): Promise<ManagedEstimate[]> {
  const response = await getJson<ManagedEstimate[]>("/estimates");
  return response.data;
}

export async function fetchEstimate(estimateId: number): Promise<ManagedEstimateDetail> {
  const response = await getJson<ManagedEstimateDetail>(`/estimates/${estimateId}`);
  return response.data;
}

export async function fetchEstimateForPrint(estimateId: number): Promise<ManagedEstimateDetail> {
  const response = await getJson<ManagedEstimateDetail>(`/estimates/${estimateId}/print`);
  return response.data;
}

export async function createEstimate(request: SaveEstimateRequest): Promise<ManagedEstimate> {
  const response = await postJson<ManagedEstimate, SaveEstimateRequest>("/estimates", request);
  return response.data;
}

export async function updateEstimate(estimateId: number, request: SaveEstimateRequest): Promise<ManagedEstimate> {
  const response = await putJson<ManagedEstimate, SaveEstimateRequest>(`/estimates/${estimateId}`, request);
  return response.data;
}

export async function deleteEstimate(estimateId: number): Promise<ManagedEstimate> {
  const response = await deleteJson<ManagedEstimate>(`/estimates/${estimateId}`);
  return response.data;
}

export async function fetchEstimateFiles(estimateId: number): Promise<EstimateFile[]> {
  const response = await getJson<EstimateFile[]>(`/estimates/${estimateId}/files`);
  return response.data;
}

export async function uploadEstimateFile(estimateId: number, file: File): Promise<EstimateFile> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${getApiBaseUrl()}/estimates/${estimateId}/files`, {
    method: "POST",
    headers: {
      ...getAuthorizationHeaders()
    },
    body: formData
  });
  const result = (await response.json()) as ApiResponse<EstimateFile>;
  if (!response.ok || !result.success) {
    throw new Error(result.message || "첨부파일을 저장할 수 없습니다.");
  }
  return result.data;
}

export async function deleteEstimateFile(estimateId: number, fileId: number): Promise<EstimateFile> {
  const response = await deleteJson<EstimateFile>(`/estimates/${estimateId}/files/${fileId}`);
  return response.data;
}

export async function downloadEstimateFile(file: EstimateFile): Promise<void> {
  const response = await fetch(`${getApiBaseUrl()}/estimates/${file.estimateId}/files/${file.fileId}/download`, {
    headers: {
      ...getAuthorizationHeaders()
    }
  });

  if (!response.ok) {
    let message = "첨부파일을 다운로드하지 못했습니다.";
    try {
      const result = (await response.json()) as ApiResponse<null>;
      message = result.message || message;
    } catch {
      // Keep the default message when the server returns a non-JSON response.
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = file.originalFileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
