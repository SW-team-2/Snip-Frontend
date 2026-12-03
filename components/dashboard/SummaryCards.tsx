"use client";

import type { ReactNode } from "react";
import { Line, LineChart, ResponsiveContainer } from "recharts";

import type { ChartTheme } from "@/lib/theme";
import { useChartTheme } from "@/lib/useTheme";
import { formatChangeRate, formatNumber, formatTime } from "@/lib/utils/format";
import type { LinkAnalytics, MetricWithTrend } from "@/types/api";

interface StatTileProps {
  caption: string;
  title: string;
  value: number;
  footer: ReactNode;
  trend?: number[];
  trendColor?: string;
}

function StatTile({ caption, title, value, footer, trend, trendColor }: StatTileProps) {
  return (
    <div className="panel relative overflow-hidden rounded-xl px-6 py-5">
      <p className="eyebrow">{caption}</p>
      <h3 className="mt-0.5 text-sm font-medium text-fg-muted">{title}</h3>
      <div className="mt-3 flex items-end justify-between">
        <div>
          <p className="text-4xl font-bold leading-none tabular-nums tracking-tight text-fg">{formatNumber(value)}</p>
          {footer}
        </div>
        {trend && (
          <div className="h-12 w-24">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend.map((v) => ({ v }))}>
                <Line type="monotone" dataKey="v" stroke={trendColor} strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

function changeColor(chart: ChartTheme, changeRate: number) {
  if (changeRate > 0) return chart.positive;
  if (changeRate < 0) return chart.negative;
  return chart.fgMuted;
}

function ChangeRate({ metric, color }: { metric: MetricWithTrend; color: string }) {
  const arrow = metric.changeRate > 0 ? "↗" : metric.changeRate < 0 ? "↘" : "";
  return (
    <p className="mt-2 text-sm font-medium" style={{ color }}>
      <span>
        {formatChangeRate(metric.changeRate)} {arrow}
      </span>
      <span className="ml-1 text-xs font-normal text-fg-subtle">지난 주 대비</span>
    </p>
  );
}

interface SummaryCardsProps {
  summary: LinkAnalytics["summary"];
  activeVisitorsUpdatedAt: string;
  activeVisitorsRefreshMinutes: number;
}

export function SummaryCards({ summary, activeVisitorsUpdatedAt, activeVisitorsRefreshMinutes }: SummaryCardsProps) {
  const { totalClicks, uniqueVisitors, activeVisitors } = summary;
  const chart = useChartTheme();
  const clicksColor = changeColor(chart, totalClicks.changeRate);
  const visitorsColor = changeColor(chart, uniqueVisitors.changeRate);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <StatTile
        caption="클릭 통계 · 이번 주"
        title="전체 클릭 수"
        value={totalClicks.value}
        footer={<ChangeRate metric={totalClicks} color={clicksColor} />}
        trend={totalClicks.trend}
        trendColor={clicksColor}
      />
      <StatTile
        caption="방문자 통계 · 이번 주"
        title="순 방문자 수"
        value={uniqueVisitors.value}
        footer={<ChangeRate metric={uniqueVisitors} color={visitorsColor} />}
        trend={uniqueVisitors.trend}
        trendColor={visitorsColor}
      />
      <StatTile
        caption="실시간 현황"
        title={`현재 활성 방문자 (최근 ${activeVisitors.windowMinutes}분)`}
        value={activeVisitors.value}
        footer={
          <>
            <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-brand">
              <span className="size-2 animate-pulse rounded-full bg-brand" aria-hidden="true" />
              <span>실시간</span>
            </p>
            <p className="mt-0.5 text-xs text-fg-subtle">
              마지막 갱신 {formatTime(activeVisitorsUpdatedAt)} · {activeVisitorsRefreshMinutes}분마다 자동 갱신
            </p>
          </>
        }
      />
    </div>
  );
}
