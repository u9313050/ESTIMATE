const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";
const REQUEST_TIMEOUT_MS = 30000;

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  errorCode?: string;
  data: T;
};

function getAuthorizationHeader(): Record<string, string> {
  const storedUser = window.localStorage.getItem("estimate-manager-user");
  if (!storedUser) return {};

  try {
    const user = JSON.parse(storedUser) as { token?: string };
    return user.token ? { Authorization: `Bearer ${user.token}` } : {};
  } catch {
    return {};
  }
}

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}

export function getAuthorizationHeaders(): Record<string, string> {
  return getAuthorizationHeader();
}

async function requestJson<TResponse, TBody>(method: string, path: string, body?: TBody): Promise<ApiResponse<TResponse>> {
  let response: Response;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...getAuthorizationHeader()
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("서버 응답 시간이 초과되었습니다. 잠시 후 다시 시도하세요.");
    }
    throw new Error("백엔드 서버에 연결할 수 없습니다. 서버 실행 상태와 접속 주소를 확인하세요.");
  } finally {
    window.clearTimeout(timeoutId);
  }

  const responseText = await response.text();
  let result: ApiResponse<TResponse>;

  try {
    result = JSON.parse(responseText) as ApiResponse<TResponse>;
  } catch {
    throw new Error(`서버 응답을 읽을 수 없습니다. 응답 상태: ${response.status}`);
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || "요청을 처리할 수 없습니다.");
  }

  return result;
}

export async function getJson<TResponse>(path: string): Promise<ApiResponse<TResponse>> {
  return requestJson<TResponse, undefined>("GET", path);
}

export async function postJson<TResponse, TBody>(path: string, body: TBody): Promise<ApiResponse<TResponse>> {
  return requestJson<TResponse, TBody>("POST", path, body);
}

export async function putJson<TResponse, TBody>(path: string, body: TBody): Promise<ApiResponse<TResponse>> {
  return requestJson<TResponse, TBody>("PUT", path, body);
}

export async function deleteJson<TResponse>(path: string): Promise<ApiResponse<TResponse>> {
  return requestJson<TResponse, undefined>("DELETE", path);
}
