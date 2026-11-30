import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { ApiError } from '@/lib/apiClient';
import { qk } from '@/lib/queryKeys';
import { PROFILE_SORTS } from '@/shared';
import { BasicInfoPrompt } from './BasicInfoPrompt';
import { discoveryApi } from './discoveryApi';
import { ProfileCard, ProfileCardSkeleton, ProfileGrid } from './ProfileCard';
import { SearchFilters } from './SearchFilters';
import { activeFilterCount, parseSearchParams, toApiQuery, toSearchParams, type SearchState } from './searchParams';

export function SearchPage() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const state = parseSearchParams(params);
  const query = toApiQuery(state);

  const { data, isPending, isFetching, isPlaceholderData, error, refetch } = useQuery({
    queryKey: qk.search(query),
    queryFn: () => discoveryApi.search(query),
    placeholderData: keepPreviousData,
  });

  const update = (next: Partial<SearchState>) => {
    setParams(toSearchParams(next));
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };
  const applyFilters = (filters: Partial<SearchState>) => {
    update({ ...filters, sort: state.sort, page: 1 });
    setDrawerOpen(false);
  };
  const filterCount = activeFilterCount(state);
  const filtersKey = params.toString(); // remount filters when the URL changes (back/forward)

  const sortOptions = PROFILE_SORTS.map((s) => ({ value: s, label: t(`search.sort.${s}`) }));

  const basicRequired = error instanceof ApiError && error.code === 'BASIC_INFO_REQUIRED';

  return (
    <div className="space-y-6">
      {/* Title, result count and sort share one header row, so the results grid
          and the filter panel below start on the same line. */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold text-brand-900">{t('search.title')}</h1>
          <p className="text-muted">{t('search.subtitle')}</p>
          <h2 id="results-heading" className="mt-2 text-sm font-semibold text-brand-800" aria-live="polite">
            {data ? t('search.resultCount', { count: data.meta.total }) : '\u00a0'}
          </h2>
        </div>
        <div className="flex w-full items-end gap-3 sm:w-auto">
          <Button variant="secondary" className="lg:hidden" onClick={() => setDrawerOpen(true)} aria-haspopup="dialog">
            ☰ {t('search.filters')}
            {filterCount > 0 && <span className="rounded-full bg-brand-800 px-2 text-xs text-white">{filterCount}</span>}
          </Button>
          <div className="min-w-0 flex-1 sm:w-52 sm:flex-none">
            <Select
              label={t('search.sortBy')}
              options={sortOptions}
              value={state.sort}
              onChange={(e) => update({ ...state, sort: e.target.value as SearchState['sort'], page: 1 })}
            />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          {/* Full height (no inner scroll box): with hidden scrollbars a clipped panel looked cut off. */}
          <Card className="p-5 sm:p-5">
            <h2 className="mb-4 text-lg font-bold">{t('search.filters')}</h2>
            <SearchFilters key={filtersKey} value={state} onApply={applyFilters} idPrefix="sidebar" />
          </Card>
        </aside>

        <section aria-labelledby="results-heading" className="min-w-0 space-y-5">
          {basicRequired ? (
            <BasicInfoPrompt />
          ) : error && !data ? (
            <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
          ) : isPending ? (
            <ProfileGrid>
              {Array.from({ length: 6 }, (_, i) => (
                <ProfileCardSkeleton key={i} />
              ))}
            </ProfileGrid>
          ) : data && data.items.length === 0 ? (
            <EmptyState
              title={t('search.emptyTitle')}
              body={t('search.emptyBody')}
              action={
                filterCount > 0 ? (
                  <Button variant="secondary" onClick={() => applyFilters({})}>
                    {t('search.reset')}
                  </Button>
                ) : undefined
              }
            />
          ) : data ? (
            <>
              <div aria-busy={isPlaceholderData && isFetching} className={isPlaceholderData && isFetching ? 'opacity-60 transition-opacity' : undefined}>
                <ProfileGrid>
                  {data.items.map((p) => (
                    <ProfileCard key={p.userId} profile={p} />
                  ))}
                </ProfileGrid>
              </div>
              <Pagination
                page={state.page}
                pageSize={data.meta.pageSize}
                total={data.meta.total}
                onChange={(page) => update({ ...state, page })}
              />
            </>
          ) : null}
        </section>
      </div>

      <Dialog open={drawerOpen} onClose={() => setDrawerOpen(false)} title={t('search.filters')} variant="drawer">
        <SearchFilters key={filtersKey} value={state} onApply={applyFilters} idPrefix="drawer" />
      </Dialog>
    </div>
  );
}
