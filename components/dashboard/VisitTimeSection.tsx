"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card } from "@/components/ui/Card";
import { useChartTheme } from "@/lib/useTheme";
import { formatCompact, formatNumber } from "@/lib/utils/format";
import type { LinkAnalytics, VisitTimeGranularity } from "@/types/api";

const OPTIONS: { value: VisitTimeGranularity; label: string }[] = [
  { value: "hour", label: "시간별" },
  { value: "day", label: "일별" },
];

interface VisitTimeSectionProps {
  visitTimes: LinkAnalytics["visitTimes"];
  granularity: VisitTimeGranularity;
  onGranularityChange: (granularity: VisitTimeGranularity) => void;
  loading?: boolean;
}

export function VisitTimeSection({ visitTimes, granularity, onGranularityChange, loading = false }: VisitTimeSectionProps) {
  const labelSuffix = visitTimes.granularity === "hour" ? "시" : "요일";
  const chart = useChartTheme();

  return (
    <Card
      title="방문 시간대 분석"
      subtitle="방문 활동 추이"
      actions={
        <div className="flex gap-1 rounded-full border border-line bg-surface-raised p-1">
          {OPTIONS.map((option) => (
            <button
              type="button"
              key={option.value}
              onClick={() => onGranularityChange(option.value)}
              aria-pressed={granularity === option.value}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                granularity === option.value ? "bg-surface text-fg shadow-sm" : "text-fg-muted hover:text-fg"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      }
    >
      <div className={`transition-opacity ${loading ? "opacity-50" : ""}`} aria-busy={loading}>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={visitTimes.series} barSize={24}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chart.bar} />
                <stop offset="100%" stopColor={chart.bar} stopOpacity={0.82} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={chart.grid} vertical={false} />
            <XAxis dataKey="label" tick={{ fill: chart.fgMuted, fontSize: 12 }} tickLine={false} axisLine={false} />
            <YAxis
              tick={{ fill: chart.fgMuted, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) => formatCompact(value)}
            />
            <Tooltip
              cursor={{ fill: chart.cursor }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const point = payload[0].payload as { label: string; value: number };
                return (
                  <div className="rounded-lg border border-line bg-surface px-4 py-3 text-sm font-semibold text-fg shadow-lg">
                    {point.label}
                    {labelSuffix}: {formatNumber(point.value)}
                  </div>
                );
              }}
            />
            <Bar dataKey="value" fill="url(#barGradient)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
