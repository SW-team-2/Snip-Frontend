"use client";

import { useState, type KeyboardEvent, type SubmitEvent } from "react";

import { getErrorMessage, updateLink } from "@/lib/api";
import type { Link as ShortLink } from "@/types/api";

const NAME_MAX_LENGTH = 50;

interface LinkNameEditorProps {
  userId: number;
  link: ShortLink;
  onUpdated: (link: ShortLink) => void;
  // true 면 처음부터 입력칸을 연다 (단축 직후 결과 카드)
  defaultEditing?: boolean;
  placeholder?: string;
  // 저장된 이름 글자 스타일. 단축 결과 카드는 링크 제목처럼 더 크게 보여 준다.
  nameClassName?: string;
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-4 shrink-0">
      <path d="M10.5 3.5 12.5 5.5M3 13l.6-2.6 7.4-7.4a1.4 1.4 0 0 1 2 2l-7.4 7.4L3 13Z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// 링크 이름을 보여 주고 바로 고친다 (PATCH /api/links/{linkId}). 단축 결과 카드와 대시보드에서 함께 쓴다.
// Enter 저장, Esc 취소, 비우고 저장하면 이름을 지운다.
export function LinkNameEditor({ userId, link, onUpdated, defaultEditing = false, placeholder = "비우고 저장하면 링크 이름이 지워져요", nameClassName = "text-xl font-bold tracking-tight text-fg" }: LinkNameEditorProps) {
  const [editing, setEditing] = useState(defaultEditing);
  // 처음부터 열린 입력칸은 포커스를 뺏지 않고, 수정 버튼으로 열었을 때만 포커스를 옮긴다.
  const [focusInput, setFocusInput] = useState(false);
  const [value, setValue] = useState(link.name ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startEditing = () => {
    setValue(link.name ?? "");
    setError(null);
    setFocusInput(true);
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
    <div className="min-w-0">
      {editing ? (
        <form onSubmit={handleSubmit} noValidate className="flex items-center gap-2">
          <input
            type="text"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={NAME_MAX_LENGTH}
            autoFocus={focusInput}
            aria-label="링크 이름"
            aria-invalid={error ? true : undefined}
            placeholder={placeholder}
            className="min-w-0 flex-1 rounded-full border border-line-strong bg-surface px-5 py-3 text-lg text-fg placeholder:text-fg-subtle focus:border-fg focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
          <button
            type="submit"
            disabled={saving}
            className="shrink-0 rounded-full button-bevel bg-accent px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {saving ? "저장 중…" : "저장"}
          </button>
          <button
            type="button"
            onClick={cancelEditing}
            disabled={saving}
            className="shrink-0 rounded-full border border-line-strong bg-surface px-6 py-3 text-base font-medium text-fg transition-colors hover:border-fg disabled:opacity-50"
          >
            취소
          </button>
        </form>
      ) : (
        <div className="flex min-w-0 items-center gap-2">
          <span className={`truncate ${link.name ? nameClassName : "text-fg-subtle"}`}>{link.name ?? "이름 없음"}</span>
          <button
            type="button"
            onClick={startEditing}
            aria-label="링크 이름 수정"
            title="링크 이름 수정"
            className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-fg-muted transition-colors hover:bg-hover hover:text-fg"
          >
            <PencilIcon />
            <span className="text-base">수정</span>
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-2 text-base text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
