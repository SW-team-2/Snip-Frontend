"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";

import { AiSummarySection } from "@/components/dashboard/AiSummarySection";
import { DeviceBrowserSection } from "@/components/dashboard/DeviceBrowserSection";
import { SelectedLinkDetails } from "@/components/dashboard/SelectedLinkDetails";
import { ReferrerSection } from "@/components/dashboard/ReferrerSection";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { VisitTimeSection } from "@/components/dashboard/VisitTimeSection";
import { Card } from "@/components/ui/Card";
import { NicknameForm } from "@/components/user/NicknameForm";
import { VisitorTypeNotice } from "@/components/user/VisitorTypeNotice";
import { deleteLink, getErrorMessage, getLinkAnalytics, isApiError, listAllLinks } from "@/lib/api";
import { useUser, type StoredUser } from "@/lib/user/useUser";
import { copyText } from "@/lib/utils/clipboard";
import { summarizeUrl } from "@/lib/utils/format";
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
        <h1 className="text-xl font-semibold tracking-tight text-fg">대시보드를 보려면 닉네임을 입력하세요</h1>
        <p className="mb-5 mt-1 text-sm text-fg-muted">링크를 만들 때 사용한 닉네임을 입력하면 내 링크의 통계를 볼 수 있어요.</p>
        <NicknameForm variant="card" />
      </Card>
    </div>
  );
}

// [이름] · 원본 주소 요약 · 단축 코드 (만료)
// 셀렉트는 오른쪽이 잘리므로 알아보기 쉬운 이름 · 원본 주소를 앞에, 무작위 코드를 뒤에 둔다.
function linkLabel(link: ShortLink) {
  const parts = [link.name, summarizeUrl(link.originalUrl), link.code].filter(Boolean);
  return `${parts.join(" · ")}${link.status === "expired" ? " (만료)" : ""}`;
}

type LinksState = { items: ShortLink[] } | { error: string };
type AnalyticsResult = { key: string; data: LinkAnalytics } | { key: string; error: unknown };
type ActiveVisitorsUpdate = { linkId: number; activeVisitors: LinkAnalytics["summary"]["activeVisitors"]; generatedAt: string };
type DeleteMessage = { tone: "info" | "error"; text: string };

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
  const [deleting, setDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState<DeleteMessage | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const links = linksState && "items" in linksState ? linksState.items : null;
  const selectedLinkId = linkIdParam !== null ? Number(linkIdParam) : (links?.[0]?.id ?? null);
  const selectedLink = links?.find((link) => link.id === selectedLinkId) ?? null;
  const isValidLinkId = selectedLinkId !== null && Number.isInteger(selectedLinkId) && selectedLinkId > 0;
  const requestKey = `${selectedLinkId}:${granularity}:${analyticsRetry}`;

  useEffect(() => {
    let cancelled = false;
    listAllLinks(user.id, "createdAtDesc")
      .then((items) => {
        if (!cancelled) setLinksState({ items });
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

  // "복사됨" 표시는 2초 뒤 원래 문구로 돌아간다.
  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(() => setCopyState("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [copyState]);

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
    setDeleteMessage(null);
    setCopyState("idle");
    router.replace(`/dashboard?linkId=${linkId}`, { scroll: false });
  };

  const handleCopyLink = async () => {
    if (!selectedLink) return;
    try {
      await copyText(selectedLink.shortUrl);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  // 이름을 고치면 다시 불러오지 않고 목록의 해당 링크만 바꿔 셀렉트 라벨에 바로 반영한다.
  const handleLinkUpdated = (updated: ShortLink) => {
    setLinksState((prev) =>
      prev && "items" in prev ? { items: prev.items.map((link) => (link.id === updated.id ? updated : link)) } : prev,
    );
  };

  // 링크 목록과 선택한 링크의 통계를 다시 불러온다. 다시 받는 동안 보던 통계는 그대로 보여 준다.
  const handleRefresh = () => {
    setLinksRetry((n) => n + 1);
    setAnalyticsRetry((n) => n + 1);
  };

  const handleDeleteLink = async () => {
    if (!selectedLink || deleting) return;
    const shortUrl = selectedLink.shortUrl.replace(/^https?:\/\//, "");
    const confirmed = window.confirm(
      `${shortUrl} 링크를 삭제할까요?\n삭제하면 목록과 통계에서 사라지고, 단축 주소로도 접속할 수 없어요.`,
    );
    if (!confirmed) return;

    setDeleting(true);
    setDeleteMessage(null);
    try {
      await deleteLink(user.id, selectedLink.id);
      setDeleteMessage({ tone: "info", text: `${shortUrl} 링크를 삭제했어요.` });
    } catch (error) {
      if (!(isApiError(error) && error.status === 404)) {
        setDeleteMessage({ tone: "error", text: getErrorMessage(error) });
        setDeleting(false);
        return;
      }
      // 이미 삭제됐거나 내 링크가 아니면 목록에 남아 있으면 안 되므로, 삭제 성공처럼 정리하고 목록을 새로 받는다.
      setDeleteMessage({ tone: "error", text: "링크를 찾을 수 없어요. 링크 목록을 새로 불러왔어요." });
      setLinksRetry((n) => n + 1);
    }

    // 목록에서 빼고 linkId 를 비우면, 남은 링크 중 가장 최근 링크가 자동으로 선택된다.
    setLinksState((prev) =>
      prev && "items" in prev ? { items: prev.items.filter((link) => link.id !== selectedLink.id) } : prev,
    );
    setDeleting(false);
    router.replace("/dashboard", { scroll: false });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pb-8 pt-2 lg:px-10">
      <div className="-mb-2 flex flex-wrap items-end justify-between gap-4">
        {/* 선택한 링크 길이에 따라 셀렉트·새로고침·복사·삭제 버튼 위치가 흔들리지 않도록 남는 너비를 차지한다. */}
        <div className="min-w-0 flex-1">
          <p className="mb-2 text-lg font-semibold text-fg-subtle">Analytics</p>
          <h1 className="mb-5 text-3xl font-semibold tracking-tight text-fg">분석하려는 링크를 선택하세요.</h1>
          {links && links.length > 0 && (
            <div className="flex w-full max-w-xl items-center gap-2">
              <select
                value={selectedLink ? String(selectedLink.id) : ""}
                onChange={(event) => handleSelectLink(event.target.value)}
                aria-label="분석할 링크"
                className="min-w-0 flex-1 truncate rounded-full border border-line-strong bg-surface px-5 py-3 text-sm text-fg transition-colors hover:border-fg focus:border-fg focus:outline-none focus:ring-2 focus:ring-brand/20"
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
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isLoading}
                aria-label="링크 목록과 통계 새로고침"
                title="새로고침"
                className="shrink-0 rounded-full border border-line-strong bg-surface p-3 text-fg transition-colors hover:border-fg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={`size-4 ${isLoading ? "animate-spin" : ""}`}>
                  <path d="M13.5 8a5.5 5.5 0 1 1-1.61-3.89M13.5 2.5v3h-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                disabled={!selectedLink}
                aria-label="선택한 링크의 단축 주소 복사"
                className="shrink-0 rounded-full border border-line-strong bg-surface px-5 py-3 text-sm font-medium text-fg transition-colors hover:border-fg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {copyState === "copied" ? "복사됨" : copyState === "failed" ? "복사 실패" : "복사"}
              </button>
              <button
                type="button"
                onClick={handleDeleteLink}
                disabled={!selectedLink || deleting}
                aria-label="선택한 링크 삭제"
                className="shrink-0 rounded-full border border-danger/30 bg-surface px-5 py-3 transition-colors hover:border-danger text-sm font-medium text-danger hover:bg-danger/[0.04] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? "삭제 중…" : "삭제"}
              </button>
            </div>
          )}
          {selectedLink && (
            <SelectedLinkDetails key={selectedLink.id} userId={user.id} link={selectedLink} onUpdated={handleLinkUpdated} />
          )}
          {deleteMessage && (
            <p
              role={deleteMessage.tone === "error" ? "alert" : "status"}
              className={`mt-2 text-sm ${deleteMessage.tone === "error" ? "text-danger" : "text-fg-muted"}`}
            >
              {deleteMessage.text}
            </p>
          )}
        </div>
        <div className="text-right">
          <VisitorTypeNotice className="mb-1 text-sm font-semibold text-brand" />
          <p className="text-sm text-fg-muted">
            <span className="font-semibold text-fg">{user.name}</span> 님 ·{" "}
            <button type="button" onClick={clearUser} className="underline underline-offset-4 hover:text-fg">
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
            <Link href="/links" className="rounded-full button-bevel bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover">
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
              <ReferrerSection key={`referrer-${analytics.link.id}`} referrers={analytics.referrers} />
              <VisitTimeSection
                visitTimes={analytics.visitTimes}
                granularity={granularity}
                onGranularityChange={setGranularity}
                loading={isLoading}
              />
              <DeviceBrowserSection devices={analytics.devices} browsers={analytics.browsers} />
              <AiSummarySection key={`ai-summary-${analytics.link.id}`} userId={user.id} linkId={analytics.link.id} />
            </>
          ) : (
            isValidLinkId && <AnalyticsSkeleton />
          )}
        </>
      )}
    </div>
  );
}

function StatusCard({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <Card>
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <p className="text-sm text-fg-muted">{message}</p>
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
      className="rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm font-medium text-fg transition-colors hover:border-fg"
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
          <div key={index} className="panel h-32 animate-pulse rounded-xl" />
        ))}
      </div>
      <div className="panel h-[420px] animate-pulse rounded-xl" />
    </div>
  );
}