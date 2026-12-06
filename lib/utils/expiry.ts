// 링크 만료 선택 · 표시 (단축 화면 · 대시보드 만료 수정에서 함께 쓴다)
// 만료는 날짜 단위다: 고른 날짜의 하루 끝(로컬 23:59:59)까지 열린다. 백엔드에는 그 시각을 UTC ISO 로 보낸다.

const DAY_MS = 24 * 60 * 60 * 1000;

export const EXPIRY_OPTIONS = [
  { value: "none", label: "만료 없음" },
  { value: "1", label: "1일 뒤" },
  { value: "7", label: "7일 뒤" },
  { value: "30", label: "30일 뒤" },
  { value: "custom", label: "날짜 선택" },
] as const;

export type ExpiryPreset = (typeof EXPIRY_OPTIONS)[number]["value"];

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function endOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);
}

// <input type="date"> 값 형식 (로컬 날짜): "2026-12-13"
export function toLocalDateValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// 선택한 만료를 UTC ISO 로 바꾼다. 만료 없음 → null. 날짜 선택이 비었거나 지난 날짜면 오류 문구.
export function resolveExpiresAt(preset: ExpiryPreset, dateValue: string): { expiresAt: string | null; error: string | null } {
  if (preset === "none") return { expiresAt: null, error: null };
  const today = new Date();
  if (preset !== "custom") {
    const target = new Date(today.getFullYear(), today.getMonth(), today.getDate() + Number(preset));
    return { expiresAt: endOfLocalDay(target).toISOString(), error: null };
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue);
  if (!match) return { expiresAt: null, error: "만료 날짜를 선택해 주세요." };
  const end = endOfLocalDay(new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (end.getTime() <= today.getTime()) return { expiresAt: null, error: "만료 날짜는 오늘 이후로 선택해 주세요." };
  return { expiresAt: end.toISOString(), error: null };
}

// 만료 날짜 표시: "2026. 12. 13."
export function formatExpiryDate(expiresAt: string): string {
  return new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "numeric", day: "numeric" }).format(new Date(expiresAt));
}

// 오늘부터 만료 날짜까지 남은 날 수 (달력 기준). 오늘 만료면 0.
export function daysLeft(expiresAt: string, now = new Date()): number {
  const diff = startOfLocalDay(new Date(expiresAt)).getTime() - startOfLocalDay(now).getTime();
  return Math.round(diff / DAY_MS);
}

// 아직 열린 링크의 만료 안내: "2026. 12. 13.까지 (7일 남음)" · "2026. 12. 6.까지 (오늘 만료)"
export function describeActiveExpiry(expiresAt: string): string {
  const days = daysLeft(expiresAt);
  return `${formatExpiryDate(expiresAt)}까지 (${days <= 0 ? "오늘 만료" : `${days}일 남음`})`;
}
