// NEXT_PUBLIC_API_MOCK=true 일 때 사용하는 in-memory mock.
// 응답 형태는 api-docs 스펙과 동일하게 맞추고, 백엔드가 준비되면 환경변수만 끄면 된다.

import { createApiError } from "@/lib/api/client";
import type {
  CreateLinkRequest,
  DistributionCategory,
  Link,
  LinkAnalytics,
  LinkList,
  LinkListParams,
  LinkSummary,
  RegisterUserResult,
  UpdateLinkRequest,
  User,
  VisitTimeGranularity,
} from "@/types/api";

const SHORT_BASE_URL = "https://snip.example.com";
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const REFERRER_NAMES = ["Instagram", "Google", "Naver", "Direct", "Others"];
const DEVICE_NAMES = ["Mobile", "Desktop", "Tablet", "Others"];
const BROWSER_NAMES = ["Chrome", "Safari", "Edge", "Firefox", "Others"];
// 백엔드 app/schemas/link.py 의 CODE_PATTERN · RESERVED_CODES 와 같은 규칙
const CODE_PATTERN = /^[A-Za-z0-9_-]{4,10}$/;
const RESERVED_CODES = new Set(["docs", "redoc", "healthz", "metrics"]);
const LINK_NAME_MAX = 50;

const users = new Map<string, User>();
const linksByUser = new Map<number, Link[]>();
let nextUserId = 1;
let nextLinkId = 1001;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), 300));
}

// linkId 를 seed 로 매번 같은 값을 만든다.
function seededRandom(seed: number) {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) | 0; // NOSONAR: mulberry32 PRNG, | 0 은 32비트 wrap-around 가 의도된 동작 (Math.trunc 로 바꾸면 값이 달라짐)
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// 이름별 비율(합계 100)을 큰 순서로 만든다. 반올림 오차는 가장 큰 항목에서 보정한다.
function makeDistribution(names: string[], random: () => number): DistributionCategory[] {
  const weights = names.map(() => 0.2 + random());
  const total = weights.reduce((acc, weight) => acc + weight, 0);
  const items = names.map((name, index) => ({ name, percentage: Math.round((weights[index] / total) * 1000) / 10 }));

  const gap = Math.round((100 - items.reduce((acc, item) => acc + item.percentage, 0)) * 10) / 10;
  const largest = items.reduce((max, item) => (item.percentage > max.percentage ? item : max), items[0]);
  largest.percentage = Math.round((largest.percentage + gap) * 10) / 10;

  return items.sort((a, b) => b.percentage - a.percentage);
}

function randomCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join(""); // NOSONAR: 목업 단축 코드, 실제 코드는 백엔드가 CSPRNG 로 생성
}

function makeLink(id: number, originalUrl: string, createdAt: string, totalClicks: number, code = randomCode(), name: string | null = null): Link {
  return {
    id,
    code,
    name,
    shortUrl: `${SHORT_BASE_URL}/${code}`,
    originalUrl,
    createdAt,
    expiresAt: null,
    status: "active",
    totalClicks,
  };
}

// 새로고침으로 mock 메모리가 비어도 저장된 X-User-Id 로 계속 쓸 수 있게 샘플 링크를 채운다.
function getUserLinks(userId: number): Link[] {
  let links = linksByUser.get(userId);
  if (!links) {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    links = [
      makeLink(userId * 100 + 1, "https://www.sogang.ac.kr/ko/news", new Date(now - 1 * day).toISOString(), 1284),
      makeLink(userId * 100 + 2, "https://github.com/SW-team-2/Snip-Frontend", new Date(now - 3 * day).toISOString(), 562),
      makeLink(userId * 100 + 3, "https://www.naver.com", new Date(now - 6 * day).toISOString(), 97),
    ];
    linksByUser.set(userId, links);
  }
  return links;
}

// 백엔드 link_status 처럼 응답할 때마다 expiresAt 으로 다시 판단한다.
function withStatus(link: Link): Link {
  const expired = link.expiresAt !== null && Date.parse(link.expiresAt) <= Date.now();
  return { ...link, status: expired ? "expired" : "active" };
}

function requireUser(userId: number) {
  if (!Number.isInteger(userId) || userId <= 0) throw createApiError(401, "USER_REQUIRED");
}

export async function registerUser(name: string): Promise<RegisterUserResult> {
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 30) throw createApiError(422, "VALIDATION_ERROR", "name");

  const existing = users.get(trimmed);
  if (existing) return delay({ user: existing, isNew: false });

  const user: User = { id: nextUserId++, name: trimmed, createdAt: new Date().toISOString() };
  users.set(trimmed, user);
  return delay({ user, isNew: true });
}

// 백엔드처럼 앞뒤 공백을 지우고, 빈 문자열은 null 로 저장한다. 50자 초과 · 제어 문자는 422.
function normalizeLinkName(name: string | null | undefined): string | null {
  const trimmed = name?.trim() ?? "";
  // 제어 문자는 백엔드 has_control_char 와 같은 규칙
  if (trimmed.length > LINK_NAME_MAX || /[\u0000-\u001f\u007f]/.test(trimmed)) throw createApiError(422, "VALIDATION_ERROR", "name");
  return trimmed || null;
}

// 백엔드 validate_expires_at 처럼 현재 이후만 받는다. null · 생략은 만료 없음.
function normalizeExpiresAt(expiresAt: string | null | undefined): string | null {
  if (expiresAt == null) return null;
  const time = Date.parse(expiresAt);
  if (!(time > Date.now())) throw createApiError(422, "VALIDATION_ERROR", "expiresAt");
  return new Date(time).toISOString();
}

export async function createLink(userId: number, body: CreateLinkRequest): Promise<Link> {
  requireUser(userId);
  if (!/^https?:\/\//i.test(body.originalUrl)) throw createApiError(400, "INVALID_URL");
  const name = normalizeLinkName(body.name);

  const { customCode } = body;
  if (customCode !== undefined) {
    if (!CODE_PATTERN.test(customCode)) throw createApiError(400, "INVALID_CODE_FORMAT", "customCode");
    // 예약어와 중복 코드는 백엔드처럼 둘 다 409. 코드는 전체 사용자에서 하나뿐이다.
    const taken = [...linksByUser.values()].some((links) => links.some((link) => link.code === customCode));
    if (RESERVED_CODES.has(customCode.toLowerCase()) || taken) throw createApiError(409, "CODE_ALREADY_EXISTS", "customCode");
  }

  const expiresAt = normalizeExpiresAt(body.expiresAt);

  const link = makeLink(nextLinkId++, body.originalUrl, new Date().toISOString(), 0, customCode, name);
  link.expiresAt = expiresAt;
  getUserLinks(userId).unshift(link);
  return delay(withStatus(link));
}

export async function listLinks(userId: number, { page = 1, pageSize = 20, sort = "createdAtDesc" }: LinkListParams = {}): Promise<LinkList> {
  requireUser(userId);
  const sorted = [...getUserLinks(userId)].sort((a, b) => {
    if (sort === "clicksDesc") return b.totalClicks - a.totalClicks;
    const diff = Date.parse(a.createdAt) - Date.parse(b.createdAt);
    return sort === "createdAtAsc" ? diff : -diff;
  });
  const start = (page - 1) * pageSize;
  return delay({ items: sorted.slice(start, start + pageSize).map(withStatus), page, pageSize, total: sorted.length });
}

export async function updateLink(userId: number, linkId: number, body: UpdateLinkRequest): Promise<Link> {
  requireUser(userId);
  const link = getUserLinks(userId).find((item) => item.id === linkId);
  if (!link) throw createApiError(404, "LINK_NOT_FOUND");
  // 백엔드처럼 보낸 필드만 바꾸고, 둘 다 없으면 422. 검증이 모두 끝난 뒤 저장한다.
  const hasName = "name" in body;
  const hasExpiry = "expiresAt" in body;
  if (!hasName && !hasExpiry) throw createApiError(422, "VALIDATION_ERROR");
  const name = hasName ? normalizeLinkName(body.name) : link.name;
  const expiresAt = hasExpiry ? normalizeExpiresAt(body.expiresAt) : link.expiresAt;
  link.name = name;
  link.expiresAt = expiresAt;
  return delay(withStatus(link));
}

export async function deleteLink(userId: number, linkId: number): Promise<void> {
  requireUser(userId);
  const links = getUserLinks(userId);
  const index = links.findIndex((item) => item.id === linkId);
  if (index === -1) throw createApiError(404, "LINK_NOT_FOUND");
  links.splice(index, 1);
  return delay(undefined);
}

export async function getLinkAnalytics(userId: number, linkId: number, granularity: VisitTimeGranularity): Promise<LinkAnalytics> {
  requireUser(userId);
  const link = getUserLinks(userId).find((item) => item.id === linkId);
  if (!link) throw createApiError(404, "LINK_NOT_FOUND");

  const random = seededRandom(linkId);
  const scale = Math.max(link.totalClicks, 50);
  const trend = (base: number) => Array.from({ length: 7 }, () => Math.round(base * (0.6 + random() * 0.8)));

  const clicksTrend = trend(scale / 7);
  const visitorsTrend = clicksTrend.map((value) => Math.round(value * (0.5 + random() * 0.3)));
  const sum = (values: number[]) => values.reduce((acc, value) => acc + value, 0);

  const today = new Date();
  const dates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() - (6 - index));
    return date;
  });

  const weights = REFERRER_NAMES.map(() => 0.2 + random());
  const weightSum = sum(weights);
  const percentages = weights.map((weight) => Math.round((weight / weightSum) * 1000) / 10);

  const visitTimeLabels =
    granularity === "hour"
      ? Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0"))
      : ["월", "화", "수", "목", "금", "토", "일"];

  return delay({
    link: withStatus(link),
    generatedAt: new Date().toISOString(),
    summary: {
      totalClicks: { value: sum(clicksTrend), changeRate: Math.round((random() * 60 - 20) * 100) / 100, trend: clicksTrend },
      uniqueVisitors: { value: sum(visitorsTrend), changeRate: Math.round((random() * 60 - 30) * 100) / 100, trend: visitorsTrend },
      // 실시간 값이라 5분 자동 갱신이 화면에서 보이도록 호출할 때마다 달라지게 한다.
      activeVisitors: { value: Math.round(Math.random() * 40), windowMinutes: 5 }, // NOSONAR: 목업 방문자 수, 보안 용도 아님
    },
    referrers: {
      range: {
        days: 7,
        from: dates[0].toISOString().slice(0, 10),
        to: dates[6].toISOString().slice(0, 10),
      },
      series: dates.map((date, index) => ({
        date: date.toISOString().slice(0, 10),
        day: WEEKDAYS[date.getUTCDay()],
        items: REFERRER_NAMES.map((name, nameIndex) => ({
          name,
          value: Math.round(clicksTrend[index] * (weights[nameIndex] / weightSum)),
        })),
      })),
      categories: REFERRER_NAMES.map((name, index) => ({ name, percentage: percentages[index] })),
    },
    visitTimes: {
      granularity,
      series: visitTimeLabels.map((label) => ({ label, value: Math.round((scale / visitTimeLabels.length) * (0.3 + random())) })),
    },
    // 기존 값이 바뀌지 않도록 마지막에 만든다.
    devices: { categories: makeDistribution(DEVICE_NAMES, random) },
    browsers: { categories: makeDistribution(BROWSER_NAMES, random) },
  });
}

export async function createLinkSummary(userId: number, linkId: number): Promise<LinkSummary> {
  requireUser(userId);
  const link = getUserLinks(userId).find((item) => item.id === linkId);
  if (!link) throw createApiError(404, "LINK_NOT_FOUND");

  // 실제 서버처럼 몇 초 걸리는 것을 흉내 낸다.
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return {
    summary: [
      "- 이번 주 클릭이 지난주 같은 기간보다 늘었어요.",
      "- 유입은 Instagram 비중이 가장 커요.",
      "- 모바일 접속이 가장 많아요. 모바일 화면을 먼저 점검해 보세요.",
      "- 클릭은 저녁 시간대에 몰려 있어요.",
      "제안: 저녁 시간대에 Instagram 으로 한 번 더 공유해 보세요.",
    ].join("\n"),
    generatedAt: new Date().toISOString(),
  };
}
