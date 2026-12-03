"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";

import { ThemeToggle } from "@/components/ui/ThemeToggle";

function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5 shrink-0">
      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5 shrink-0">
      <path d="M4 20h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M7 16v-5M12 16V6M17 16v-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ChevronIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`size-5 shrink-0 transition-transform ${collapsed ? "rotate-180" : ""}`}>
      <path d="m14 6-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const NAV_ITEMS: { href: string; label: string; icon: ReactNode }[] = [
  { href: "/links", label: "단축링크", icon: <LinkIcon /> },
  { href: "/dashboard", label: "대시보드", icon: <ChartIcon /> },
];

// 접힘 여부는 브라우저마다 기억한다. 저장이 막힌 환경에서는 이번 탭에서만 유지된다.
const STORAGE_KEY = "snip:sidebar-collapsed";
const CHANGE_EVENT = "snip:sidebar-change";
let fallbackCollapsed = false;

function getCollapsedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return fallbackCollapsed;
  }
}

// 서버에서는 저장값을 알 수 없으므로 펼친 상태로 렌더링한다.
function getServerCollapsedSnapshot(): boolean {
  return false;
}

function subscribeCollapsed(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function setCollapsed(collapsed: boolean) {
  fallbackCollapsed = collapsed;
  try {
    window.localStorage.setItem(STORAGE_KEY, String(collapsed));
  } catch {
    // 무시: fallbackCollapsed 로 이번 탭에서만 유지
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(subscribeCollapsed, getCollapsedSnapshot, getServerCollapsedSnapshot);
  // 첫 화면에서 저장된 상태로 바뀔 때는 애니메이션 없이 바로 적용하고, 사용자가 누를 때만 움직인다.
  const [animate, setAnimate] = useState(false);
  const transition = animate ? "duration-200 ease-out" : "duration-0";

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-sidebar p-3 transition-[width] sm:flex ${transition} ${
        collapsed ? "w-[72px]" : "w-56"
      }`}
    >
      <div className={`mb-6 mt-3 flex ${collapsed ? "flex-col items-center gap-3" : "items-center justify-between"}`}>
        {/* 로고는 높이 36px 기준 너비 약 109px. 접으면 왼쪽 아이콘 부분(약 41px)만 남긴다. */}
        <Link
          href="/links"
          aria-label="Snip 단축링크로 이동"
          title="단축링크로 이동"
          className={`block overflow-hidden rounded-md transition-[width] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${transition} ${
            collapsed ? "w-[42px]" : "w-[116px] pl-[3px]"
          }`}
        >
          {/* 테마에 맞는 로고만 보인다: 라이트는 글씨가 먹색, 다크는 흰색 */}
          <Image src="/logo-light.png" alt="" width={640} height={211} priority className="h-9 w-auto max-w-none dark:hidden" />
          <Image src="/logo-dark.png" alt="" width={640} height={211} priority className="hidden h-9 w-auto max-w-none dark:block" />
        </Link>
        <button
          type="button"
          onClick={() => {
            setAnimate(true);
            setCollapsed(!collapsed);
          }}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "사이드바 펴기" : "사이드바 접기"}
          title={collapsed ? "사이드바 펴기" : "사이드바 접기"}
          className="flex size-8 items-center justify-center rounded-lg text-fg-subtle transition-colors hover:bg-hover hover:text-fg"
        >
          <ChevronIcon collapsed={collapsed} />
        </button>
      </div>

      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg py-2 text-sm font-medium transition-colors ${
                collapsed ? "justify-center px-0" : "px-3"
              } ${
                isActive
                  ? "bg-surface text-fg shadow-[inset_0_0_0_1px_var(--line)] [&>svg]:text-brand"
                  : "text-fg-muted hover:bg-hover hover:text-fg"
              }`}
            >
              {item.icon}
              <span className={collapsed ? "sr-only" : "whitespace-nowrap"}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-line pt-3">
        <ThemeToggle variant="sidebar" collapsed={collapsed} />
      </div>
    </aside>
  );
}
