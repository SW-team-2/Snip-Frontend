import { apiFetch, apiRequest } from "@/lib/api/client";
import * as mock from "@/lib/api/mock";
import type {
  CreateLinkRequest,
  Link,
  LinkAnalytics,
  LinkList,
  LinkListParams,
  RegisterUserResult,
  User,
  VisitTimeGranularity,
} from "@/types/api";

export { ApiError, getErrorMessage, isApiError } from "@/lib/api/client";

const USE_MOCK = process.env.NEXT_PUBLIC_API_MOCK === "true";

// 닉네임 등록(201) / 기존 닉네임 재진입(200) — 본문은 같은 User 라서 응답 코드로 신규 여부를 구분한다.
export async function registerUser(name: string): Promise<RegisterUserResult> {
  if (USE_MOCK) return mock.registerUser(name);
  const { data, status } = await apiRequest<User>("/api/users", { method: "POST", body: { name } });
  return { user: data, isNew: status === 201 };
}

export function createLink(userId: number, body: CreateLinkRequest): Promise<Link> {
  if (USE_MOCK) return mock.createLink(userId, body);
  return apiFetch<Link>("/api/links", { method: "POST", body, userId });
}

export function listLinks(userId: number, params: LinkListParams = {}): Promise<LinkList> {
  if (USE_MOCK) return mock.listLinks(userId, params);
  return apiFetch<LinkList>("/api/links", {
    userId,
    query: { page: params.page, pageSize: params.pageSize, sort: params.sort },
  });
}

export function getLinkAnalytics(userId: number, linkId: number, visitTimeGranularity: VisitTimeGranularity): Promise<LinkAnalytics> {
  if (USE_MOCK) return mock.getLinkAnalytics(userId, linkId, visitTimeGranularity);
  return apiFetch<LinkAnalytics>(`/api/links/${linkId}/analytics`, {
    userId,
    query: { visitTimeGranularity },
  });
}
