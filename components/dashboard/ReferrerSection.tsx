"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card } from "@/components/ui/Card";
import { toReferrerChartRows } from "@/lib/api/adapters";
import { THEME } from "@/lib/theme";
import { formatCompact, formatDate, formatNumber, formatPercentage } from "@/lib/utils/format";
import type { LinkAnalytics } from "@/types/api";

const PALETTE = ["#93aafd", "#e0c6fd", "#4a3aff", "#962dff", "#2d5bff", "#c893fd", "#5f82ff"];
const OTHERS_COLOR = "#c3c3cf";

const tooltipStyle = {
  backgroundColor: THEME.surfaceRaised,
  border: `1px solid ${THEME.line}`,
  borderRadius: "12px",
  color: THEME.fg,
  padding: "12px 16px",
  fontSize: "14px",
  fontWeight: "600",
};

function colorFor(name: string, index: number) {
  return name === "Others" ? OTHERS_COLOR : PALETTE[index % PALETTE.length];
}

export function ReferrerSection({ referrers }: { referrers: LinkAnalytics["referrers"] }) {
  const categories = referrers.categories.map((category, index) => ({
    ...category,
    color: colorFor(category.name, index),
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
                <CartesianGrid strokeDasharray="3 3" stroke={THEME.grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: THEME.fgMuted, fontSize: 14 }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={{ fill: THEME.fgMuted, fontSize: 14 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value: number) => formatCompact(value)}
                />
                <Tooltip
                  cursor={{ fill: THEME.accentSoft }}
                  contentStyle={tooltipStyle}
                  labelStyle={{ color: THEME.fg }}
                  itemStyle={{ color: THEME.fg }}
                  labelFormatter={(label, payload) => {
                    const date = payload?.[0]?.payload?.date;
                    return date ? `${label} (${formatDate(date)})` : label;
                  }}
                  formatter={(value) => (typeof value === "number" ? formatNumber(value) : value)}
                />
                {categories
                  .filter((category) => selected.has(category.name))
                  .map((category) => (
                    <Bar key={category.name} dataKey={category.name} fill={category.color} radius={[5, 5, 0, 0]} />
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
                  ? "rounded-full border border-accent bg-accent/15 px-4 py-2 text-accent-hover"
                  : "px-2 py-1 text-fg hover:opacity-70"
              }`}
            >
              <span
                className={`h-3 w-3 rounded-full border-2 border-accent transition-colors ${
                  allSelected ? "bg-accent" : "bg-transparent"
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
                          color: category.color,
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
