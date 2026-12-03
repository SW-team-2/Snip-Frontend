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
    <div className={`panel rounded-xl p-6 sm:p-7 ${className}`}>
      {(title || subtitle || actions) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {subtitle && <p className="eyebrow">{subtitle}</p>}
            {title && <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-fg">{title}</h3>}
          </div>
          {actions && <div>{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
