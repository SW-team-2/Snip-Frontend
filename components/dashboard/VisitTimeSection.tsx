"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card } from "@/components/ui/Card";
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

  return (
    <Card
      title="방문 시간대 분석"
      subtitle="방문 활동 추이"
      actions={
        <div className="flex gap-2 rounded-[15px] bg-[#f8f8ff] p-1">
          {OPTIONS.map((option) => (
            <button
              type="button"
              key={option.value}
              onClick={() => onGranularityChange(option.value)}
              aria-pressed={granularity === option.value}
              className={`rounded-[13px] px-4 py-2 text-sm font-medium transition-colors ${
                granularity === option.value ? "bg-[#1e1b39] text-white" : "text-[#9291a5] hover:text-[#1e1b39]"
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
                <stop offset="0%" stopColor="#4a3aff" />
                <stop offset="100%" stopColor="#6d3aff" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5ef" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: "#615e83", fontSize: 12 }} tickLine={false} axisLine={false} />
            <YAxis
              tick={{ fill: "#615e83", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) => formatCompact(value)}
            />
            <Tooltip
              cursor={{ fill: "rgba(74, 58, 255, 0.06)" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const point = payload[0].payload as { label: string; value: number };
                return (
                  <div className="rounded-xl bg-[#1e1b39] px-4 py-3 text-sm font-semibold text-white">
                    {point.label}
                    {labelSuffix}: {formatNumber(point.value)}
                  </div>
                );
              }}
            />
            <Bar dataKey="value" fill="url(#barGradient)" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
