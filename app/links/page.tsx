import Image from "next/image";

import { LinkShortener } from "@/components/links/LinkShortener";

// 하단 안내: 서비스가 하는 일을 세 단계로 보여 준다.
const STEPS = [
  { no: "01", title: "짧게 줄이기", description: "긴 URL을 붙여 넣으면 바로 짧은 주소가 만들어져요." },
  { no: "02", title: "어디든 공유하기", description: "SNS · 메신저 · 문서 어디에 붙여도 깔끔하게 보여요." },
  { no: "03", title: "반응 확인하기", description: "유입 경로 · 방문 시간대 · 기기별 통계를 한눈에 봐요." },
];

export default function LinksPage() {
  return (
    <section className="relative -m-6 flex min-h-screen overflow-hidden px-5 py-12 sm:px-8 lg:px-12">
      {/* 배경 장식: 아주 옅은 동심원 두 개만 둔다. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[28%] hidden h-[30rem] w-[54rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(107,140,255,0.16),transparent_68%)] blur-3xl dark:block" />
        <div className="absolute left-1/2 top-[43%] size-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-fg/5 sm:size-[58rem] lg:size-[74rem]" />
        <div className="absolute left-1/2 top-[43%] size-[65rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-fg/[0.035] sm:size-[82rem] lg:size-[104rem]" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center">
        <div className="flex w-full flex-1 -translate-y-4 flex-col items-center justify-center pb-10 pt-4 sm:-translate-y-7 sm:pt-10">
          <p className="mb-6 text-lg font-semibold text-fg-subtle">URL Shortener &amp; Analytics</p>
          <h1 className="mb-6 sm:mb-8">
            <Image
              src="/logo-light.png"
              alt="snip"
              width={640}
              height={211}
              priority
              className="h-20 w-auto sm:h-28 lg:h-32 dark:hidden"
            />
            <Image
              src="/logo-dark.png"
              alt="snip"
              width={640}
              height={211}
              priority
              className="hidden h-20 w-auto sm:h-28 lg:h-32 dark:block"
            />
          </h1>
          <p className="text-center text-2xl font-semibold leading-snug tracking-tight text-fg-muted sm:text-3xl">
            Shorter links, clearer insight.
          </p>

          <LinkShortener />
        </div>

        <ol className="grid w-full max-w-5xl grid-cols-1 border-t border-line text-left sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className={`flex gap-4 px-2 py-6 sm:px-8 sm:py-8 ${index > 0 ? "border-t border-line sm:border-l sm:border-t-0" : ""}`}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-bold tabular-nums text-brand">
                {step.no}
              </span>
              <div>
                <p className="text-base font-semibold tracking-tight text-fg">{step.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-fg-muted">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
