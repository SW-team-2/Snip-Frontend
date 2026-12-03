import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
// 본문 글꼴. 화면에 쓰인 글자가 속한 조각만 내려받는 dynamic subset 버전.
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

import { Sidebar } from "@/components/ui/Sidebar";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Snip URL Shortener & Analytics",
  description: "단축 URL 방문 데이터를 확인하고 분석하는 대시보드",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistMono.variable} h-full antialiased`}
      // data-theme 은 아래 스크립트가 hydration 전에 넣으므로 서버 HTML 과 달라도 경고하지 않는다.
      suppressHydrationWarning
    >
      <head>
        {/* 화면을 그리기 전에 저장된 테마(없으면 OS 설정)를 적용해 반대 테마가 깜빡이지 않게 한다. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full">
        <Sidebar />
        {/* 모바일에서는 사이드바가 숨겨지므로 오른쪽 위에 테마 버튼만 띄운다. */}
        <div className="fixed right-4 top-4 z-50 sm:hidden">
          <ThemeToggle variant="floating" />
        </div>
        {/* min-w-0: 사이드바를 펼칠 때 차트(ResponsiveContainer)가 줄어들 수 있게 한다. */}
        <main className="min-w-0 flex-1 p-6">{children}</main>
      </body>
    </html>
  );
}
