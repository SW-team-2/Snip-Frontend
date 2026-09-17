import { CountryChart } from "@/components/charts/CountryChart";
import { ReferrerChart } from "@/components/charts/ReferrerChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { VisitTrendSection } from "@/components/dashboard/VisitTrendSection";
import { Card } from "@/components/ui/Card";
import { formatNumber } from "@/lib/utils/format";
import type { CountryStat, ReferrerStat, VisitTrendPoint } from "@/types";

// TODO: replace with a real aggregate analytics endpoint once the backend exposes one.
const SUMMARY = { totalClicks: 12481, uniqueVisitors: 9321 };

const DAILY_VISIT_TREND: VisitTrendPoint[] = [
  { date: "09/11", visits: 820 },
  { date: "09/12", visits: 932 },
  { date: "09/13", visits: 1180 },
  { date: "09/14", visits: 1042 },
  { date: "09/15", visits: 1390 },
  { date: "09/16", visits: 1510 },
  { date: "09/17", visits: 1687 },
];

const HOURLY_VISIT_TREND: VisitTrendPoint[] = [
  { date: "00:00", visits: 42 },
  { date: "01:00", visits: 28 },
  { date: "02:00", visits: 19 },
  { date: "03:00", visits: 14 },
  { date: "04:00", visits: 12 },
  { date: "05:00", visits: 18 },
  { date: "06:00", visits: 35 },
  { date: "07:00", visits: 68 },
  { date: "08:00", visits: 124 },
  { date: "09:00", visits: 168 },
  { date: "10:00", visits: 189 },
  { date: "11:00", visits: 201 },
  { date: "12:00", visits: 214 },
  { date: "13:00", visits: 198 },
  { date: "14:00", visits: 176 },
  { date: "15:00", visits: 182 },
  { date: "16:00", visits: 190 },
  { date: "17:00", visits: 173 },
  { date: "18:00", visits: 156 },
  { date: "19:00", visits: 141 },
  { date: "20:00", visits: 128 },
  { date: "21:00", visits: 97 },
  { date: "22:00", visits: 71 },
  { date: "23:00", visits: 55 },
];

const REFERRERS: ReferrerStat[] = [
  { referrer: "Instagram", visits: 5280, percentage: 42.3 },
  { referrer: "Google", visits: 3582, percentage: 28.7 },
  { referrer: "Naver", visits: 1548, percentage: 12.4 },
  { referrer: "Facebook", visits: 973, percentage: 7.8 },
  { referrer: "Direct", visits: 624, percentage: 5.0 },
];

const COUNTRIES: CountryStat[] = [
  { country: "KR", visits: 8102 },
  { country: "US", visits: 2140 },
  { country: "JP", visits: 1239 },
  { country: "Other", visits: 1000 },
];

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <p className="text-sm text-black/50 dark:text-white/50">
          전체 단축 URL의 방문 데이터 요약입니다.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2">
        <StatCard label="Total Clicks" value={formatNumber(SUMMARY.totalClicks)} />
        <StatCard label="Unique Visitors" value={formatNumber(SUMMARY.uniqueVisitors)} />
      </div>

      <VisitTrendSection daily={DAILY_VISIT_TREND} hourly={HOURLY_VISIT_TREND} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="유입경로 (Referrer)">
          <ReferrerChart data={REFERRERS} />
        </Card>
        <Card title="국가별 방문 통계">
          <CountryChart data={COUNTRIES} />
        </Card>
      </div>
    </div>
  );
}
