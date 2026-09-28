"use client";

import { Suspense, useCallback, useMemo, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { ApiError } from "@/lib/api/client";
import { getLinkAnalytics, getLinks } from "@/lib/api/links";
import { useApiQuery } from "@/lib/api/useApiQuery";
import { useUserId } from "@/lib/api/user";
import { formatChangeRate, formatCompact, formatNumber } from "@/lib/utils/format";
import type { Link, ReferrerSeriesPoint, VisitTimeGranularity } from "@/types/api";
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

const REFERRER_COLORS = [
  "#93aafd",
  "#e0c6fd",
  "#4a3aff",
  "#962dff",
  "#2d5bff",
  "#c893fd",
  "#fcb5c3",
  "#bdc9f5",
];
const OTHERS_COLOR = "#9291a5";

const referrerColor = (name: string, index: number) =>
  name === "Others" ? OTHERS_COLOR : REFERRER_COLORS[index % REFERRER_COLORS.length];

// Recharts 는 계열별 값을 행의 키로 읽는다
const toReferrerChartRows = (series: ReferrerSeriesPoint[]) =>
  series.map(({ date, day, items }) => ({
    date,
    day,
    ...Object.fromEntries(items.map((item) => [item.name, item.value])),
  }));

const errorMessage = (error: unknown) => {
  if (error instanceof ApiError) {
    if (error.code === "USER_REQUIRED") return "사용자 정보가 없습니다. 다시 시작해 주세요.";
    if (error.code === "LINK_NOT_FOUND") return "링크를 찾을 수 없습니다.";
  }
  return "데이터를 불러오지 못했습니다.";
};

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

const STAT_CARD_CLASS = "overflow-hidden rounded-xl bg-white p-6 shadow-sm dark:bg-white/5";

// 지난 주 데이터가 없는 첫째 주에는 0 으로 온다
function ChangeRate({ value }: { value: number }) {
  const color = value > 0 ? "text-[#04ce00]" : value < 0 ? "text-[#ff718b]" : "text-[#9291a5]";
  return (
    <p className={`mt-1 text-sm font-medium ${color}`}>
      {formatChangeRate(value)}
    </p>
  );
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  return (
    <div className="h-16 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data.map((v) => ({ v }))}>
          <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// v1 응답에 없는 섹션. 레이아웃만 보여 주고 조작은 막는다
function ComingSoon({ children }: { children: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-xl">
      <div inert className="h-full *:h-full">
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-[#f4f4f7]/75 backdrop-blur-[1px] dark:bg-black/50">
        <p className="text-2xl font-semibold text-[#9291a5]">Coming Soon</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  // useSearchParams 는 Suspense 경계 안에서만 쓸 수 있다
  return (
    <Suspense>
      <Dashboard />
    </Suspense>
  );
}

function Dashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = useUserId();
  const [granularity, setGranularity] = useState<VisitTimeGranularity>("day");
  const [hiddenReferrers, setHiddenReferrers] = useState<Set<string>>(new Set());

  const linksFetcher = useCallback(
    (signal: AbortSignal) =>
      getLinks({ pageSize: 100, sort: "createdAtDesc" }, { userId: userId!, signal }),
    [userId],
  );
  const linksQuery = useApiQuery(userId === null ? null : linksFetcher);

  const linkIdParam = Number(searchParams.get("linkId"));
  const selectedLinkId = Number.isInteger(linkIdParam) && linkIdParam > 0
    ? linkIdParam
    : linksQuery.data?.items[0]?.id ?? null;

  const analyticsFetcher = useCallback(
    (signal: AbortSignal) =>
      getLinkAnalytics(
        selectedLinkId!,
        { visitTimeGranularity: granularity },
        { userId: userId!, signal },
      ),
    [selectedLinkId, granularity, userId],
  );
  const analyticsQuery = useApiQuery(
    userId === null || selectedLinkId === null ? null : analyticsFetcher,
  );
  const analytics = analyticsQuery.data;

  // URL 로 직접 연 링크가 목록 첫 페이지에 없을 수도 있다
  const linkOptions = useMemo(() => {
    const items: Link[] = linksQuery.data?.items ?? [];
    const current = analytics?.link;
    return current && !items.some((l) => l.id === current.id) ? [current, ...items] : items;
  }, [linksQuery.data, analytics]);

  const referrerCategories = useMemo(
    () =>
      (analytics?.referrers.categories ?? []).map((category, index) => ({
        ...category,
        color: referrerColor(category.name, index),
      })),
    [analytics],
  );
  const referrerRows = useMemo(
    () => toReferrerChartRows(analytics?.referrers.series ?? []),
    [analytics],
  );
  const isReferrerSelected = (name: string) => !hiddenReferrers.has(name);
  const selectedReferrerCount = referrerCategories.filter((c) => isReferrerSelected(c.name)).length;
  const allReferrersSelected = selectedReferrerCount === referrerCategories.length;

  const toggleReferrer = (referrer: string) => {
    const next = new Set(hiddenReferrers);
    if (next.has(referrer)) {
      next.delete(referrer);
    } else {
      next.add(referrer);
    }
    setHiddenReferrers(next);
  };

  const selectAllReferrers = () => {
    setHiddenReferrers(new Set());
  };

  const selectLink = (id: number) => {
    router.replace(`/dashboard?linkId=${id}`, { scroll: false });
  };

  const error = linksQuery.error ?? analyticsQuery.error;
  const summary = analytics?.summary;
  const visitTimes = analytics?.visitTimes.series ?? [];

  return (
    <div className="flex flex-col gap-4 px-20 py-6">
      <div className="-mb-2 will-change-auto">
        <h1 className="mb-4 text-2xl font-bold text-[#1e1b39] dark:text-white">
          분석하려는 링크를 선택하세요.
        </h1>
        <select
          value={selectedLinkId ?? ""}
          onChange={(e) => selectLink(Number(e.target.value))}
          disabled={linkOptions.length === 0}
          className="w-72 rounded-lg border border-black/10 bg-white px-4 py-3 text-sm text-[#1e1b39] shadow-sm focus:border-[#4a3aff] focus:outline-none focus:ring-2 focus:ring-[#4a3aff]/20 dark:border-white/10 dark:bg-white/5 dark:text-white"
          style={{ transform: 'none' }}
        >
          {linkOptions.length === 0 && (
            <option value="">{linksQuery.isLoading ? "불러오는 중…" : "링크가 없습니다"}</option>
          )}
          {linkOptions.map((link) => (
            <option key={link.id} value={link.id}>
              {link.shortUrl} — {link.originalUrl}
            </option>
          ))}
        </select>
        {userId === null && (
          <p className="mt-2 text-sm text-[#ff718b]">사용자 정보가 없습니다. 다시 시작해 주세요.</p>
        )}
        {error !== undefined && (
          <p className="mt-2 text-sm text-[#ff718b]">{errorMessage(error)}</p>
        )}
      </div>

      <div
        className={`flex flex-col gap-4 transition-opacity ${
          analyticsQuery.isLoading ? "opacity-60" : ""
        }`}
      >
      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Total Clicks */}
        <div className={STAT_CARD_CLASS}>
          <p className="text-sm text-[#9291a5]">클릭 통계 · 이번 주</p>
          <h3 className="text-lg font-bold text-[#1e1b39] dark:text-white">전체 클릭 수</h3>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-4xl font-bold text-[#1e1b39] dark:text-white">
                {summary ? formatCompact(summary.totalClicks.value) : "–"}
              </p>
              {summary && <ChangeRate value={summary.totalClicks.changeRate} />}
            </div>
            {summary && <Sparkline data={summary.totalClicks.trend} color="#04ce00" />}
          </div>
        </div>

        {/* Unique Visitors */}
        <div className={STAT_CARD_CLASS}>
          <p className="text-sm text-[#9291a5]">방문자 통계 · 이번 주</p>
          <h3 className="text-lg font-bold text-[#1e1b39] dark:text-white">순 방문자 수</h3>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-4xl font-bold text-[#1e1b39] dark:text-white">
                {summary ? formatNumber(summary.uniqueVisitors.value) : "–"}
              </p>
              {summary && <ChangeRate value={summary.uniqueVisitors.changeRate} />}
            </div>
            {summary && <Sparkline data={summary.uniqueVisitors.trend} color="#ff718b" />}
          </div>
        </div>

        {/* Active Visitors */}
        <div className={STAT_CARD_CLASS}>
          <p className="text-sm text-[#9291a5]">실시간 현황</p>
          <h3 className="text-lg font-bold text-[#1e1b39] dark:text-white">
            현재 활성 방문자 (최근 {summary?.activeVisitors.windowMinutes ?? 5}분)
          </h3>
          <div className="mt-4 flex items-end justify-between">
            <p className="text-4xl font-bold text-[#1e1b39] dark:text-white">
              {summary ? formatNumber(summary.activeVisitors.value) : "–"}
            </p>
          </div>
        </div>
      </div>

      {/* Referrers Chart - Full Width */}
      <Card
        title="유입 경로 분석"
        subtitle="방문자 유입 추이"
        actions={
          <div className="rounded-[15px] bg-[#f8f8ff] px-4 py-2 text-sm font-medium text-[#1e1b39]">
            최근 {analytics?.referrers.range.days ?? 7}일
          </div>
        }
      >
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={referrerRows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5ef" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "#615e83", fontSize: 14 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fill: "#615e83", fontSize: 16 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatCompact}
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
                  formatter={(value) => (typeof value === "number" ? value.toLocaleString() : value)}
                />
                {referrerCategories
                  .filter((category) => isReferrerSelected(category.name))
                  .map((category) => (
                    <Bar
                      key={category.name}
                      dataKey={category.name}
                      fill={category.color}
                      radius={[5, 5, 0, 0]}
                    />
                  ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col items-start gap-3">
            <button
              onClick={selectAllReferrers}
              className={`flex items-center gap-2 text-left text-sm transition-all ${
                allReferrersSelected
                  ? "rounded-full border border-[#4a3aff] bg-[#f2f1ff] px-4 py-2 text-[#4a3aff]"
                  : "px-2 py-1 text-[#1e1b39] hover:opacity-70 dark:text-white"
              }`}
            >
              <span
                className={`h-3 w-3 rounded-full border-2 border-[#4a3aff] transition-colors ${
                  allReferrersSelected ? "bg-[#4a3aff]" : "bg-transparent"
                }`}
              ></span>
              전체 카테고리
            </button>
            {referrerCategories.map((category) => {
              const isOnlySelected =
                selectedReferrerCount === 1 && isReferrerSelected(category.name);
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
                      backgroundColor: isReferrerSelected(category.name)
                        ? category.color
                        : "transparent",
                    }}
                  ></span>
                  <span className={isOnlySelected ? "" : "text-[#1e1b39] dark:text-white"}>
                    {category.name}
                  </span>
                  <span className={`ml-auto ${isOnlySelected ? "opacity-70" : "text-[#9291a5]"}`}>
                    - {category.percentage}%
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
              onClick={() => setGranularity("hour")}
              className={`rounded-[13px] px-4 py-2 text-sm font-medium transition-colors ${
                granularity === "hour"
                  ? "bg-[#1e1b39] text-white"
                  : "text-[#9291a5] hover:text-[#1e1b39]"
              }`}
            >
              시간별
            </button>
            <button
              onClick={() => setGranularity("day")}
              className={`rounded-[13px] px-4 py-2 text-sm font-medium transition-colors ${
                granularity === "day"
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
          <BarChart data={visitTimes} barSize={24}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5ef" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "#615e83", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fill: "#615e83", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={formatCompact}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  const label = analytics?.visitTimes.granularity === "hour"
                    ? `${data.label}시`
                    : data.label;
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
              {visitTimes.map((_, index) => (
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
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Device Horizontal Bars */}
        <ComingSoon>
          <Card
            title="디바이스 분석"
            subtitle="기기별 접속 통계"
            actions={
              <div className="rounded-[15px] bg-[#f8f8ff] px-4 py-2 text-sm font-medium text-[#1e1b39]">
                최근 7일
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
        </ComingSoon>

        {/* Geographic Distribution */}
        <ComingSoon>
          <Card title="지역별 방문 통계" subtitle="국가별 접속 현황">
            <div className="h-[200px]" />
          </Card>
        </ComingSoon>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Browser Usage Pie Chart */}
        <ComingSoon>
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
                  formatter={(value) => (typeof value === "number" ? value.toLocaleString() : value)}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </ComingSoon>

        {/* Device OS Gauge Chart */}
        <ComingSoon>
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
                    formatter={(value) => (typeof value === "number" ? value.toLocaleString() : value)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </ComingSoon>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Active Visitors Area Chart */}
        <ComingSoon>
          <Card
            title="활성 방문자"
            subtitle="실시간 방문 현황(최근 5분)"
            actions={
              <div className="text-right">
                <p className="text-3xl font-bold text-[#1e1b39] dark:text-white">635</p>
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
                  formatter={(value) => [typeof value === "number" ? value.toLocaleString() : value, ""]}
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
        </ComingSoon>

        {/* Revisit Line Comparison */}
        <ComingSoon>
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
                  formatter={(value) => (typeof value === "number" ? value.toLocaleString() : value)}
                />
                <Line type="monotone" dataKey="uniqueVisitors" stroke="#962dff" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="revisitors" stroke="#fcb5c3" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </ComingSoon>
      </div>
    </div>
  );
}
