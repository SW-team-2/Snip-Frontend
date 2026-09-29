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
