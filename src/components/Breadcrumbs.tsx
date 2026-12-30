import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { LocaleCode } from '../types/baking';

interface BreadcrumbItem {
  name: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  dir: 'ltr' | 'rtl';
  onNavigate: (path: string) => void;
  locale: LocaleCode;
}

export function Breadcrumbs({ items, dir, onNavigate }: BreadcrumbsProps) {
  const Sep = dir === 'rtl' ? ChevronLeft : ChevronRight;
  return (
    <nav aria-label="Breadcrumb" className="no-print embed-hide mb-5 text-xs text-slate-500">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.name}-${idx}`} className="flex items-center gap-1.5">
              {item.href && !isLast ? (
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.href!);
                  }}
                  className="hover:text-amber-700 hover:underline transition-colors"
                >
                  {item.name}
                </a>
              ) : (
                <span className={isLast ? 'font-medium text-slate-800' : ''}>{item.name}</span>
              )}
              {!isLast && <Sep className="h-3 w-3 text-slate-400 shrink-0" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
