import { LinkNameEditor } from "@/components/links/LinkNameEditor";
import { formatDateTime } from "@/lib/utils/format";
import type { Link as ShortLink } from "@/types/api";

interface SelectedLinkDetailsProps {
  userId: number;
  link: ShortLink;
  onUpdated: (link: ShortLink) => void;
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-4 shrink-0">
      <path d="M9 3h4v4M13 3 7.5 8.5M11 9.5V12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// 셀렉트 아래에 선택한 링크의 이름 · 원본 전체 · 단축 주소 · 만료를 보여 준다.
// <option> 은 원본 전체를 보여 주기 어려워서 여기서 보여 주고, 이름도 이 자리에서 고친다.
export function SelectedLinkDetails({ userId, link, onUpdated }: SelectedLinkDetailsProps) {
  return (
    <dl className="mt-4 grid w-full max-w-3xl grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-3 px-2 text-lg">
      <dt className="text-base font-medium text-fg-subtle">이름</dt>
      <dd className="min-w-0">
        <LinkNameEditor userId={userId} link={link} onUpdated={onUpdated} />
      </dd>

      <dt className="text-base font-medium text-fg-subtle">원본</dt>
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

      <dt className="text-base font-medium text-fg-subtle">단축</dt>
      <dd className="min-w-0 truncate font-semibold text-fg">{link.shortUrl.replace(/^https?:\/\//, "")}</dd>

      <dt className="text-base font-medium text-fg-subtle">만료</dt>
      <dd className="min-w-0">
        {link.status === "expired" ? (
          <span className="font-semibold text-danger">만료됨{link.expiresAt && ` · ${formatDateTime(link.expiresAt)}`}</span>
        ) : (
          <span className="text-fg-muted">{link.expiresAt ? formatDateTime(link.expiresAt) : "없음"}</span>
        )}
      </dd>
    </dl>
  );
}
