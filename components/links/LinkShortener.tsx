"use client";

import Link from "next/link";
import { useState, type SubmitEvent } from "react";

import { LinkNameEditor } from "@/components/links/LinkNameEditor";
import { NicknameForm } from "@/components/user/NicknameForm";
import { VisitorTypeNotice } from "@/components/user/VisitorTypeNotice";
import { createLink, getErrorMessage } from "@/lib/api";
import { useUser, type StoredUser } from "@/lib/user/useUser";
import { copyText } from "@/lib/utils/clipboard";
import { formatDateTime } from "@/lib/utils/format";
import type { CreateLinkRequest, Link as ShortLink } from "@/types/api";

const URL_MAX_LENGTH = 2048;
// 백엔드 app/schemas/link.py 의 CODE_PATTERN 과 같은 규칙
const CODE_PATTERN = /^[A-Za-z0-9_-]{4,10}$/;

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

const DAY_MS = 24 * 60 * 60 * 1000;
const EXPIRY_OPTIONS = [
  { value: "none", label: "만료 없음" },
  { value: "1", label: "1일 뒤" },
  { value: "7", label: "7일 뒤" },
  { value: "30", label: "30일 뒤" },
  { value: "custom", label: "직접 선택" },
] as const;
type ExpiryPreset = (typeof EXPIRY_OPTIONS)[number]["value"];

// datetime-local 값 형식 (로컬 시각): "2026-12-13T14:05"
function toLocalInputValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// 선택한 만료를 UTC ISO 로 바꾼다. 만료 없음 → null. 직접 선택이 비었거나 지난 시각이면 오류 문구.
function resolveExpiresAt(preset: ExpiryPreset, customValue: string): { expiresAt: string | null; error: string | null } {
  if (preset === "none") return { expiresAt: null, error: null };
  if (preset !== "custom") return { expiresAt: new Date(Date.now() + Number(preset) * DAY_MS).toISOString(), error: null };
  const time = customValue ? new Date(customValue).getTime() : Number.NaN;
  if (Number.isNaN(time)) return { expiresAt: null, error: "만료 날짜와 시간을 선택해 주세요." };
  if (time <= Date.now()) return { expiresAt: null, error: "만료 시각은 지금 이후로 선택해 주세요." };
  return { expiresAt: new Date(time).toISOString(), error: null };
}

// 코드는 선택 항목이라 비어 있으면 통과시킨다.
function validateCustomCode(value: string): string | null {
  if (value && !CODE_PATTERN.test(value)) return "코드는 영문, 숫자, _, - 를 사용해 4~10자로 입력해 주세요.";
  return null;
}

function ShortenForm({ user, onChangeUser }: { user: StoredUser; onChangeUser: () => void }) {
  const [url, setUrl] = useState("");
  const [codeOpen, setCodeOpen] = useState(false);
  const [customCode, setCustomCode] = useState("");
  const [expiryPreset, setExpiryPreset] = useState<ExpiryPreset>("none");
  const [customExpiry, setCustomExpiry] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<ShortLink | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const originalUrl = url.trim();
    const trimmedCode = customCode.trim();
    const urlError = validateUrl(originalUrl);
    if (urlError) {
      setError(urlError);
      return;
    }
    const codeError = validateCustomCode(trimmedCode);
    if (codeError) {
      setError(codeError);
      return;
    }

    const expiry = resolveExpiresAt(expiryPreset, customExpiry);
    if (expiry.error) {
      setError(expiry.error);
      return;
    }

    // 코드는 입력했을 때만 보낸다. 비우면 서버가 자동으로 만든다.
    // 이름은 단축 뒤 결과 카드에서 붙인다 (첫 화면 입력칸을 URL 하나로 유지).
    const body: CreateLinkRequest = { originalUrl };
    if (trimmedCode) body.customCode = trimmedCode;
    if (expiry.expiresAt) body.expiresAt = expiry.expiresAt;

    setSubmitting(true);
    setError(null);
    try {
      const link = await createLink(user.id, body);
      setCreated(link);
      setCopied(false);
      setUrl("");
      setCustomCode("");
      setExpiryPreset("none");
      setCustomExpiry("");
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
        id="shorten-form"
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

      {/* 코드 입력칸은 둥근 입력창 밖에 두되 form 속성으로 같은 폼에 묶어 Enter 로도 단축되게 한다. */}
      <div className="mt-3 flex w-full max-w-4xl flex-col items-center">
        {codeOpen ? (
          <div className="flex w-full max-w-md flex-col text-left">
            <label htmlFor="link-custom-code" className="mb-2 block px-2 text-lg font-medium text-fg">
              단축 코드 직접 정하기
            </label>
            <input
              id="link-custom-code"
              form="shorten-form"
              type="text"
              value={customCode}
              onChange={(event) => setCustomCode(event.target.value)}
              maxLength={10}
              autoFocus
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-describedby="link-custom-code-hint"
              placeholder="예: notice"
              className="w-full rounded-full border border-line-strong bg-surface px-6 py-3.5 text-lg text-fg placeholder:text-fg-subtle focus:border-fg focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
            <p id="link-custom-code-hint" className="mt-2 px-2 text-base text-fg-subtle">
              영문 · 숫자 · _ · - 4~10자. 비우면 자동으로 만들어요.
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCodeOpen(true)}
            className="rounded-full px-4 py-2 text-lg font-medium text-fg-muted underline-offset-4 transition-colors hover:text-fg hover:underline"
          >
            단축 코드 직접 정하기
          </button>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-lg">
          <label htmlFor="link-expiry" className="font-medium text-fg-muted">
            만료
          </label>
          <select
            id="link-expiry"
            form="shorten-form"
            value={expiryPreset}
            onChange={(event) => setExpiryPreset(event.target.value as ExpiryPreset)}
            className="rounded-full border border-line-strong bg-surface px-4 py-2 text-lg text-fg focus:border-fg focus:outline-none focus:ring-2 focus:ring-brand/20"
          >
            {EXPIRY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {expiryPreset === "custom" && (
            <input
              type="datetime-local"
              form="shorten-form"
              aria-label="만료 날짜와 시간"
              value={customExpiry}
              min={toLocalInputValue(new Date())}
              onChange={(event) => setCustomExpiry(event.target.value)}
              className="rounded-full border border-line-strong bg-surface px-4 py-2 text-lg text-fg [color-scheme:light_dark] focus:border-fg focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}

      {created && (
        <article aria-live="polite" className="panel mt-8 flex w-full max-w-3xl flex-col gap-4 rounded-xl px-6 py-5 text-left">
          {/* 단축 직후 이름 입력칸을 카드 맨 위에 열어 둔다. 저장하면 이 자리가 링크의 제목처럼 보인다 (대시보드 라벨도 이름이 맨 앞). */}
          <div className="flex flex-col gap-2 border-b border-line pb-4 text-lg sm:flex-row sm:items-center sm:gap-4">
            <span className="shrink-0 font-medium text-fg">이름</span>
            <div className="min-w-0 flex-1">
              <LinkNameEditor
                key={created.id}
                userId={user.id}
                link={created}
                onUpdated={setCreated}
                defaultEditing={created.name === null}
                placeholder="예: 학교 공지 · 붙여 두면 대시보드에서 찾기 쉬워요"
                nameClassName="text-2xl font-bold tracking-tight text-fg"
              />
            </div>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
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
              <p className="mt-1 text-sm text-fg-subtle">
                {created.expiresAt ? `${formatDateTime(created.expiresAt)} 만료` : "만료 없음"}
              </p>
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
