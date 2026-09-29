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
  customCode?: string;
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
}
