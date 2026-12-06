export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

// 지난 주 대비 증감률: 18.34 → "+18.34%", -7.69 → "-7.69%"
export function formatChangeRate(value: number): string {
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}

// 차트 축 눈금용: 1200 → "1.2K"
export function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

// 갱신 시각 표시용: "14:05"
export function formatTime(value: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value));
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

// 만료 시각 표시용: "2026. 12. 13. 14:05"
export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value));
}

// 원본 주소 요약: "https://www.instagram.com/sogang_official?utm_source=x" → "instagram.com/sogang_official"
// 스킴 · www. · 쿼리 · 프래그먼트를 떼고, maxLength 를 넘으면 … 으로 줄인다.
export function summarizeUrl(value: string, maxLength = 30): string {
  let summary: string;
  try {
    const { hostname, pathname } = new URL(value);
    summary = `${hostname.replace(/^www\./, "")}${pathname.replace(/\/+$/, "")}`;
  } catch {
    summary = value;
  }
  return summary.length > maxLength ? `${summary.slice(0, maxLength - 1)}…` : summary;
}
