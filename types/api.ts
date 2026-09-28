export interface ApiResponse<T> {
  data: T;
}

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode;
    message: string;
  };
}

export type ApiErrorCode =
  | "USER_REQUIRED"
  | "LINK_NOT_FOUND"
  | "VALIDATION_ERROR"
  | (string & {});

// GET /api/links

export type LinkStatus = "active" | "expired";

export type LinkSort = "createdAtDesc" | "createdAtAsc" | "clicksDesc";

export interface Link {
  /** DB PK. `/api/links/{linkId}/analytics` 경로에 사용 */
  id: number;
  /** 단축 코드. 리다이렉트 `GET /{code}` 에만 사용 */
  code: string;
  shortUrl: string;
  originalUrl: string;
  createdAt: string;
  expiresAt: string | null;
  status: LinkStatus;
  totalClicks: number;
}

export interface GetLinksParams {
  page?: number;
  /** 최대 100 */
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

export interface GetLinkAnalyticsParams {
  visitTimeGranularity?: VisitTimeGranularity;
}

export interface MetricWithTrend {
  /** 이번 주(월요일 00:00 KST 시작) 집계 */
  value: number;
  /** 지난 주 대비 증감률(%) */
  changeRate: number;
  /** 최근 7일 일별 값. 항상 7개 */
  trend: number[];
}

export interface ActiveVisitors {
  value: number;
  windowMinutes: number;
}

export interface ReferrerValue {
  name: string;
  value: number;
}

export interface ReferrerSeriesPoint {
  date: string;
  day: string;
  items: ReferrerValue[];
}

export interface ReferrerCategory {
  name: string;
  percentage: number;
}

export interface Referrers {
  range: { days: number; from: string; to: string };
  series: ReferrerSeriesPoint[];
  categories: ReferrerCategory[];
}

export interface VisitTimePoint {
  /** `day` → `월`~`일`, `hour` → `00`~`23` */
  label: string;
  value: number;
}

export interface VisitTimes {
  granularity: VisitTimeGranularity;
  series: VisitTimePoint[];
}

export interface LinkAnalytics {
  link: Link;
  generatedAt: string;
  summary: {
    totalClicks: MetricWithTrend;
    uniqueVisitors: MetricWithTrend;
    activeVisitors: ActiveVisitors;
  };
  referrers: Referrers;
  visitTimes: VisitTimes;
}
