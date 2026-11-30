import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/AuthProvider';
import { ProfileCard, ProfileCardSkeleton } from '@/features/discovery/ProfileCard';
import { useReactivate } from '@/features/settings/accountApi';
import { api } from '@/lib/apiClient';
import { useErrorMessage } from '@/lib/errors';
import { qk } from '@/lib/queryKeys';
import type { DashboardSummaryDto, ProfileCardDto } from '@/shared';

const dashboardApi = { summary: () => api<DashboardSummaryDto>('/dashboard') };

export function DashboardPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const toMessage = useErrorMessage();
  const reactivate = useReactivate();
  const { data, isPending, error, refetch, isRefetching } = useQuery({ queryKey: qk.dashboard, queryFn: dashboardApi.summary });
  if (!user) return null;

  const deactivated = user.status === 'DEACTIVATED';

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-brand-900">{t('dashboard.welcome', { name: user.fullName })}</h1>
        <p className="text-muted">{t('dashboard.subtitle')}</p>
      </header>

      {deactivated && (
        <Alert tone="warning" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>
            <strong className="block">{t('dashboard.deactivatedTitle')}</strong>
            {t('dashboard.deactivatedBody')}
            {reactivate.isError && <span className="mt-1 block text-red-700">{toMessage(reactivate.error)}</span>}
          </span>
          <Button onClick={() => reactivate.mutate()} loading={reactivate.isPending} className="shrink-0">
            {t('settings.reactivate')}
          </Button>
        </Alert>
      )}

      {isPending ? (
        <div className="space-y-6" role="status" aria-label={t('common.loading')}>
          <Skeleton className="h-28 w-full" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <ProfileCardSkeleton key={i} />
            ))}
          </div>
        </div>
      ) : error || !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isRefetching} />
      ) : (
        <>
          <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
            <ProgressBar value={data.completion.percent} label={t('dashboard.profileCompletion')} className="flex-1" />
            {data.completion.percent < 100 ? (
              <Link
                to="/complete-profile"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-800 px-5 font-semibold text-white hover:bg-brand-900"
              >
                {t('dashboard.completeProfileCta')}
              </Link>
            ) : (
              <Link to="/profile" className="font-semibold text-brand-800 hover:underline">
                {t('dashboard.viewProfile')}
              </Link>
            )}
          </Card>
          {!data.completion.isSearchable && !deactivated && <Alert tone="info">{t('wizard.notSearchable')}</Alert>}

          <section aria-labelledby="counts-heading">
            <h2 id="counts-heading" className="sr-only">
              {t('dashboard.activity')}
            </h2>
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-5">
              <CountTile to="/requests?tab=received&status=PENDING" value={data.counts.receivedPending} label={t('dashboard.counts.receivedPending')} highlight />
              <CountTile to="/requests?tab=sent&status=PENDING" value={data.counts.sentPending} label={t('dashboard.counts.sentPending')} />
              <CountTile to="/requests?tab=received&status=APPROVED" value={data.counts.grantedByMe} label={t('dashboard.counts.grantedByMe')} />
              <CountTile to="/requests?tab=sent&status=APPROVED" value={data.counts.grantedToMe} label={t('dashboard.counts.grantedToMe')} />
              <CountTile to="/notifications" value={data.counts.unreadNotifications} label={t('dashboard.counts.unreadNotifications')} />
            </ul>
          </section>

          <ProfileRow title={t('dashboard.suggested')} profiles={data.suggested} empty={t('dashboard.suggestedEmpty')} />
          <ProfileRow title={t('dashboard.recent')} profiles={data.recent} empty={t('dashboard.recentEmpty')} />
        </>
      )}
    </div>
  );
}

function CountTile({ to, value, label, highlight }: { to: string; value: number; label: string; highlight?: boolean }) {
  return (
    <li>
      <Link
        to={to}
        className="flex h-full flex-col justify-between gap-2 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-brand-100 transition-shadow hover:shadow-md"
      >
        <span className={highlight && value > 0 ? 'font-display text-3xl font-bold text-brand-700' : 'font-display text-3xl font-bold text-ink'}>
          {value}
        </span>
        <span className="text-sm text-muted">{label}</span>
      </Link>
    </li>
  );
}

function ProfileRow({ title, profiles, empty }: { title: string; profiles: ProfileCardDto[]; empty: ReactNode }) {
  const { t } = useTranslation();
  const id = `row-${title.replace(/\s+/g, '-')}`;
  return (
    <section aria-labelledby={id} className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <h2 id={id} className="font-display text-2xl font-bold text-brand-900">
          {title}
        </h2>
        <Link to="/search" className="text-sm font-semibold text-brand-800 hover:underline">
          {t('dashboard.seeAll')} →
        </Link>
      </div>
      {profiles.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-center text-muted ring-1 ring-brand-100">{empty}</p>
      ) : (
        <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 xl:grid-cols-4">
          {profiles.map((p) => (
            <div key={p.userId} className="w-64 shrink-0 snap-start sm:w-auto">
              <ProfileCard profile={p} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
