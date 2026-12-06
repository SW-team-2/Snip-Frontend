// api-docs (2026-09-23 회의 확정본) 과 1:1 로 맞춘 요청/응답 타입

export interface ApiEnvelope<T> {
  data: T;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    field?: string;
  };
}

// POST /api/users
export interface User {
  id: number;
  name: string;
  createdAt: string;
}

// 프론트 전용: 응답 코드 201(신규) / 200(기존 닉네임 재진입)을 isNew 로 옮겨 담는다.
export interface RegisterUserResult {
  user: User;
  isNew: boolean;
}

export type LinkStatus = "active" | "expired";

export interface Link {
  id: number;
  code: string;
  // 대시보드에서 링크를 구분하기 위한 이름. 없으면 null.
  name: string | null;
  shortUrl: string;
  originalUrl: string;
  createdAt: string;
  expiresAt: string | null;
  status: LinkStatus;
  totalClicks: number;
}

// POST /api/links
export interface CreateLinkRequest {
  originalUrl: string;
  name?: string;
  customCode?: string;
  expiresAt?: string | null;
}

// PATCH /api/links/{linkId} — 보낸 필드만 바꾼다. name 이 null · 빈 문자열이면 이름을, expiresAt 이 null 이면 만료를 지운다.
export interface UpdateLinkRequest {
  name?: string | null;
  expiresAt?: string | null;
}

// GET /api/links
export type LinkSort = "createdAtDesc" | "createdAtAsc" | "clicksDesc";

export interface LinkListParams {
  page?: number;
  pageSize?: number;
  sort?: LinkSort;
}

export interface LinkList {
  items: Link[];
  page: number;
  pageSize: number;
  total: number;
}

// GET /api/links/{linkId}/analytics
export type VisitTimeGranularity = "hour" | "day";

export interface MetricWithTrend {
  value: number;
  changeRate: number;
  trend: number[];
}

export interface ReferrerSeriesPoint {
  date: string;
  day: string;
  items: { name: string; value: number }[];
}

export interface ReferrerCategory {
  name: string;
  percentage: number;
}

export interface DistributionCategory {
  name: string;
  percentage: number;
}

export interface VisitTimePoint {
  label: string;
  value: number;
}

export interface LinkAnalytics {
  link: Link;
  generatedAt: string;
  summary: {
    totalClicks: MetricWithTrend;
    uniqueVisitors: MetricWithTrend;
    activeVisitors: { value: number; windowMinutes: number };
  };
  referrers: {
    range: { days: number; from: string; to: string };
    series: ReferrerSeriesPoint[];
    categories: ReferrerCategory[];
  };
  visitTimes: {
    granularity: VisitTimeGranularity;
    series: VisitTimePoint[];
  };
    // 백엔드에서 내려주기 전에는 없을 수 있어서 선택 필드로 둔다. 필드가 확정되면 필수로 바꾼다.
  devices?: { categories: DistributionCategory[] };
  browsers?: { categories: DistributionCategory[] };
}

// POST /api/links/{linkId}/summary
export interface LinkSummary {
  summary: string;
  generatedAt: string;
}
