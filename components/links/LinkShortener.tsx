"use client";

import Link from "next/link";
import { useState, type SubmitEvent } from "react";

import { NicknameForm } from "@/components/user/NicknameForm";
import { VisitorTypeNotice } from "@/components/user/VisitorTypeNotice";
import { createLink, getErrorMessage } from "@/lib/api";
import { useUser, type StoredUser } from "@/lib/user/useUser";
import { copyText } from "@/lib/utils/clipboard";
import type { Link as ShortLink } from "@/types/api";

const URL_MAX_LENGTH = 2048;

function validateUrl(value: string): string | null {
  if (!value) return "단축할 URL을 입력해 주세요.";
  if (value.length > URL_MAX_LENGTH) return `URL은 ${URL_MAX_LENGTH}자 이하로 입력해 주세요.`;
  try {
    const { protocol } = new URL(value);
    if (protocol === "http:" || protocol === "https:") return null;
  } catch {
    // 아래 메시지로 처리
  }
  return "http:// 또는 https:// 로 시작하는 URL을 입력해 주세요."; // NOSONAR: 사용자 안내 문구일 뿐 http 통신 코드가 아님
}

function ShortenForm({ user, onChangeUser }: { user: StoredUser; onChangeUser: () => void }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<ShortLink | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const originalUrl = url.trim();
    const validationError = validateUrl(originalUrl);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const link = await createLink(user.id, { originalUrl });
      setCreated(link);
      setCopied(false);
      setUrl("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!created) return;
    try {
      await copyText(created.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("복사하지 못했어요. 주소를 직접 선택해 복사해 주세요.");
    }
  };

  return (
    <>
      <VisitorTypeNotice className="mb-1 text-base font-semibold text-brand" />
      <p className="text-sm text-fg-muted">
        <span className="font-semibold text-fg">{user.name}</span> 님으로 이용 중 ·{" "}
        <button type="button" onClick={onChangeUser} className="underline underline-offset-4 transition hover:text-fg">
          닉네임 변경
        </button>
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-5 flex w-full max-w-4xl items-center gap-2 rounded-full border border-line-strong bg-surface p-2 pl-5 shadow-[0_1px_2px_rgb(20_20_20/0.04),0_12px_40px_-12px_rgb(20_20_20/0.12)] transition-colors focus-within:border-fg sm:gap-4 sm:pl-7"
      >
        <input
          type="url"
          name="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          aria-label="단축할 URL"
          aria-invalid={error ? true : undefined}
          placeholder="단축할 URL을 입력하세요"
          className="h-12 min-w-0 flex-1 bg-transparent text-base text-fg outline-none placeholder:text-fg-subtle sm:h-14 sm:text-lg"
        />
        <button
          type="submit"
          disabled={submitting}
          className="h-12 shrink-0 rounded-full button-bevel bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 sm:h-14 sm:px-8 sm:text-base"
        >
          {submitting ? "단축 중…" : "URL 단축하기"}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}

      {created && (
        <article
          aria-live="polite"
          className="panel mt-8 flex w-full max-w-3xl flex-col gap-4 rounded-xl px-6 py-5 text-left sm:flex-row sm:items-center"
        >
          <div className="min-w-0 flex-1">
            <a
              href={created.shortUrl}
              target="_blank"
              rel="noreferrer"
              className="block truncate text-xl font-semibold tracking-tight text-fg hover:underline"
            >
              {created.shortUrl}
            </a>
            <p className="mt-0.5 truncate text-sm text-fg-muted">{created.originalUrl}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-full border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-fg transition-colors hover:border-fg"
            >
              {copied ? "복사됨" : "복사"}
            </button>
            <Link
              href={`/dashboard?linkId=${created.id}`}
              className="rounded-full button-bevel bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              대시보드에서 보기
            </Link>
          </div>
        </article>
      )}
    </>
  );
}

export function LinkShortener() {
  const { user, clearUser } = useUser();

  // 저장된 닉네임을 확인하기 전에는 자리만 잡아 폼이 깜빡이지 않게 한다.
  if (user === undefined) return <div className="mt-8 h-28 sm:mt-10" aria-hidden="true" />;

  return (
    <div className="mt-8 flex w-full flex-col items-center sm:mt-10">
      {user ? (
        <ShortenForm key={user.id} user={user} onChangeUser={clearUser} />
      ) : (
        <>
          <p className="mb-5 text-center text-lg font-medium tracking-tight text-fg sm:text-xl">
            닉네임을 입력하고 단축 URL을 만들어 보세요.
          </p>
          <NicknameForm variant="hero" />
        </>
      )}
    </div>
  );
}
