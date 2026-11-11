"use client";

import type { ReactNode } from "react";
import { Line, LineChart, ResponsiveContainer } from "recharts";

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
    <div className="overflow-hidden rounded-xl bg-white p-6 shadow-sm dark:bg-white/5">
      <p className="text-sm text-[#9291a5]">{caption}</p>
      <h3 className="text-lg font-bold text-[#1e1b39] dark:text-white">{title}</h3>
      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-4xl font-bold text-[#1e1b39] dark:text-white">{formatNumber(value)}</p>
          {footer}
        </div>
        {trend && (
          <div className="h-16 w-24">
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

function changeColor(changeRate: number) {
  if (changeRate > 0) return "#04ce00";
  if (changeRate < 0) return "#ff718b";
  return "#9291a5";
}

function ChangeRate({ metric }: { metric: MetricWithTrend }) {
  const arrow = metric.changeRate > 0 ? "↗" : metric.changeRate < 0 ? "↘" : "";
  return (
    <p className="mt-1 text-sm font-medium" style={{ color: changeColor(metric.changeRate) }}>
      <span>
        {formatChangeRate(metric.changeRate)} {arrow}
      </span>
      <span className="ml-1 text-xs font-normal text-[#9291a5]">지난 주 대비</span>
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

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <StatTile
        caption="클릭 통계 · 이번 주"
        title="전체 클릭 수"
        value={totalClicks.value}
        footer={<ChangeRate metric={totalClicks} />}
        trend={totalClicks.trend}
        trendColor={changeColor(totalClicks.changeRate)}
      />
      <StatTile
        caption="방문자 통계 · 이번 주"
        title="순 방문자 수"
        value={uniqueVisitors.value}
        footer={<ChangeRate metric={uniqueVisitors} />}
        trend={uniqueVisitors.trend}
        trendColor={changeColor(uniqueVisitors.changeRate)}
      />
      <StatTile
        caption="실시간 현황"
        title={`현재 활성 방문자 (최근 ${activeVisitors.windowMinutes}분)`}
        value={activeVisitors.value}
        footer={
          <>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-[#2d5bff]">
              <span className="size-2 animate-pulse rounded-full bg-[#2d5bff]" aria-hidden="true" />
              <span>실시간</span>
            </p>
            <p className="mt-1 text-xs text-[#9291a5]">
              마지막 갱신 {formatTime(activeVisitorsUpdatedAt)} · {activeVisitorsRefreshMinutes}분마다 자동 갱신
            </p>
          </>
        }
      />
    </div>
  );
}
