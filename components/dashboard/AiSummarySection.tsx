"use client";

import { useState } from "react";

import { Card } from "@/components/ui/Card";
import { createLinkSummary, getErrorMessage } from "@/lib/api";
import type { LinkSummary } from "@/types/api";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; result: LinkSummary }
  | { status: "error"; message: string };

type Props = {
  userId: number;
  linkId: number;
};

const SUGGESTION_PREFIX = "제안:";

// 서버는 "- 항목" 여러 줄과 "제안: ..." 한 줄로 보낸다. 그 밖의 줄(클릭이 없다는 안내 등)은 문단으로 보여 준다.
function parseSummary(text: string) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const bullets = lines.filter((line) => line.startsWith("- ")).map((line) => line.slice(2).trim());
  const suggestionLine = lines.find((line) => line.startsWith(SUGGESTION_PREFIX));
  const suggestion = suggestionLine ? suggestionLine.slice(SUGGESTION_PREFIX.length).trim() : null;
  const paragraphs = lines.filter((line) => !line.startsWith("- ") && !line.startsWith(SUGGESTION_PREFIX));
  return { bullets, suggestion, paragraphs };
}

function formatTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function AiSummarySection({ userId, linkId }: Props) {
  const [state, setState] = useState<State>({ status: "idle" });

  const handleCreate = async () => {
    setState({ status: "loading" });
    try {
      const result = await createLinkSummary(userId, linkId);
      setState({ status: "done", result });
    } catch (error) {
      setState({ status: "error", message: getErrorMessage(error) });
    }
  };

  const loading = state.status === "loading";

  return (
    <Card title="AI 요약" subtitle="최근 7일 통계를 읽고 마케팅에 도움이 될 만한 점을 알려 줘요">
      {state.status === "done" ? (
        <SummaryResult result={state.result} />
      ) : (
        <div className="flex flex-col items-start gap-3 py-2">
          {state.status === "error" ? (
            <p role="alert" className="text-sm text-danger">
              {state.message}
            </p>
          ) : (
            <p className="text-sm text-fg-muted">
              {loading ? "통계를 읽고 있어요. 보통 몇 초 걸려요." : "버튼을 누르면 AI가 이 링크의 통계를 요약해 줘요."}
            </p>
          )}
          <button
            type="button"
            onClick={handleCreate}
            disabled={loading}
            aria-busy={loading}
            className="rounded-full button-bevel bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "요약 만드는 중…" : state.status === "error" ? "다시 시도" : "AI 요약 보기"}
          </button>
        </div>
      )}
    </Card>
  );
}

function SummaryResult({ result }: { result: LinkSummary }) {
  const { bullets, suggestion, paragraphs } = parseSummary(result.summary);
  const time = formatTime(result.generatedAt);

  return (
    <div className="mt-2 flex flex-col gap-3">
      {paragraphs.map((line) => (
        <p key={line} className="text-sm text-fg">
          {line}
        </p>
      ))}
      {bullets.length > 0 && (
        <ul className="list-disc space-y-2 pl-5 text-sm text-fg">
          {bullets.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      {suggestion && (
        <div className="border-l-2 border-brand bg-surface-raised/60 px-4 py-3 text-sm text-fg">
          <span className="font-semibold text-brand">제안</span> {suggestion}
        </div>
      )}
      <p className="text-xs text-fg-subtle">
        {time ? `${time} 기준 · ` : ""}같은 링크는 30분 동안 같은 요약을 보여 줘요
      </p>
    </div>
  );
}
