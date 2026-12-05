import { LinkNameEditor } from "@/components/links/LinkNameEditor";
import type { Link as ShortLink } from "@/types/api";

interface SelectedLinkDetailsProps {
  userId: number;
  link: ShortLink;
  onUpdated: (link: ShortLink) => void;
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5 shrink-0">
      <path d="M9 3h4v4M13 3 7.5 8.5M11 9.5V12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// 셀렉트 아래에 선택한 링크의 별명 · 원본 전체 · 단축 주소를 보여 준다.
// <option> 은 원본 전체를 보여 주기 어려워서 여기서 보여 주고, 별명도 이 자리에서 고친다.
export function SelectedLinkDetails({ userId, link, onUpdated }: SelectedLinkDetailsProps) {
  return (
    <dl className="mt-3 grid w-full max-w-xl grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 px-2 text-sm">
      <dt className="text-fg-subtle">별명</dt>
      <dd className="min-w-0">
        <LinkNameEditor userId={userId} link={link} onUpdated={onUpdated} />
      </dd>

      <dt className="text-fg-subtle">원본</dt>
      <dd className="min-w-0">
        <a
          href={link.originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={link.originalUrl}
          className="flex min-w-0 items-center gap-1.5 text-fg-muted transition-colors hover:text-fg"
        >
          <span className="truncate">{link.originalUrl}</span>
          <ExternalIcon />
        </a>
      </dd>

      <dt className="text-fg-subtle">단축</dt>
      <dd className="min-w-0 truncate text-fg-muted">{link.shortUrl.replace(/^https?:\/\//, "")}</dd>
    </dl>
  );
}
