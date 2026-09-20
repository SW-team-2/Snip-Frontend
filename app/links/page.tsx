import Image from "next/image";

const ANALYTICS = [
  {
    value: "28.4M",
    label: "총 클릭수",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 19v-5M12 19V9M18 19V4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    value: "12.3K",
    label: "총 방문자수",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M16 19v-1.4c0-2-1.8-3.6-4-3.6H7c-2.2 0-4 1.6-4 3.6V19M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM16 4.2a3.4 3.4 0 0 1 0 6.6M18.5 14.2c1.5.7 2.5 1.9 2.5 3.4V19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    value: "insta 42%",
    label: "유입경로",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
        <path d="M3.8 12h16.4M12 3.5c2.1 2.3 3.2 5.1 3.2 8.5S14.1 18.2 12 20.5C9.9 18.2 8.8 15.4 8.8 12S9.9 5.8 12 3.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
];

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
      <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="2" />
      <path d="m16 16 4.4 4.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function LinksPage() {
  return (
    <section className="relative -m-6 flex min-h-screen overflow-hidden bg-[#07090c] px-5 py-12 text-white sm:px-8 lg:px-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[43%] size-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.045] sm:size-[58rem] lg:size-[74rem]" />
        <div className="absolute left-1/2 top-[43%] size-[65rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.04] sm:size-[82rem] lg:size-[104rem]" />
        <div className="absolute left-1/2 top-[28%] h-[30rem] w-[54rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(54,85,133,0.22),rgba(7,9,12,0)_68%)] blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.018),transparent_32%,transparent_70%,rgba(255,255,255,0.012))]" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center">
        <div className="flex w-full flex-1 -translate-y-4 flex-col items-center justify-center pb-10 pt-4 sm:-translate-y-7 sm:pt-10">
          <div className="mb-3 flex items-center justify-center gap-3 sm:gap-5">
            <Image
              src="/logo.png"
              alt=""
              width={1536}
              height={1536}
              priority
              className="size-16 object-contain sm:size-24 lg:size-28"
            />
            <h1 className="sr-only">snip</h1>
            <div className="relative h-[5.25rem] w-[11rem] overflow-hidden sm:h-[7.5rem] sm:w-[16rem] lg:h-[8.25rem] lg:w-[18rem]" aria-hidden="true">
              <Image
                src="/full_logo.png"
                alt=""
                width={1774}
                height={887}
                priority
                className="absolute -left-[9.6rem] -top-12 h-auto w-[23rem] max-w-none invert mix-blend-screen sm:-left-[14.5rem] sm:-top-[4.5rem] sm:w-[34rem] lg:-left-[16rem] lg:-top-20 lg:w-[38rem]"
              />
            </div>
          </div>

          <form className="mt-8 flex w-full max-w-5xl items-center gap-2 rounded-full border border-white/20 bg-white/[0.045] p-2 pl-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_18px_60px_rgba(0,0,0,0.32)] backdrop-blur-md sm:mt-10 sm:gap-4 sm:pl-7">
            <span className="shrink-0 text-[#89909e]">
              <SearchIcon />
            </span>
            <input
              type="url"
              name="url"
              aria-label="단축할 URL"
              placeholder="단축할 URL을 입력하세요"
              className="h-12 min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-[#858b97] sm:h-14 sm:text-lg"
            />
            <button
              type="button"
              className="h-12 shrink-0 rounded-full bg-[#f5f5f6] px-5 text-sm font-bold text-[#111318] shadow-[0_3px_16px_rgba(255,255,255,0.15)] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-14 sm:px-8 sm:text-base"
            >
              URL 단축하기
            </button>
          </form>

          <div className="mt-8 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {ANALYTICS.map((item) => (
              <article
                key={item.label}
                className="flex min-h-24 items-center gap-4 rounded-2xl border border-white/[0.11] bg-white/[0.025] px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.025),0_12px_30px_rgba(0,0,0,0.16)] backdrop-blur-sm"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#0d1118] text-[#5f82ff]">
                  <span className="size-6">{item.icon}</span>
                </span>
                <span className="min-w-0 text-left">
                  <strong className="block truncate text-xl font-semibold tracking-tight text-[#f0f2f6]">{item.value}</strong>
                  <span className="mt-0.5 block text-sm text-[#9da3af]">{item.label}</span>
                </span>
              </article>
            ))}
          </div>
        </div>

        <p className="flex items-center gap-5 pb-2 text-sm font-medium text-[#8e95a3] sm:pb-0 sm:text-base">
          <span className="h-px w-5 bg-[#747b88]" aria-hidden="true" />
          짧은 링크로 연결을 빠르게
          <span className="h-px w-5 bg-[#747b88]" aria-hidden="true" />
        </p>
      </div>
    </section>
  );
}
