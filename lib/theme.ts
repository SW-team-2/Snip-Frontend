/*
 * 라이트 / 다크 테마
 * - 화면 색은 app/globals.css 의 CSS 변수로 정하고, <html data-theme="light|dark"> 로 전환한다.
 * - Recharts 는 색을 SVG 속성으로 넣어 CSS 변수를 쓸 수 없으므로, 차트 색만 여기 JS 값으로 둔다.
 *   (globals.css 의 같은 이름 토큰과 값을 맞춘다)
 * - 선택 · 저장 훅은 lib/useTheme.ts 에 있다 (서버 컴포넌트인 layout 이 이 파일을 쓰므로 분리).
 * - 선택한 테마는 브라우저에 저장한다. 저장값이 없으면 OS 설정을 따른다.
 *   첫 화면 깜빡임을 막는 초기 적용은 app/layout.tsx 의 THEME_INIT_SCRIPT 가 한다.
 */

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "snip:theme";
export const THEME_CHANGE_EVENT = "snip:theme-change";

export const CHART_THEMES = {
  light: {
    surface: "#ffffff",
    line: "#e3e3e3",
    grid: "#ebebeb",
    fg: "#303030",
    fgMuted: "#616161",
    bar: "#005bd3",
    positive: "#29845a",
    negative: "#c70a24",
    cursor: "rgba(0, 91, 211, 0.06)",
    tooltipShadow: "0 4px 12px rgba(26, 26, 26, 0.12)",
    // 여러 항목을 구분하는 색 (Polaris 계열): 파랑 · 청록 · 보라 · 초록 · 주황 · 연파랑 · 회색
    series: ["#005bd3", "#1fa3a8", "#8051ff", "#29845a", "#e8762c", "#7fb3f5", "#8a8a8a"],
    others: "#d4d4d4",
  },
  dark: {
    surface: "#1b2130",
    line: "rgba(148, 163, 200, 0.2)",
    grid: "rgba(148, 163, 200, 0.09)",
    fg: "#eef1f7",
    fgMuted: "#a1a9ba",
    bar: "#6b8cff",
    positive: "#34d399",
    negative: "#fb7185",
    cursor: "rgba(107, 140, 255, 0.08)",
    tooltipShadow: "0 12px 32px rgba(0, 0, 0, 0.45)",
    series: ["#6b8cff", "#c6d2fd", "#9b7bff", "#5fd4c4", "#e0c6fd", "#8aa4ff", "#f0b67f"],
    others: "#4b5366",
  },
} as const;

export type ChartTheme = (typeof CHART_THEMES)[Theme];

// <head> 에서 화면을 그리기 전에 실행한다. 저장값 → OS 설정 순으로 테마를 정한다.
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="light"}})();`;
