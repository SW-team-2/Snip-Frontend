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

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
      <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="2" />
      <path d="m16 16 4.4 4.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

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
      <VisitorTypeNotice className="mb-1 text-base font-semibold text-[#d6dae2]" />
      <p className="text-sm text-[#8e95a3]">
        <span className="font-semibold text-[#d6dae2]">{user.name}</span> 님으로 이용 중 ·{" "}
        <button type="button" onClick={onChangeUser} className="underline underline-offset-4 transition hover:text-white">
          닉네임 변경
        </button>
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-4 flex w-full max-w-5xl items-center gap-2 rounded-full border border-white/20 bg-white/[0.045] p-2 pl-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_18px_60px_rgba(0,0,0,0.32)] backdrop-blur-md sm:gap-4 sm:pl-7"
      >
        <span className="shrink-0 text-[#89909e]">
          <SearchIcon />
        </span>
        <input
          type="url"
          name="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          aria-label="단축할 URL"
          aria-invalid={error ? true : undefined}
          placeholder="단축할 URL을 입력하세요"
          className="h-12 min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-[#858b97] sm:h-14 sm:text-lg"
        />
        <button
          type="submit"
          disabled={submitting}
          className="h-12 shrink-0 rounded-full bg-[#f5f5f6] px-5 text-sm font-bold text-[#111318] shadow-[0_3px_16px_rgba(255,255,255,0.15)] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60 sm:h-14 sm:px-8 sm:text-base"
        >
          {submitting ? "단축 중…" : "URL 단축하기"}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-sm text-[#ff8fa3]">
          {error}
        </p>
      )}

      {created && (
        <article
          aria-live="polite"
          className="mt-8 flex w-full max-w-3xl flex-col gap-4 rounded-2xl border border-white/[0.11] bg-white/[0.025] px-5 py-4 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.025),0_12px_30px_rgba(0,0,0,0.16)] backdrop-blur-sm sm:flex-row sm:items-center"
        >
          <div className="min-w-0 flex-1">
            <a
              href={created.shortUrl}
              target="_blank"
              rel="noreferrer"
              className="block truncate text-xl font-semibold tracking-tight text-[#f0f2f6] hover:underline"
            >
              {created.shortUrl}
            </a>
            <p className="mt-0.5 truncate text-sm text-[#9da3af]">{created.originalUrl}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-[#f0f2f6] transition hover:bg-white/10"
            >
              {copied ? "복사됨" : "복사"}
            </button>
            <Link
              href={`/dashboard?linkId=${created.id}`}
              className="rounded-full bg-[#5f82ff] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#7493ff]"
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
          <p className="mb-4 text-base text-[#c3c8d2] sm:text-lg">닉네임을 입력하고 단축 URL을 만들어 보세요.</p>
          <NicknameForm variant="hero" />
        </>
      )}
    </div>
  );
}
