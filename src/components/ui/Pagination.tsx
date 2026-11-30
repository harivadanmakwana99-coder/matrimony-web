import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { pageCount, pageWindow } from '@/lib/pagination';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, pageSize, total, onChange }: PaginationProps) {
  const { t } = useTranslation();
  const pages = pageCount(total, pageSize);
  if (pages <= 1) return null;
  const btn = 'inline-flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-semibold';
  return (
    <nav aria-label={t('pagination.label')} className="flex flex-wrap items-center justify-center gap-1">
      <button
        type="button"
        className={clsx(btn, 'text-brand-800 hover:bg-brand-50 disabled:opacity-40')}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        ‹ {t('pagination.previous')}
      </button>
      {pageWindow(page, pages).map((p, i) =>
        p === 'ellipsis' ? (
          <span key={`e${i}`} className="px-2 text-muted" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            aria-current={p === page ? 'page' : undefined}
            aria-label={t('pagination.page', { page: p })}
            onClick={() => onChange(p)}
            className={clsx(btn, p === page ? 'bg-brand-800 text-white' : 'text-ink hover:bg-brand-50')}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        className={clsx(btn, 'text-brand-800 hover:bg-brand-50 disabled:opacity-40')}
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        {t('pagination.next')} ›
      </button>
    </nav>
  );
}
