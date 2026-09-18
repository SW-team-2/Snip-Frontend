export default function LinksPage() {
  return (
    <section className="flex min-h-[calc(100vh-3rem)] items-center justify-center px-4">
      <div className="w-full max-w-4xl -translate-y-8 text-center">
        <h1 className="mb-12 text-7xl font-bold tracking-tight sm:text-9xl">SNIP</h1>

        <div className="flex h-16 items-center gap-3 rounded-full border border-black/15 bg-white p-2 pl-5 shadow-sm transition-shadow hover:shadow-md focus-within:shadow-md dark:border-white/20 dark:bg-white/5">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 shrink-0 text-black/45 dark:text-white/50"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m16 16 5 5" />
          </svg>
          <input
            type="url"
            aria-label="단축할 URL"
            placeholder="단축할 URL을 입력하세요"
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-black/40 dark:placeholder:text-white/40"
          />
          <button
            type="button"
            className="shrink-0 rounded-full bg-black px-5 py-3 text-sm font-medium text-white dark:bg-white dark:text-black"
          >
            URL 단축하기
          </button>
        </div>
      </div>
    </section>
  );
}
