// app/globals.css 의 디자인 토큰과 같은 값.
// Recharts 는 색을 SVG 속성으로 넣기 때문에 CSS 변수(var(--x))를 쓸 수 없어 JS 상수로 둔다.
export const THEME = {
  canvas: "#07090c",
  surfaceRaised: "#151922",
  line: "rgba(255, 255, 255, 0.09)",
  grid: "rgba(255, 255, 255, 0.08)",
  fg: "#f0f2f6",
  fgMuted: "#9da3af",
  accent: "#5f82ff",
  accentDeep: "#3d63f0",
  accentSoft: "rgba(95, 130, 255, 0.08)",
} as const;
