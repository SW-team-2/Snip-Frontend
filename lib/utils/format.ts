export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  })
    .format(value)
    .toLowerCase();
}

export function formatChangeRate(value: number): string {
  const sign = value > 0 ? "+" : "";
  const arrow = value > 0 ? "↗" : value < 0 ? "↘" : "";
  return `${sign}${value.toFixed(2)}% ${arrow}`.trim();
}
