import { apiFetch, apiRequest } from "@/lib/api/client";
import * as mock from "@/lib/api/mock";
import type {
  CreateLinkRequest,
  Link,
  LinkAnalytics,
  LinkList,
  LinkListParams,
  LinkSort,
  LinkSummary,
  RegisterUserResult,
  UpdateLinkRequest,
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

// GET /api/links 의 pageSize 최대값
const MAX_PAGE_SIZE = 100;

// 링크가 한 페이지(100개)를 넘어도 모두 받을 때까지 다음 페이지를 이어서 조회한다.
export async function listAllLinks(userId: number, sort: LinkSort = "createdAtDesc"): Promise<Link[]> {
  const items: Link[] = [];
  for (let page = 1; ; page++) {
    const result = await listLinks(userId, { page, pageSize: MAX_PAGE_SIZE, sort });
    items.push(...result.items);
    if (result.items.length === 0 || items.length >= result.total) return items;
  }
}

// 지금은 이름만 바꿀 수 있다. 남의 링크·없는 링크·삭제된 링크는 모두 404.
export function updateLink(userId: number, linkId: number, body: UpdateLinkRequest): Promise<Link> {
  if (USE_MOCK) return mock.updateLink(userId, linkId, body);
  return apiFetch<Link>(`/api/links/${linkId}`, { method: "PATCH", body, userId });
}

// 204 본문 없음. 남의 링크·없는 링크·이미 삭제된 링크는 모두 404.
export async function deleteLink(userId: number, linkId: number): Promise<void> {
  if (USE_MOCK) return mock.deleteLink(userId, linkId);
  await apiRequest<void>(`/api/links/${linkId}`, { method: "DELETE", userId });
}

export function getLinkAnalytics(userId: number, linkId: number, visitTimeGranularity: VisitTimeGranularity): Promise<LinkAnalytics> {
  if (USE_MOCK) return mock.getLinkAnalytics(userId, linkId, visitTimeGranularity);
  return apiFetch<LinkAnalytics>(`/api/links/${linkId}/analytics`, {
    userId,
    query: { visitTimeGranularity },
  });
}

// 요약은 서버가 Claude 를 부르는 동안 몇 초 걸릴 수 있다. 같은 링크는 서버가 30분 캐시한다.
export function createLinkSummary(userId: number, linkId: number): Promise<LinkSummary> {
  if (USE_MOCK) return mock.createLinkSummary(userId, linkId);
  return apiFetch<LinkSummary>(`/api/links/${linkId}/summary`, { method: "POST", userId });
}
