import type { ReferrerSeriesPoint } from "@/types/api";

export type ReferrerChartRow = { label: string; date: string } & Record<string, number | string>;

// referrers.series 를 Recharts BarChart 가 읽는 { label, date, Instagram: 200, ... } 형태로 바꾼다.
// series 구조(배열 items[] vs 키 형태)는 백엔드와 미확정이므로, 구조가 바뀌면 이 함수만 고친다.
export function toReferrerChartRows(series: ReferrerSeriesPoint[]): ReferrerChartRow[] {
  return series.map((point) => {
    const row: ReferrerChartRow = { label: point.day, date: point.date };
    for (const item of point.items) {
      row[item.name] = item.value;
    }
    return row;
  });
}
