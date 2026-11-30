import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { Sidebar } from "@/components/ui/Sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full">
        <Sidebar />
        {/* min-w-0: 사이드바를 펼칠 때 차트(ResponsiveContainer)가 줄어들 수 있게 한다. */}
        <main className="min-w-0 flex-1 p-6">{children}</main>
      </body>
    </html>
  );
}
