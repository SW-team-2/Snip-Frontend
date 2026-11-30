import Image from "next/image";

import { LinkShortener } from "@/components/links/LinkShortener";

export default function LinksPage() {
  return (
    <section className="relative -m-6 flex min-h-screen overflow-hidden bg-canvas px-5 py-12 text-white sm:px-8 lg:px-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[43%] size-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.045] sm:size-[58rem] lg:size-[74rem]" />
        <div className="absolute left-1/2 top-[43%] size-[65rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.04] sm:size-[82rem] lg:size-[104rem]" />
        <div className="absolute left-1/2 top-[28%] h-[30rem] w-[54rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(54,85,133,0.22),rgba(7,9,12,0)_68%)] blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.018),transparent_32%,transparent_70%,rgba(255,255,255,0.012))]" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center">
        <div className="flex w-full flex-1 -translate-y-4 flex-col items-center justify-center pb-10 pt-4 sm:-translate-y-7 sm:pt-10">
          <h1 className="mb-8 sm:mb-10">
            <Image
              src="/logo-dark.png"
              alt="snip"
              width={640}
              height={211}
              priority
              className="h-20 w-auto sm:h-28 lg:h-32"
            />
          </h1>

          <LinkShortener />
        </div>

        <p className="flex items-center gap-5 pb-2 text-sm font-medium text-fg-muted sm:pb-0 sm:text-base">
          <span className="h-px w-5 bg-fg-subtle" aria-hidden="true" />
          <span>짧은 링크로 연결을 빠르게</span>
          <span className="h-px w-5 bg-fg-subtle" aria-hidden="true" />
        </p>
      </div>
    </section>
  );
}
