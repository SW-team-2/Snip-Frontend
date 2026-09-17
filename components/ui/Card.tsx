import type { ReactNode } from "react";

interface CardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Card({ title, children, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-black/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5 ${className}`}
    >
      {title && (
        <h3 className="mb-4 text-sm font-medium text-black/60 dark:text-white/60">
          {title}
        </h3>
      )}
      {children}
    </div>
  );
}
