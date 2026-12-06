"use client";

import { useState, type KeyboardEvent, type SubmitEvent } from "react";

import { getErrorMessage, updateLink } from "@/lib/api";
import { EXPIRY_OPTIONS, resolveExpiresAt, toLocalInputValue, type ExpiryPreset } from "@/lib/utils/expiry";
import { formatDateTime } from "@/lib/utils/format";
import type { Link as ShortLink } from "@/types/api";

interface LinkExpiryEditorProps {
  userId: number;
  link: ShortLink;
  onUpdated: (link: ShortLink) => void;
}

const fieldClassName =
  "rounded-full border border-line-strong bg-surface px-4 py-2 text-base text-fg [color-scheme:light_dark] focus:border-fg focus:outline-none focus:ring-2 focus:ring-brand/20";

// 수정을 열 때의 처음 선택: 만료 없음 → 없음, 아직 유효 → 지금 만료 시각(직접 선택), 이미 만료 → 7일 뒤 (연장)
function initialPreset(link: ShortLink): { preset: ExpiryPreset; custom: string } {
  if (!link.expiresAt) return { preset: "none", custom: "" };
  if (link.status === "expired") return { preset: "7", custom: "" };
  return { preset: "custom", custom: toLocalInputValue(new Date(link.expiresAt)) };
}

// 링크 만료를 보여 주고 바로 고친다 (PATCH /api/links/{linkId} 의 expiresAt). 만료된 링크도 연장할 수 있다.
export function LinkExpiryEditor({ userId, link, onUpdated }: LinkExpiryEditorProps) {
  const [editing, setEditing] = useState(false);
  const [preset, setPreset] = useState<ExpiryPreset>("none");
  const [custom, setCustom] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startEditing = () => {
    const initial = initialPreset(link);
    setPreset(initial.preset);
    setCustom(initial.custom);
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
    const resolved = resolveExpiresAt(preset, custom);
    if (resolved.error) {
      setError(resolved.error);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      onUpdated(await updateLink(userId, link.id, { expiresAt: resolved.expiresAt }));
      setEditing(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      cancelEditing();
    }
  };

  return (
    <div className="min-w-0">
      {editing ? (
        <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} noValidate className="flex flex-wrap items-center gap-2">
          <select
            value={preset}
            onChange={(event) => setPreset(event.target.value as ExpiryPreset)}
            autoFocus
            aria-label="만료 변경"
            className={fieldClassName}
          >
            {EXPIRY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {preset === "custom" && (
            <input
              type="datetime-local"
              value={custom}
              min={toLocalInputValue(new Date())}
              onChange={(event) => setCustom(event.target.value)}
              aria-label="새 만료 날짜와 시간"
              className={fieldClassName}
            />
          )}
          <button
            type="submit"
            disabled={saving}
            className="shrink-0 rounded-full button-bevel bg-accent px-5 py-2 text-base font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {saving ? "저장 중…" : "저장"}
          </button>
          <button
            type="button"
            onClick={cancelEditing}
            disabled={saving}
            className="shrink-0 rounded-full border border-line-strong bg-surface px-5 py-2 text-base font-medium text-fg transition-colors hover:border-fg disabled:opacity-50"
          >
            취소
          </button>
        </form>
      ) : (
        <div className="flex min-w-0 items-center gap-2">
          {link.status === "expired" ? (
            <span className="font-semibold text-danger">만료됨{link.expiresAt && ` · ${formatDateTime(link.expiresAt)}`}</span>
          ) : (
            <span className="text-fg-muted">{link.expiresAt ? formatDateTime(link.expiresAt) : "없음"}</span>
          )}
          <button
            type="button"
            onClick={startEditing}
            aria-label="만료 수정"
            title="만료 수정"
            className="shrink-0 rounded-full px-3 py-1 text-base text-fg-muted transition-colors hover:bg-hover hover:text-fg"
          >
            {link.status === "expired" ? "연장" : "수정"}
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
