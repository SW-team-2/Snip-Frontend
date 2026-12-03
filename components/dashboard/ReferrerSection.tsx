"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card } from "@/components/ui/Card";
import { toReferrerChartRows } from "@/lib/api/adapters";
import type { ChartTheme } from "@/lib/theme";
import { useChartTheme } from "@/lib/useTheme";
import { formatCompact, formatDate, formatNumber, formatPercentage } from "@/lib/utils/format";
import type { LinkAnalytics } from "@/types/api";

function tooltipStyle(chart: ChartTheme) {
  return {
    backgroundColor: chart.surface,
    border: `1px solid ${chart.line}`,
    borderRadius: "8px",
    boxShadow: chart.tooltipShadow,
    color: chart.fg,
    padding: "12px 16px",
    fontSize: "14px",
    fontWeight: "600",
  };
}

function colorFor(chart: ChartTheme, name: string, index: number) {
  return name === "Others" ? chart.others : chart.series[index % chart.series.length];
}

export function ReferrerSection({ referrers }: { referrers: LinkAnalytics["referrers"] }) {
  const chart = useChartTheme();
  const categories = referrers.categories.map((category, index) => ({
    ...category,
    color: colorFor(chart, category.name, index),
  }));
  const rows = toReferrerChartRows(referrers.series);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(categories.map((c) => c.name)));
  const allSelected = selected.size === categories.length;

  const toggle = (name: string) => {
    const next = new Set(selected);
    if (next.has(name)) {
      next.delete(name);
    } else {
      next.add(name);
    }
    setSelected(next);
  };

  const { from, to, days } = referrers.range;

  return (
    <Card title="유입 경로 분석" subtitle={`최근 ${days}일 · ${formatDate(from)} ~ ${formatDate(to)}`}>
      {categories.length === 0 ? (
        <div className="flex h-[200px] items-center justify-center text-sm text-fg-muted">아직 유입 데이터가 없어요.</div>
      ) : (
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={rows}>
                <CartesianGrid stroke={chart.grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: chart.fgMuted, fontSize: 14 }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={{ fill: chart.fgMuted, fontSize: 14 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value: number) => formatCompact(value)}
                />
                <Tooltip
                  cursor={{ fill: chart.cursor }}
                  contentStyle={tooltipStyle(chart)}
                  labelStyle={{ color: chart.fg }}
                  itemStyle={{ color: chart.fg }}
                  labelFormatter={(label, payload) => {
                    const date = payload?.[0]?.payload?.date;
                    return date ? `${label} (${formatDate(date)})` : label;
                  }}
                  formatter={(value) => (typeof value === "number" ? formatNumber(value) : value)}
                />
                {categories
                  .filter((category) => selected.has(category.name))
                  .map((category) => (
                    <Bar key={category.name} dataKey={category.name} fill={category.color} radius={[3, 3, 0, 0]} />
                  ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={() => setSelected(new Set(categories.map((c) => c.name)))}
              className={`flex items-center gap-2 text-left text-sm transition-all ${
                allSelected
                  ? "rounded-full border border-fg bg-fg px-4 py-2 text-canvas"
                  : "px-2 py-1 text-fg hover:opacity-70"
              }`}
            >
              <span
                className={`h-3 w-3 rounded-full border-2 transition-colors ${
                  allSelected ? "border-canvas bg-canvas" : "border-fg bg-transparent"
                }`}
              ></span>
              <span>전체 카테고리</span>
            </button>
            {categories.map((category) => {
              const isOnlySelected = selected.size === 1 && selected.has(category.name);
              return (
                <button
                  type="button"
                  key={category.name}
                  onClick={() => toggle(category.name)}
                  aria-pressed={selected.has(category.name)}
                  className={`flex items-center gap-2 text-left text-sm transition-all ${
                    isOnlySelected ? "rounded-full border px-4 py-2" : "px-2 py-1 hover:opacity-70"
                  }`}
                  style={
                    isOnlySelected
                      ? {
                          borderColor: category.color,
                          backgroundColor: `${category.color}15`,
                          color: chart.fg,
                        }
                      : {}
                  }
                >
                  <span
                    className="h-3 w-3 flex-shrink-0 rounded-full border-2 transition-colors"
                    style={{
                      borderColor: category.color,
                      backgroundColor: selected.has(category.name) ? category.color : "transparent",
                    }}
                  ></span>
                  <span className={isOnlySelected ? "" : "text-fg"}>{category.name}</span>
                  <span className={`ml-auto ${isOnlySelected ? "opacity-70" : "text-fg-subtle"}`}>
                    - {formatPercentage(category.percentage)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}
