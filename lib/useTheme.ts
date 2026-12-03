"use client";

import { useSyncExternalStore } from "react";

import { CHART_THEMES, THEME_CHANGE_EVENT, THEME_STORAGE_KEY, type ChartTheme, type Theme } from "@/lib/theme";

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(THEME_CHANGE_EVENT, onChange);
}

// 서버에서는 사용자의 테마를 알 수 없어 라이트로 그리고, 브라우저에서 곧바로 실제 테마로 다시 그린다.
function readServerTheme(): Theme {
  return "light";
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // 저장이 막힌 환경: 이번 페이지에서만 유지
  }
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, readTheme, readServerTheme);
}

export function useChartTheme(): ChartTheme {
  return CHART_THEMES[useTheme()];
}
