"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

import { Card } from "@/components/ui/Card";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { THEME } from "@/lib/theme";

// 아래 카드들은 analytics 응답에 아직 포함되지 않는 지표(v0.9 이후)라서 샘플 데이터 위에 Coming Soon 을 덮는다.

const deviceData = [
  { name: "Mobile", value: 121799 },
  { name: "Desktop", value: 50799 },
  { name: "Tablet", value: 25567 },
  { name: "Others", value: 5789 },
];

const browserData = [
  { name: "Chrome", value: 12799, fill: "#4a3aff" },
  { name: "Safari", value: 8200, fill: "#2d5bff" },
  { name: "Edge", value: 5100, fill: "#93aafd" },
  { name: "Firefox", value: 2811, fill: "#c6d2fd" },
  { name: "Others", value: 1800, fill: "#e5eafc" },
];

const osData = [
  { name: "OSX", value: 3450, fill: "#e5d9fc" },
  { name: "Windows", value: 4200, fill: "#c893fd" },
  { name: "Android", value: 2800, fill: "#d4ddf7" },
  { name: "iOS", value: 2113, fill: "#bdc9f5" },
];

const activeVisitorsData = [
  { time: "10:00", value: 120 },
  { time: "11:00", value: 180 },
  { time: "12:00", value: 574 },
  { time: "13:00", value: 490 },
  { time: "14:00", value: 680 },
  { time: "15:00", value: 520 },
  { time: "16:00", value: 380 },
  { time: "17:00", value: 290 },
  { time: "18:00", value: 450 },
];

const revisitData = [
  { week: "Week 1", uniqueVisitors: 7200, revisitors: 4800 },
  { week: "Week 2", uniqueVisitors: 8500, revisitors: 5200 },
  { week: "Week 3", uniqueVisitors: 8900, revisitors: 6500 },
  { week: "Week 4", uniqueVisitors: 7800, revisitors: 4900 },
];

const maxDeviceValue = Math.max(...deviceData.map((d) => d.value));

export function ComingSoonCards() {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="디바이스 분석" subtitle="기기별 접속 통계">
          <ComingSoon>
            <div className="mt-4 space-y-3">
              {deviceData.map((device, index) => (
                <div key={device.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-fg-muted">{device.name}</span>
                    <span className={index === 0 ? "font-medium text-accent-hover" : "text-fg-muted"}>
                      {device.value.toLocaleString()}
                    </span>
                  </div>
                  <div className="relative h-4 overflow-hidden rounded bg-surface-raised">
                    <div
                      className={`absolute inset-y-0 left-0 rounded ${
                        index === 0 ? "bg-gradient-to-r from-accent to-[#3d63f0]" : "bg-fg-subtle"
                      }`}
                      style={{ width: `${(device.value / maxDeviceValue) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </ComingSoon>
        </Card>

        <Card title="지역별 방문 통계" subtitle="국가별 접속 현황">
          <div className="flex h-[200px] items-center justify-center">
            <p className="text-2xl font-semibold text-fg-subtle">Coming Soon</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="브라우저 사용 통계" subtitle="브라우저별 접속 분석">
          <ComingSoon>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={browserData} cx="50%" cy="50%" outerRadius={120} dataKey="value" paddingAngle={2} isAnimationActive={false} />
              </PieChart>
            </ResponsiveContainer>
          </ComingSoon>
        </Card>

        <Card title="운영체제별 방문 통계" subtitle="OS별 접속 분석">
          <ComingSoon>
            <div className="flex items-center justify-center gap-4 text-sm">
              {osData.map((os) => (
                <div key={os.name} className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: os.fill }}></span>
                  <span className="text-fg-muted">{os.name}</span>
                </div>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={osData}
                  cx="50%"
                  cy="100%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius={90}
                  outerRadius={165}
                  dataKey="value"
                  paddingAngle={2}
                  isAnimationActive={false}
                />
              </PieChart>
            </ResponsiveContainer>
          </ComingSoon>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="활성 방문자 추이" subtitle="실시간 방문 현황">
          <ComingSoon>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={activeVisitorsData}>
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={THEME.accent} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={THEME.accent} stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={THEME.grid} />
                <XAxis dataKey="time" tick={{ fill: THEME.fgMuted, fontSize: 14 }} tickLine={false} axisLine={false} />
                <YAxis hide />
                <Area type="monotone" dataKey="value" stroke={THEME.accent} strokeWidth={3} fill="url(#areaGradient)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </ComingSoon>
        </Card>

        <Card
          title="재방문 분석"
          subtitle="순 방문자 대비 재방문자"
          actions={
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#962dff]"></span>
                <span className="text-fg-muted">순 방문자</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#fcb5c3]"></span>
                <span className="text-fg-muted">재방문자</span>
              </div>
            </div>
          }
        >
          <ComingSoon>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={revisitData}>
                <CartesianGrid strokeDasharray="3 3" stroke={THEME.grid} />
                <XAxis dataKey="week" tick={{ fill: THEME.fgMuted, fontSize: 14 }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={{ fill: THEME.fgMuted, fontSize: 14 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value: number) => `${value / 1000}k`}
                />
                <Line type="monotone" dataKey="uniqueVisitors" stroke="#962dff" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="revisitors" stroke="#fcb5c3" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </ComingSoon>
        </Card>
      </div>
    </>
  );
}
