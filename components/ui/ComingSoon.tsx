import type { ReactNode } from "react";

// 아직 API 에서 제공하지 않는 지표. 레이아웃은 유지하고 샘플 화면을 흐리게 가린다.
export function ComingSoon({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <div aria-hidden="true" className="pointer-events-none select-none opacity-50 blur-[3px]">
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="rounded-full bg-[#1e1b39] px-5 py-2 text-sm font-semibold text-white shadow-lg dark:bg-white dark:text-[#1e1b39]">
          Coming Soon
        </span>
      </div>
    </div>
  );
}
