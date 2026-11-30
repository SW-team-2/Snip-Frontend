import type { ReactNode } from "react";

interface CardProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Card({ title, subtitle, actions, children, className = "" }: CardProps) {
  return (
    <div className={`rounded-xl border border-line bg-surface p-5 ${className}`}>
      {(title || subtitle || actions) && (
        <div className="mb-4 flex items-start justify-between">
          <div>
            {subtitle && <p className="text-sm text-fg-subtle">{subtitle}</p>}
            {title && <h3 className="text-lg font-bold text-fg">{title}</h3>}
          </div>
          {actions && <div>{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
