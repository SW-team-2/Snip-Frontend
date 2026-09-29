"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";

import { ComingSoonCards } from "@/components/dashboard/ComingSoonCards";
import { ReferrerSection } from "@/components/dashboard/ReferrerSection";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { VisitTimeSection } from "@/components/dashboard/VisitTimeSection";
import { Card } from "@/components/ui/Card";
import { NicknameForm } from "@/components/user/NicknameForm";
import { VisitorTypeNotice } from "@/components/user/VisitorTypeNotice";
import { getErrorMessage, getLinkAnalytics, isApiError, listLinks } from "@/lib/api";
import { useUser, type StoredUser } from "@/lib/user/useUser";
import type { Link as ShortLink, LinkAnalytics, VisitTimeGranularity } from "@/types/api";

// 팀 합의: 실시간 활성 방문자만 5분마다 자동 갱신한다. 나머지 통계는 링크·토글을 바꿀 때만 다시 불러온다.
const ACTIVE_VISITORS_REFRESH_MS = 5 * 60 * 1000;

// useSearchParams 를 쓰는 영역은 Suspense 경계 안에 둔다.
export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <DashboardContent />
    </Suspense>
  );
}

function DashboardContent() {
  const { user } = useUser();

  if (user === undefined) return null;
  if (!user) return <NicknameGate />;
  return <Dashboard key={user.id} user={user} />;
}

function NicknameGate() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <Card className="w-full max-w-md p-8">
        <h1 className="text-xl font-bold text-[#1e1b39] dark:text-white">대시보드를 보려면 닉네임을 입력하세요</h1>
        <p className="mb-5 mt-1 text-sm text-[#9291a5]">링크를 만들 때 사용한 닉네임을 입력하면 내 링크의 통계를 볼 수 있어요.</p>
        <NicknameForm variant="card" />
      </Card>
    </div>
  );
}

function linkLabel(link: ShortLink) {
  const shortUrl = link.shortUrl.replace(/^https?:\/\//, "");
  return `${shortUrl} · ${link.originalUrl}${link.status === "expired" ? " (만료)" : ""}`;
}

type LinksState = { items: ShortLink[] } | { error: string };
type AnalyticsResult = { key: string; data: LinkAnalytics } | { key: string; error: unknown };
type ActiveVisitorsUpdate = { linkId: number; activeVisitors: LinkAnalytics["summary"]["activeVisitors"]; generatedAt: string };

function Dashboard({ user }: { user: StoredUser }) {
  const { clearUser } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const linkIdParam = searchParams.get("linkId");

  const [linksRetry, setLinksRetry] = useState(0);
  const [linksState, setLinksState] = useState<LinksState | null>(null);
  const [granularity, setGranularity] = useState<VisitTimeGranularity>("day");
  const [analyticsRetry, setAnalyticsRetry] = useState(0);
  const [analyticsResult, setAnalyticsResult] = useState<AnalyticsResult | null>(null);
  // 시간별/일별 토글로 다시 불러오는 동안 같은 링크의 이전 데이터를 계속 보여 주기 위해 보관한다.
  const [lastAnalytics, setLastAnalytics] = useState<LinkAnalytics | null>(null);
  const [activeVisitorsUpdate, setActiveVisitorsUpdate] = useState<ActiveVisitorsUpdate | null>(null);

  const links = linksState && "items" in linksState ? linksState.items : null;
  const selectedLinkId = linkIdParam !== null ? Number(linkIdParam) : (links?.[0]?.id ?? null);
  const isValidLinkId = selectedLinkId !== null && Number.isInteger(selectedLinkId) && selectedLinkId > 0;
  const requestKey = `${selectedLinkId}:${granularity}:${analyticsRetry}`;

  useEffect(() => {
    let cancelled = false;
    listLinks(user.id, { page: 1, pageSize: 100, sort: "createdAtDesc" })
      .then((result) => {
        if (!cancelled) setLinksState({ items: result.items });
      })
      .catch((error) => {
        if (!cancelled) setLinksState({ error: getErrorMessage(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [user.id, linksRetry]);

  // linkId 없이 들어오면 가장 최근 링크를 URL 에 반영해 새로고침·공유 시에도 같은 링크를 연다.
  useEffect(() => {
    if (linkIdParam === null && links && links.length > 0) {
      router.replace(`/dashboard?linkId=${links[0].id}`, { scroll: false });
    }
  }, [linkIdParam, links, router]);

  useEffect(() => {
    if (!isValidLinkId) return;
    let cancelled = false;
    const key = `${selectedLinkId}:${granularity}:${analyticsRetry}`;
    getLinkAnalytics(user.id, selectedLinkId, granularity)
      .then((data) => {
        if (cancelled) return;
        setAnalyticsResult({ key, data });
        setLastAnalytics(data);
      })
      .catch((error) => {
        if (!cancelled) setAnalyticsResult({ key, error });
      });

    // 활성 방문자 전용 API 가 없어 analytics 를 다시 받되, activeVisitors 만 반영한다.
    // 실패하면 보던 값을 그대로 두고 다음 주기에 다시 시도한다.
    const timer = window.setInterval(() => {
      getLinkAnalytics(user.id, selectedLinkId, granularity)
        .then((data) => {
          if (cancelled) return;
          setActiveVisitorsUpdate({ linkId: data.link.id, activeVisitors: data.summary.activeVisitors, generatedAt: data.generatedAt });
        })
        .catch(() => {});
    }, ACTIVE_VISITORS_REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [user.id, selectedLinkId, isValidLinkId, granularity, analyticsRetry]);

  const currentResult = analyticsResult?.key === requestKey ? analyticsResult : null;
  const analyticsError = currentResult && "error" in currentResult ? currentResult.error : null;
  const analytics = lastAnalytics && lastAnalytics.link.id === selectedLinkId ? lastAnalytics : null;
  // 5분마다 받은 활성 방문자 값이 전체 통계보다 최신일 때만 덮어쓴다.
  const latestActive =
    analytics &&
    activeVisitorsUpdate?.linkId === analytics.link.id &&
    Date.parse(activeVisitorsUpdate.generatedAt) > Date.parse(analytics.generatedAt)
      ? activeVisitorsUpdate
      : null;
  const isLoading = isValidLinkId && currentResult === null;
  const isNotFound = !isValidLinkId ? linkIdParam !== null : isApiError(analyticsError) && analyticsError.status === 404;

  const handleSelectLink = (linkId: string) => {
    router.replace(`/dashboard?linkId=${linkId}`, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-4 px-20 py-6">
      <div className="-mb-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="mb-4 text-2xl font-bold text-[#1e1b39] dark:text-white">분석하려는 링크를 선택하세요.</h1>
          {links && links.length > 0 && (
            <select
              value={links.some((link) => link.id === selectedLinkId) ? String(selectedLinkId) : ""}
              onChange={(event) => handleSelectLink(event.target.value)}
              aria-label="분석할 링크"
              className="w-full max-w-xl truncate rounded-lg border border-black/10 bg-white px-4 py-3 text-sm text-[#1e1b39] shadow-sm focus:border-[#4a3aff] focus:outline-none focus:ring-2 focus:ring-[#4a3aff]/20 dark:border-white/10 dark:bg-white/5 dark:text-white"
            >
              <option value="" disabled>
                링크를 선택하세요
              </option>
              {links.map((link) => (
                <option key={link.id} value={link.id}>
                  {linkLabel(link)}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="text-right">
          <VisitorTypeNotice className="mb-1 text-sm font-semibold text-[#4a3aff] dark:text-[#a59dff]" />
          <p className="text-sm text-[#9291a5]">
            <span className="font-semibold text-[#1e1b39] dark:text-white">{user.name}</span> 님 ·{" "}
            <button type="button" onClick={clearUser} className="underline underline-offset-4 hover:text-[#1e1b39] dark:hover:text-white">
              닉네임 변경
            </button>
          </p>
        </div>
      </div>

      {linksState && "error" in linksState && (
        <StatusCard message={linksState.error} action={<RetryButton onClick={() => setLinksRetry((n) => n + 1)} />} />
      )}

      {links && links.length === 0 && (
        <StatusCard
          message="아직 만든 링크가 없어요. 단축 URL을 만들면 여기서 통계를 볼 수 있어요."
          action={
            <Link href="/links" className="rounded-lg bg-[#4a3aff] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3a2bef]">
              단축 URL 만들기
            </Link>
          }
        />
      )}

      {isNotFound && <StatusCard message="링크를 찾을 수 없어요. 위 목록에서 다른 링크를 선택해 주세요." />}

      {analyticsError !== null && !isNotFound && (
        <StatusCard
          message={getErrorMessage(analyticsError)}
          action={<RetryButton onClick={() => setAnalyticsRetry((n) => n + 1)} />}
        />
      )}

      {!isNotFound && analyticsError === null && (
        <>
          {analytics ? (
            <>
              <SummaryCards
                summary={latestActive ? { ...analytics.summary, activeVisitors: latestActive.activeVisitors } : analytics.summary}
                activeVisitorsUpdatedAt={latestActive?.generatedAt ?? analytics.generatedAt}
                activeVisitorsRefreshMinutes={ACTIVE_VISITORS_REFRESH_MS / 60_000}
              />
              <ReferrerSection key={analytics.link.id} referrers={analytics.referrers} />
              <VisitTimeSection
                visitTimes={analytics.visitTimes}
                granularity={granularity}
                onGranularityChange={setGranularity}
                loading={isLoading}
              />
            </>
          ) : (
            isValidLinkId && <AnalyticsSkeleton />
          )}
        </>
      )}

      {links && links.length > 0 && <ComingSoonCards />}
    </div>
  );
}

function StatusCard({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <Card>
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <p className="text-sm text-[#615e83] dark:text-white/70">{message}</p>
        {action}
      </div>
    </Card>
  );
}

function RetryButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-black/10 px-4 py-2 text-sm font-medium text-[#1e1b39] hover:bg-black/5 dark:border-white/20 dark:text-white dark:hover:bg-white/10"
    >
      다시 시도
    </button>
  );
}

function AnalyticsSkeleton() {
  return (
    <div aria-busy="true" aria-label="통계를 불러오는 중" className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-40 animate-pulse rounded-xl bg-white shadow-sm dark:bg-white/5" />
        ))}
      </div>
      <div className="h-[420px] animate-pulse rounded-xl bg-white shadow-sm dark:bg-white/5" />
    </div>
  );
}
