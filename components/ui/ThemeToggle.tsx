"use client";

import { setTheme, useTheme } from "@/lib/useTheme";

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5 shrink-0">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5 shrink-0">
      <path
        d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface ThemeToggleProps {
  /** sidebar: 사이드바 메뉴와 같은 모양(접으면 아이콘만). floating: 모바일용 둥근 아이콘 버튼. */
  variant: "sidebar" | "floating";
  collapsed?: boolean;
}

export function ThemeToggle({ variant, collapsed = false }: ThemeToggleProps) {
  const theme = useTheme();
  const isDark = theme === "dark";
  const icon = isDark ? <MoonIcon /> : <SunIcon />;
  const toggle = () => setTheme(isDark ? "light" : "dark");

  if (variant === "floating") {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label="다크 모드"
        onClick={toggle}
        className="panel flex size-10 items-center justify-center rounded-full text-fg-muted transition-colors hover:text-fg"
      >
        {icon}
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="다크 모드"
      title={collapsed ? (isDark ? "라이트 모드로 전환" : "다크 모드로 전환") : undefined}
      onClick={toggle}
      className={`flex w-full items-center gap-3 rounded-lg py-2 text-sm font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg ${
        collapsed ? "justify-center px-0" : "px-3"
      }`}
    >
      {icon}
      {!collapsed && (
        <>
          <span className="whitespace-nowrap">다크 모드</span>
          {/* 켜짐/꺼짐을 보여 주는 작은 스위치 */}
          <span
            aria-hidden="true"
            className={`ml-auto flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              isDark ? "bg-accent" : "bg-line-strong"
            }`}
          >
            <span
              className={`size-4 rounded-full bg-white shadow-sm transition-transform ${isDark ? "translate-x-4" : ""}`}
            />
          </span>
        </>
      )}
    </button>
  );
}
