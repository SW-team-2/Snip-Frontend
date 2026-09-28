import type { ApiErrorBody, ApiErrorCode, ApiResponse } from "@/types/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type QueryValue = string | number | undefined;

interface RequestOptions {
  userId: number;
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

export async function apiGet<T>(
  path: string,
  { userId, query, signal }: RequestOptions,
): Promise<T> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) params.set(key, String(value));
  }
  const qs = params.toString();

  const res = await fetch(`${API_BASE_URL}${path}${qs ? `?${qs}` : ""}`, {
    headers: { "X-User-Id": String(userId) },
    signal,
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(
      res.status,
      body?.error?.code ?? "UNKNOWN",
      body?.error?.message ?? res.statusText,
    );
  }

  const body = (await res.json()) as ApiResponse<T>;
  return body.data;
}
