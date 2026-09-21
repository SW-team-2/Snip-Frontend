"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// 시간대 분석 - 시간별 데이터
const hourlyTimeData = [
  { time: "00:00", value: 120 },
  { time: "01:00", value: 80 },
  { time: "02:00", value: 50 },
  { time: "03:00", value: 40 },
  { time: "04:00", value: 60 },
  { time: "05:00", value: 100 },
  { time: "06:00", value: 250 },
  { time: "07:00", value: 450 },
  { time: "08:00", value: 680 },
  { time: "09:00", value: 820 },
  { time: "10:00", value: 950 },
  { time: "11:00", value: 1100 },
  { time: "12:00", value: 1300 },
  { time: "13:00", value: 1200 },
  { time: "14:00", value: 1050 },
  { time: "15:00", value: 980 },
  { time: "16:00", value: 850 },
  { time: "17:00", value: 750 },
  { time: "18:00", value: 650 },
  { time: "19:00", value: 550 },
  { time: "20:00", value: 480 },
  { time: "21:00", value: 420 },
  { time: "22:00", value: 320 },
  { time: "23:00", value: 180 },
];

// 시간대 분석 - 일별 데이터
const dailyTimeData = [
  { day: "월", value: 1300 },
  { day: "화", value: 1800 },
  { day: "수", value: 2700 },
  { day: "목", value: 1600 },
  { day: "금", value: 2200 },
  { day: "토", value: 1700 },
  { day: "일", value: 1400 },
];

// 유입 경로 - 일별 데이터
const dailyReferrerData = [
  { time: "09:00", Instagram: 50000, Google: 80000, Naver: 120000, TikTok: 40000 },
  { time: "12:00", Instagram: 65000, Google: 75000, Naver: 110000, TikTok: 45000 },
  { time: "15:00", Instagram: 48000, Google: 90000, Naver: 95000, TikTok: 38000 },
  { time: "18:00", Instagram: 72000, Google: 68000, Naver: 105000, TikTok: 52000 },
  { time: "21:00", Instagram: 85000, Google: 95000, Naver: 130000, TikTok: 60000 },
];

// 유입 경로 - 주별 데이터
const weeklyReferrerData = [
  { day: "월", Instagram: 200000, Google: 300000, Naver: 1100000, TikTok: 100000 },
  { day: "화", Instagram: 300000, Google: 250000, Naver: 80000, TikTok: 120000 },
  { day: "수", Instagram: 80000, Google: 130000, Naver: 290000, TikTok: 70000 },
  { day: "목", Instagram: 70000, Google: 60000, Naver: 85000, TikTok: 125000 },
  { day: "금", Instagram: 20000, Google: 20000, Naver: 50000, TikTok: 30000 },
  { day: "토", Instagram: 380000, Google: 140000, Naver: 500000, TikTok: 200000 },
  { day: "일", Instagram: 650000, Google: 200000, Naver: 150000, TikTok: 100000 },
];

// 유입 경로 - 월별 데이터
const monthlyReferrerData = [
  { month: "1월", Instagram: 850000, Google: 1200000, Naver: 1600000, TikTok: 650000 },
  { month: "2월", Instagram: 920000, Google: 1150000, Naver: 1450000, TikTok: 720000 },
  { month: "3월", Instagram: 1100000, Google: 1350000, Naver: 1800000, TikTok: 850000 },
  { month: "4월", Instagram: 980000, Google: 1280000, Naver: 1650000, TikTok: 780000 },
  { month: "5월", Instagram: 1050000, Google: 1400000, Naver: 1750000, TikTok: 820000 },
  { month: "6월", Instagram: 1180000, Google: 1500000, Naver: 1900000, TikTok: 950000 },
];

const deviceData = [
  { name: "Mobile", value: 121799 },
  { name: "Desktop", value: 50799 },
  { name: "Tablet", value: 25567 },
  { name: "Others", value: 5789 },
];

const browserData = [
  { name: "Chrome", value: 12799, color: "#4a3aff" },
  { name: "Safari", value: 8200, color: "#2d5bff" },
  { name: "Edge", value: 5100, color: "#93aafd" },
  { name: "Firefox", value: 2811, color: "#c6d2fd" },
  { name: "Others", value: 1800, color: "#e5eafc" },
];

const osData = [
  { name: "OSX", value: 3450, color: "#e5d9fc" },
  { name: "Windows", value: 4200, color: "#c893fd" },
  { name: "Android", value: 2800, color: "#d4ddf7" },
  { name: "iOS", value: 2113, color: "#bdc9f5" },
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

export default function DashboardPage() {
  const [monthFilter, setMonthFilter] = useState<"hour" | "day">("day");
  const [referrerFilter, setReferrerFilter] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [deviceFilter, setDeviceFilter] = useState<"monthly" | "daily">("daily");
  const [selectedLink, setSelectedLink] = useState<string>("www.naver.com");
  const [selectedReferrers, setSelectedReferrers] = useState<Set<string>>(
    new Set(["Instagram", "Google", "Naver", "TikTok"])
  );

  const links = [
    "www.naver.com",
    "www.google.com",
    "www.youtube.com",
    "www.instagram.com",
    "www.twitter.com",
  ];

  const toggleReferrer = (referrer: string) => {
    const newSelected = new Set(selectedReferrers);
    if (newSelected.has(referrer)) {
      newSelected.delete(referrer);
    } else {
      newSelected.add(referrer);
    }
    setSelectedReferrers(newSelected);
  };

  const selectAllReferrers = () => {
    setSelectedReferrers(new Set(["Instagram", "Google", "Naver", "TikTok"]));
  };

  const referrerCategories = [
    { name: "Instagram", color: "#93aafd", percentage: "37%" },
    { name: "Google", color: "#e0c6fd", percentage: "23%" },
    { name: "Naver", color: "#4a3aff", percentage: "29%" },
    { name: "TikTok", color: "#962dff", percentage: "21%" },
  ];

  return (
    <div className="flex flex-col gap-4 px-20 py-6">
      <div className="-mb-2 will-change-auto">
        <h1 className="mb-4 text-2xl font-bold text-[#1e1b39] dark:text-white">
          분석하려는 링크를 선택하세요.
        </h1>
        <select
          value={selectedLink}
          onChange={(e) => setSelectedLink(e.target.value)}
          className="w-72 rounded-lg border border-black/10 bg-white px-4 py-3 text-sm text-[#1e1b39] shadow-sm focus:border-[#4a3aff] focus:outline-none focus:ring-2 focus:ring-[#4a3aff]/20 dark:border-white/10 dark:bg-white/5 dark:text-white"
          style={{ transform: 'none' }}
        >
          {links.map((link) => (
            <option key={link} value={link}>
              {link}
            </option>
          ))}
        </select>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Total Clicks */}
        <div className="overflow-hidden rounded-xl bg-white p-6 shadow-sm dark:bg-white/5">
          <p className="text-sm text-[#9291a5]">클릭 통계</p>
          <h3 className="text-lg font-bold text-[#1e1b39] dark:text-white">전체 클릭 수</h3>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-4xl font-bold text-[#1e1b39] dark:text-white">325k</p>
              <p className="mt-1 text-sm font-medium text-[#04ce00]">+18.34% ↗</p>
            </div>
            <div className="h-16 w-24">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[{v:820},{v:932},{v:1180},{v:1042},{v:1390},{v:1510},{v:1687}]}>
                  <Line type="monotone" dataKey="v" stroke="#04ce00" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Unique Visitors */}
        <div className="overflow-hidden rounded-xl bg-white p-6 shadow-sm dark:bg-white/5">
          <p className="text-sm text-[#9291a5]">방문자 통계</p>
          <h3 className="text-lg font-bold text-[#1e1b39] dark:text-white">순 방문자 수</h3>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-4xl font-bold text-[#1e1b39] dark:text-white">1,321</p>
              <p className="mt-1 text-sm font-medium text-[#ff718b]">-7.69% ↘</p>
            </div>
            <div className="h-16 w-24">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[{v:620},{v:732},{v:980},{v:842},{v:1190},{v:1310},{v:1087}]}>
                  <Line type="monotone" dataKey="v" stroke="#ff718b" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Active Visitors */}
        <div className="overflow-hidden rounded-xl bg-white p-6 shadow-sm dark:bg-white/5">
          <p className="text-sm text-[#9291a5]">실시간 현황</p>
          <h3 className="text-lg font-bold text-[#1e1b39] dark:text-white">현재 활성 방문자 (최근 5분)</h3>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-4xl font-bold text-[#1e1b39] dark:text-white">635</p>
              <p className="mt-1 text-sm font-medium text-[#04ce00]">+21.01% ↗</p>
            </div>
            <div className="h-16 w-24">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[{v:420},{v:532},{v:780},{v:942},{v:890},{v:810},{v:687}]}>
                  <Line type="monotone" dataKey="v" stroke="#2d5bff" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Referrers Chart - Full Width */}
      <Card
        title="유입 경로 분석"
        subtitle="방문자 유입 추이"
        actions={
          <div className="flex gap-2 rounded-[15px] bg-[#f8f8ff] p-1">
            <button
              onClick={() => setReferrerFilter("daily")}
              className={`rounded-[13px] px-4 py-2 text-sm font-medium transition-colors ${
                referrerFilter === "daily"
                  ? "bg-[#1e1b39] text-white"
                  : "text-[#9291a5] hover:text-[#1e1b39]"
              }`}
            >
              일별
            </button>
            <button
              onClick={() => setReferrerFilter("weekly")}
              className={`rounded-[13px] px-4 py-2 text-sm font-medium transition-colors ${
                referrerFilter === "weekly"
                  ? "bg-[#1e1b39] text-white"
                  : "text-[#9291a5] hover:text-[#1e1b39]"
              }`}
            >
              주별
            </button>
            <button
              onClick={() => setReferrerFilter("monthly")}
              className={`rounded-[13px] px-4 py-2 text-sm font-medium transition-colors ${
                referrerFilter === "monthly"
                  ? "bg-[#1e1b39] text-white"
                  : "text-[#9291a5] hover:text-[#1e1b39]"
              }`}
            >
              월별
            </button>
          </div>
        }
      >
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={(
                referrerFilter === "daily" ? dailyReferrerData :
                referrerFilter === "weekly" ? weeklyReferrerData :
                monthlyReferrerData
              ) as any}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5ef" vertical={false} />
                <XAxis
                  dataKey={referrerFilter === "daily" ? "time" : referrerFilter === "monthly" ? "month" : "day"}
                  tick={{ fill: "#615e83", fontSize: 14 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fill: "#615e83", fontSize: 16 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e1b39",
                    border: "none",
                    borderRadius: "12px",
                    color: "white",
                    padding: "12px 16px",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                  labelStyle={{ color: "white" }}
                  itemStyle={{ color: "white" }}
                  formatter={(value: any) => value.toLocaleString()}
                />
                {selectedReferrers.has("TikTok") && (
                  <Bar dataKey="TikTok" fill="#962dff" radius={[5, 5, 0, 0]} />
                )}
                {selectedReferrers.has("Google") && (
                  <Bar dataKey="Google" fill="#4a3aff" radius={[5, 5, 0, 0]} />
                )}
                {selectedReferrers.has("Naver") && (
                  <Bar dataKey="Naver" fill="#e0c6fd" radius={[5, 5, 0, 0]} />
                )}
                {selectedReferrers.has("Instagram") && (
                  <Bar dataKey="Instagram" fill="#93aafd" radius={[5, 5, 0, 0]} />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col items-start gap-3">
            <button
              onClick={selectAllReferrers}
              className={`flex items-center gap-2 text-left text-sm transition-all ${
                selectedReferrers.size === 4
                  ? "rounded-full border border-[#4a3aff] bg-[#f2f1ff] px-4 py-2 text-[#4a3aff]"
                  : "px-2 py-1 text-[#1e1b39] hover:opacity-70 dark:text-white"
              }`}
            >
              <span
                className={`h-3 w-3 rounded-full border-2 border-[#4a3aff] transition-colors ${
                  selectedReferrers.size === 4 ? "bg-[#4a3aff]" : "bg-transparent"
                }`}
              ></span>
              전체 카테고리
            </button>
            {referrerCategories.map((category) => {
              const isOnlySelected = selectedReferrers.size === 1 && selectedReferrers.has(category.name);
              return (
                <button
                  key={category.name}
                  onClick={() => toggleReferrer(category.name)}
                  className={`flex items-center gap-2 text-left text-sm transition-all ${
                    isOnlySelected
                      ? "rounded-full border px-4 py-2"
                      : "px-2 py-1 hover:opacity-70"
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
                    className={`h-3 w-3 flex-shrink-0 rounded-full border-2 transition-colors`}
                    style={{
                      borderColor: category.color,
                      backgroundColor: selectedReferrers.has(category.name)
                        ? category.color
                        : "transparent",
                    }}
                  ></span>
                  <span className={isOnlySelected ? "" : "text-[#1e1b39] dark:text-white"}>
                    {category.name}
                  </span>
                  <span className={`ml-auto ${isOnlySelected ? "opacity-70" : "text-[#9291a5]"}`}>
                    - {category.percentage}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Time Analysis Bar Chart */}
      <Card
        title="방문 시간대 분석"
        subtitle="방문 활동 추이"
        actions={
          <div className="flex gap-2 rounded-[15px] bg-[#f8f8ff] p-1">
            <button
              onClick={() => setMonthFilter("hour")}
              className={`rounded-[13px] px-4 py-2 text-sm font-medium transition-colors ${
                monthFilter === "hour"
                  ? "bg-[#1e1b39] text-white"
                  : "text-[#9291a5] hover:text-[#1e1b39]"
              }`}
            >
              시간별
            </button>
            <button
              onClick={() => setMonthFilter("day")}
              className={`rounded-[13px] px-4 py-2 text-sm font-medium transition-colors ${
                monthFilter === "day"
                  ? "bg-[#1e1b39] text-white"
                  : "text-[#9291a5] hover:text-[#1e1b39]"
              }`}
            >
              일별
            </button>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={monthFilter === "hour" ? hourlyTimeData : dailyTimeData as any} barSize={24}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5ef" vertical={false} />
            <XAxis
              dataKey={monthFilter === "hour" ? "time" : "day"}
              tick={{ fill: "#615e83", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fill: "#615e83", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value / 1000}k`}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  const label = monthFilter === "hour" ? data.time : data.day;
                  const value = payload[0].value;
                  return (
                    <div
                      style={{
                        backgroundColor: "#1e1b39",
                        border: "none",
                        borderRadius: "12px",
                        color: "white",
                        padding: "12px 16px",
                        fontSize: "14px",
                        fontWeight: "600",
                      }}
                    >
                      {label}: {typeof value === 'number' ? value.toLocaleString() : value}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="value" radius={[5, 5, 0, 0]}>
              {(monthFilter === "hour" ? hourlyTimeData : dailyTimeData).map((_: any, index: number) => (
                <Cell key={`cell-${index}`} fill="url(#barGradient)" />
              ))}
            </Bar>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4a3aff" />
                <stop offset="100%" stopColor="#6d3aff" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Device Horizontal Bars */}
        <Card
          title="디바이스 분석"
          subtitle="기기별 접속 통계"
          actions={
            <div className="flex gap-2 rounded-[15px] bg-[#f8f8ff] p-1">
              <button
                onClick={() => setDeviceFilter("monthly")}
                className={`rounded-[13px] px-4 py-2 text-sm font-medium transition-colors ${
                  deviceFilter === "monthly"
                    ? "bg-[#1e1b39] text-white"
                    : "text-[#9291a5] hover:text-[#1e1b39]"
                }`}
              >
                월별
              </button>
              <button
                onClick={() => setDeviceFilter("daily")}
                className={`rounded-[13px] px-4 py-2 text-sm font-medium transition-colors ${
                  deviceFilter === "daily"
                    ? "bg-[#1e1b39] text-white"
                    : "text-[#9291a5] hover:text-[#1e1b39]"
                }`}
              >
                일별
              </button>
            </div>
          }
        >
          <div className="mt-4 space-y-3">
            {deviceData.map((device, index) => {
              const maxValue = Math.max(...deviceData.map((d) => d.value));
              const percentage = (device.value / maxValue) * 100;
              return (
                <div key={device.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#615e83]">{device.name}</span>
                    <span className={index === 0 ? "font-medium text-[#4a3aff]" : "text-[#615e83]"}>
                      {device.value.toLocaleString()}
                    </span>
                  </div>
                  <div className="relative h-4 overflow-hidden rounded bg-[#f8f8ff]">
                    <div
                      className={`absolute inset-y-0 left-0 rounded ${
                        index === 0 ? "bg-gradient-to-r from-[#4a3aff] to-[#6d3aff]" : "bg-[#9291a5]"
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Geographic Distribution */}
        <Card title="지역별 방문 통계" subtitle="국가별 접속 현황">
          <div className="flex h-[200px] items-center justify-center">
            <p className="text-2xl font-semibold text-[#9291a5]">Coming Soon</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Browser Usage Pie Chart */}
        <Card
          title="브라우저 사용 통계"
          subtitle="브라우저별 접속 분석"
          actions={
            <div className="text-right">
              <p className="text-sm text-[#9291a5]">이번 주</p>
              <p className="text-2xl font-bold text-[#1e1b39] dark:text-white">229,293</p>
            </div>
          }
        >
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={browserData}
                cx="50%"
                cy="50%"
                innerRadius={0}
                outerRadius={120}
                dataKey="value"
                paddingAngle={2}
              >
                {browserData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e1b39",
                  border: "none",
                  borderRadius: "12px",
                  color: "white",
                  padding: "12px 16px",
                  fontSize: "14px",
                  fontWeight: "600",
                }}
                labelStyle={{ color: "white" }}
                itemStyle={{ color: "white" }}
                formatter={(value: any) => value.toLocaleString()}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Device OS Gauge Chart */}
        <Card
          title="12,563"
          subtitle="운영체제별 방문 통계"
          actions={
            <div className="flex items-center gap-2 text-sm">
              <span className="font-bold text-[#1e1b39] dark:text-white">1.3%</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#04ce00] text-white text-xs">
                ↗
              </span>
              <span className="text-xs uppercase tracking-wider text-[#615e83]">지난주 대비</span>
            </div>
          }
        >
          <div className="flex items-center justify-center gap-4 text-sm">
            {osData.map((os) => (
              <div key={os.name} className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: os.color }}></span>
                <span className="text-[#615e83]">{os.name}</span>
              </div>
            ))}
          </div>
          <div className="relative -mx-5 -mb-5">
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
                >
                  {osData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e1b39",
                    border: "none",
                    borderRadius: "12px",
                    color: "white",
                    padding: "12px 16px",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                  labelStyle={{ color: "white" }}
                  itemStyle={{ color: "white" }}
                  formatter={(value: any) => value.toLocaleString()}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Active Visitors Area Chart */}
        <Card
          title="활성 방문자"
          subtitle="실시간 방문 현황"
          actions={
            <div className="text-right">
              <p className="text-3xl font-bold text-[#1e1b39] dark:text-white">1,027</p>
              <p className="text-sm font-medium text-[#04ce00]">↗ 12.75%</p>
            </div>
          }
        >
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={activeVisitorsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5ef" />
              <XAxis
                dataKey="time"
                tick={{ fill: "#615e83", fontSize: 14 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e1b39",
                  border: "none",
                  borderRadius: "12px",
                  color: "white",
                  padding: "12px 16px",
                  fontSize: "14px",
                  fontWeight: "600",
                }}
                labelStyle={{ color: "white" }}
                itemStyle={{ color: "white" }}
                formatter={(value: any) => [value.toLocaleString(), ""]}
              />
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4a3aff" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#4a3aff" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke="#4a3aff"
                strokeWidth={3}
                fill="url(#areaGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Revisit Line Comparison */}
        <Card
          title="재방문 분석"
          subtitle="최근 30일 방문자 총 845명"
          actions={
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#962dff]"></span>
                <span className="text-[#615e83]">순 방문자</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#fcb5c3]"></span>
                <span className="text-[#615e83]">재방문자</span>
              </div>
            </div>
          }
        >
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={revisitData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5ef" />
              <XAxis
                dataKey="week"
                tick={{ fill: "#615e83", fontSize: 14 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: "#615e83", fontSize: 14 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value / 1000}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e1b39",
                  border: "none",
                  borderRadius: "12px",
                  color: "white",
                  padding: "12px 16px",
                  fontSize: "14px",
                  fontWeight: "600",
                }}
                labelStyle={{ color: "white" }}
                itemStyle={{ color: "white" }}
                formatter={(value: any) => value.toLocaleString()}
              />
              <Line type="monotone" dataKey="uniqueVisitors" stroke="#962dff" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="revisitors" stroke="#fcb5c3" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}
