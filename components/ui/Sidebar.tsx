"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/links", label: "단축링크" },
  { href: "/dashboard", label: "대시보드" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 shrink-0 border-r border-line p-4 sm:block">
      <div className="mb-6 mt-2 px-3">
        <Image src="/logo-dark.png" alt="Snip" width={640} height={211} priority className="h-9 w-auto" />
      </div>
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive ? "bg-accent/15 text-accent-hover" : "text-fg-muted hover:bg-white/5 hover:text-fg"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
