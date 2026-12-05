import { clearStoredUser } from "@/lib/user/useUser";
import type { ApiEnvelope, ApiErrorBody } from "@/types/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public field?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

const DEFAULT_MESSAGES: Record<string, string> = {
  NETWORK_ERROR: "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.",
  USER_REQUIRED: "닉네임을 다시 입력해 주세요.",
  INVALID_URL: "http 또는 https 로 시작하는 URL 을 입력해 주세요.",
  INVALID_CODE_FORMAT: "코드는 영문, 숫자, _, - 를 사용해 4~10자로 입력해 주세요.",
  CODE_ALREADY_EXISTS: "이미 사용 중인 코드예요.",
  LINK_NOT_FOUND: "링크를 찾을 수 없어요.",
  VALIDATION_ERROR: "입력값을 확인해 주세요.",
};

const STATUS_CODES: Record<number, string> = {
  400: "INVALID_URL",
  401: "USER_REQUIRED",
  404: "LINK_NOT_FOUND",
  409: "CODE_ALREADY_EXISTS",
  422: "VALIDATION_ERROR",
};

export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    return error.message || DEFAULT_MESSAGES[error.code] || "요청을 처리하지 못했어요.";
  }
  return "알 수 없는 오류가 발생했어요.";
}

interface ApiFetchOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  userId?: number;
}

// 응답 코드로 결과를 구분해야 하는 요청(POST /api/users 의 200/201 등)은 status 까지 함께 받는다.
export async function apiRequest<T>(
  path: string,
  { method = "GET", body, query, userId }: ApiFetchOptions = {},
): Promise<{ data: T; status: number }> {
  const url = new URL(path, API_BASE_URL);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (userId !== undefined) headers["X-User-Id"] = String(userId);

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", DEFAULT_MESSAGES.NETWORK_ERROR);
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    // 에러 본문은 { error: { code, message, field? } } 로 가정하고, 형식이 다르면 status 로 대체한다.
    const errorBody = (payload as Partial<ApiErrorBody> | null)?.error;
    const code = errorBody?.code ?? STATUS_CODES[response.status] ?? "UNKNOWN_ERROR";
    const message = errorBody?.message ?? DEFAULT_MESSAGES[code] ?? "";

    // 알 수 없는 사용자 → 저장된 닉네임을 지워 입력 화면으로 되돌린다.
    if (response.status === 401) clearStoredUser();

    throw new ApiError(response.status, code, message, errorBody?.field);
  }

  // 204(DELETE 성공)처럼 본문이 없으면 payload 가 null 이다.
  return { data: (payload as ApiEnvelope<T> | null)?.data as T, status: response.status };
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { data } = await apiRequest<T>(path, options);
  return data;
}

// mock 응답에서도 실제 API 와 같은 에러를 던지기 위해 사용한다.
export function createApiError(status: number, code: string, field?: string): ApiError {
  if (status === 401) clearStoredUser();
  return new ApiError(status, code, DEFAULT_MESSAGES[code] ?? "", field);
}
