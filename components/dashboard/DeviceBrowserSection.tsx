"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

import { Card } from "@/components/ui/Card";
import { useChartTheme } from "@/lib/useTheme";
import type { LinkAnalytics } from "@/types/api";


type Props = {
  devices?: LinkAnalytics["devices"];
  browsers?: LinkAnalytics["browsers"];
};

function formatPercentage(value: number) {
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
}

function EmptyState() {
  return (
    <div className="flex h-[200px] items-center justify-center">
      <p className="text-sm text-fg-muted">아직 집계된 데이터가 없어요.</p>
    </div>
  );
}

export function DeviceBrowserSection({ devices, browsers }: Props) {
  const deviceItems = devices?.categories ?? [];
  const browserItems = browsers?.categories ?? [];
  const maxDevice = Math.max(1, ...deviceItems.map((item) => item.percentage));
  // 브라우저 원형 차트 색상. 항목이 더 많으면 처음부터 다시 쓴다.
  const browserColors = useChartTheme().series;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card title="디바이스 분석" subtitle="기기별 접속 비율">
        {deviceItems.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="mt-4 space-y-4">
            {deviceItems.map((device, index) => (
              <div key={device.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-fg-muted">{device.name}</span>
                  <span className={index === 0 ? "font-semibold text-fg" : "text-fg-muted"}>
                    {formatPercentage(device.percentage)}
                  </span>
                </div>
                <div className="relative h-1.5 overflow-hidden rounded-full bg-surface-raised">
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full ${
                      index === 0 ? "bg-brand" : "bg-fg/70"
                    }`}
                    style={{ width: `${(device.percentage / maxDevice) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="브라우저 사용 통계" subtitle="브라우저별 접속 비율">
        {browserItems.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={browserItems}
                  cx="50%"
                  cy="50%"
                  innerRadius={68}
                  outerRadius={100}
                  dataKey="percentage"
                  nameKey="name"
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {browserItems.map((item, index) => (
                    <Cell key={item.name} fill={browserColors[index % browserColors.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <ul className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm">
              {browserItems.map((item, index) => (
                <li key={item.name} className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: browserColors[index % browserColors.length] }}
                  />
                  <span className="text-fg-muted">
                    {item.name} {formatPercentage(item.percentage)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </div>
  );
}
