import type {
  GetLinkAnalyticsParams,
  GetLinksParams,
  LinkAnalytics,
  LinkList,
} from "@/types/api";
import { apiGet } from "./client";

interface Auth {
  userId: number;
  signal?: AbortSignal;
}

/** 요청한 사용자가 소유한 링크 목록 (삭제된 링크 제외) */
export function getLinks(params: GetLinksParams, auth: Auth) {
  return apiGet<LinkList>("/api/links", {
    ...auth,
    query: { page: params.page, pageSize: params.pageSize, sort: params.sort },
  });
}

/** 대시보드 화면에 필요한 분석 데이터 일괄 조회. 내 소유가 아니면 404 */
export function getLinkAnalytics(
  linkId: number,
  params: GetLinkAnalyticsParams,
  auth: Auth,
) {
  return apiGet<LinkAnalytics>(`/api/links/${linkId}/analytics`, {
    ...auth,
    query: { visitTimeGranularity: params.visitTimeGranularity },
  });
}
