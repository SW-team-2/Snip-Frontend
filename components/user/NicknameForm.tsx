"use client";

import { useState, type SubmitEvent } from "react";

import { getErrorMessage, registerUser } from "@/lib/api";
import { useUser } from "@/lib/user/useUser";
import type { User } from "@/types/api";

type NicknameFormVariant = "hero" | "card";

interface NicknameFormProps {
  variant: NicknameFormVariant;
}

const NAME_MIN = 2;
const NAME_MAX = 30;

const styles: Record<
  NicknameFormVariant,
  { form: string; input: string; button: string; error: string; hint: string; notice: string; secondaryButton: string }
> = {
  hero: {
    form: "mx-auto flex w-full max-w-3xl items-center gap-2 rounded-full border border-line-strong bg-surface p-2 pl-5 shadow-[0_1px_2px_rgb(20_20_20/0.04),0_12px_40px_-12px_rgb(20_20_20/0.12)] transition-colors focus-within:border-fg sm:gap-4 sm:pl-7",
    input: "h-12 min-w-0 flex-1 bg-transparent text-base text-fg outline-none placeholder:text-fg-subtle sm:h-14 sm:text-lg",
    button: "h-12 shrink-0 rounded-full button-bevel bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 sm:h-14 sm:px-8 sm:text-base",
    error: "mt-3 text-center text-sm text-danger",
    hint: "mt-4 flex items-center justify-center gap-1.5 text-[13px] text-fg-subtle",
    notice: "mt-3 flex flex-col items-center gap-3 text-center text-sm text-fg-muted",
    secondaryButton: "rounded-full border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-fg transition-colors hover:border-fg",
  },
  card: {
    form: "flex w-full gap-2",
    input: "min-w-0 flex-1 rounded-full border border-line-strong bg-surface px-5 py-3 text-sm text-fg placeholder:text-fg-subtle focus:border-fg focus:outline-none focus:ring-2 focus:ring-brand/20",
    button: "shrink-0 rounded-full button-bevel bg-accent px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60",
    error: "mt-2 text-sm text-danger",
    hint: "mt-2 flex items-center gap-1.5 text-[13px] text-fg-subtle",
    notice: "mt-2 flex flex-col items-start gap-3 text-sm text-fg-muted",
    secondaryButton: "rounded-full border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-fg transition-colors hover:border-fg",
  },
};

function InfoIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5 shrink-0">
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.25" />
      <path d="M8 7.25v3.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      <circle cx="8" cy="5.1" r="0.8" fill="currentColor" />
    </svg>
  );
}

function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length < NAME_MIN || trimmed.length > NAME_MAX) {
    return `닉네임은 ${NAME_MIN}~${NAME_MAX}자로 입력해 주세요.`;
  }
  return null;
}

export function NicknameForm({ variant }: NicknameFormProps) {
  const { saveUser } = useUser();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // 이미 있는 닉네임(200)이면 바로 입장시키지 않고, 본인인지 확인받을 때까지 여기에 둔다.
  const [existingUser, setExistingUser] = useState<User | null>(null);
  const style = styles[variant];

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateName(name);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);
    setExistingUser(null);
    try {
      const { user, isNew } = await registerUser(name.trim());
      if (isNew) {
        saveUser(user, "new");
        return;
      }
      setExistingUser(user);
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setSubmitting(false);
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className={style.form} noValidate>
        <input
          type="text"
          name="name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setExistingUser(null);
          }}
          maxLength={NAME_MAX}
          autoComplete="nickname"
          aria-label="닉네임"
          aria-invalid={error ? true : undefined}
          placeholder="닉네임을 입력하세요"
          className={style.input}
        />
        <button type="submit" disabled={submitting} className={style.button}>
          {submitting ? "확인 중…" : "시작하기"}
        </button>
      </form>
      {error ? (
        <p role="alert" className={style.error}>
          {error}
        </p>
      ) : existingUser ? (
        <div role="alert" className={style.notice}>
          <p>이미 있는 사용자예요. 다른 닉네임을 입력하거나, 본인이라면 기존 방문자로 입장해 주세요.</p>
          <button type="button" onClick={() => saveUser(existingUser, "returning")} className={style.secondaryButton}>
            기존 방문자로 입장
          </button>
        </div>
      ) : (
        <p className={style.hint}>
          <InfoIcon />
          <span>같은 닉네임을 입력하면 이전에 만든 링크를 다시 볼 수 있어요.</span>
        </p>
      )}
    </div>
  );
}
