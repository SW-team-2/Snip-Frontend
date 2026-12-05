"use client";

import { useState, type KeyboardEvent, type SubmitEvent } from "react";

import { getErrorMessage, updateLink } from "@/lib/api";
import type { Link as ShortLink } from "@/types/api";

const NAME_MAX_LENGTH = 50;

interface SelectedLinkDetailsProps {
  userId: number;
  link: ShortLink;
  onUpdated: (link: ShortLink) => void;
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5 shrink-0">
      <path d="M9 3h4v4M13 3 7.5 8.5M11 9.5V12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5 shrink-0">
      <path d="M10.5 3.5 12.5 5.5M3 13l.6-2.6 7.4-7.4a1.4 1.4 0 0 1 2 2l-7.4 7.4L3 13Z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// 셀렉트 아래에 선택한 링크의 원본 전체 · 단축 주소 · 별명을 보여 준다.
// <option> 은 원본 전체를 보여 주기 어려워서 여기서 보여 주고, 별명도 이 자리에서 고친다.
// 별명 수정: Enter 저장, Esc 취소, 비우고 저장하면 별명을 지운다.
export function SelectedLinkDetails({ userId, link, onUpdated }: SelectedLinkDetailsProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startEditing = () => {
    setValue(link.name ?? "");
    setError(null);
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setError(null);
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    const name = value.trim() || null;
    if (name === link.name) {
      cancelEditing();
      return;
    }

    setSaving(true);
    setError(null);
    try {
      onUpdated(await updateLink(userId, link.id, { name }));
      setEditing(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      cancelEditing();
    }
  };

  return (
    <div className="mt-3 w-full max-w-xl px-2">
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 text-sm">
        <dt className="text-fg-subtle">별명</dt>
        <dd className="min-w-0">
          {editing ? (
            <form onSubmit={handleSubmit} noValidate className="flex items-center gap-2">
              <input
                type="text"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={NAME_MAX_LENGTH}
                autoFocus
                aria-label="링크 별명"
                aria-invalid={error ? true : undefined}
                placeholder="비우고 저장하면 별명이 지워져요"
                className="min-w-0 flex-1 rounded-full border border-line-strong bg-surface px-4 py-1.5 text-sm text-fg placeholder:text-fg-subtle focus:border-fg focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
              <button
                type="submit"
                disabled={saving}
                className="shrink-0 rounded-full button-bevel bg-accent px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
              >
                {saving ? "저장 중…" : "저장"}
              </button>
              <button
                type="button"
                onClick={cancelEditing}
                disabled={saving}
                className="shrink-0 rounded-full border border-line-strong bg-surface px-4 py-1.5 text-sm font-medium text-fg transition-colors hover:border-fg disabled:opacity-50"
              >
                취소
              </button>
            </form>
          ) : (
            <div className="flex min-w-0 items-center gap-2">
              <span className={`truncate ${link.name ? "font-medium text-fg" : "text-fg-subtle"}`}>{link.name ?? "별명 없음"}</span>
              <button
                type="button"
                onClick={startEditing}
                aria-label="별명 수정"
                title="별명 수정"
                className="flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-fg-muted transition-colors hover:bg-hover hover:text-fg"
              >
                <PencilIcon />
                <span className="text-[13px]">수정</span>
              </button>
            </div>
          )}
        </dd>

        <dt className="text-fg-subtle">원본</dt>
        <dd className="min-w-0">
          <a
            href={link.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={link.originalUrl}
            className="flex min-w-0 items-center gap-1.5 text-fg-muted transition-colors hover:text-fg"
          >
            <span className="truncate">{link.originalUrl}</span>
            <ExternalIcon />
          </a>
        </dd>

        <dt className="text-fg-subtle">단축</dt>
        <dd className="min-w-0 truncate text-fg-muted">{link.shortUrl.replace(/^https?:\/\//, "")}</dd>
      </dl>
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
