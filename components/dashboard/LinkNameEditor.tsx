"use client";

import { useState, type KeyboardEvent, type SubmitEvent } from "react";

import { getErrorMessage, updateLink } from "@/lib/api";
import type { Link as ShortLink } from "@/types/api";

const NAME_MAX_LENGTH = 50;

interface LinkNameEditorProps {
  userId: number;
  link: ShortLink;
  onUpdated: (link: ShortLink) => void;
}

// 선택한 링크의 별명을 보여 주고 바로 고친다. Enter 저장, Esc 취소, 비우고 저장하면 별명을 지운다.
export function LinkNameEditor({ userId, link, onUpdated }: LinkNameEditorProps) {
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
    <div className="mt-3 w-full max-w-xl">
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
            placeholder="별명을 비우고 저장하면 지워져요"
            className="min-w-0 flex-1 rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm text-fg placeholder:text-fg-subtle focus:border-fg focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
          <button
            type="submit"
            disabled={saving}
            className="shrink-0 rounded-full button-bevel bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {saving ? "저장 중…" : "저장"}
          </button>
          <button
            type="button"
            onClick={cancelEditing}
            disabled={saving}
            className="shrink-0 rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm font-medium text-fg transition-colors hover:border-fg disabled:opacity-50"
          >
            취소
          </button>
        </form>
      ) : (
        <p className="flex min-w-0 items-center gap-2 px-2 text-sm">
          <span className="shrink-0 text-fg-subtle">별명</span>
          <span className={`truncate ${link.name ? "font-medium text-fg" : "text-fg-subtle"}`}>{link.name ?? "없음"}</span>
          <button
            type="button"
            onClick={startEditing}
            aria-label="별명 수정"
            className="shrink-0 underline underline-offset-4 text-fg-muted transition hover:text-fg"
          >
            수정
          </button>
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 px-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
