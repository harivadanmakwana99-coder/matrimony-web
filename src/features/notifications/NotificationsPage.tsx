import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { useErrorMessage } from '@/lib/errors';
import { formatDateTime, formatRelative } from '@/lib/format';
import { qk } from '@/lib/queryKeys';
import { LIMITS, type NotificationDto } from '@/shared';
import { notificationLink } from './notificationLink';
import { notificationsApi } from './notificationsApi';

export function NotificationsPage() {
  const { t, i18n } = useTranslation();
  const toMessage = useErrorMessage();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const unreadOnly = params.get('unread') === '1';
  const lang = i18n.resolvedLanguage ?? 'gu';

  const listParams = { page, pageSize: LIMITS.pageSize.default, unreadOnly };
  const { data, isPending, isFetching, error, refetch } = useQuery({
    queryKey: qk.notificationList(listParams),
    queryFn: () => notificationsApi.list(listParams),
    placeholderData: keepPreviousData,
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: qk.notifications });
    void queryClient.invalidateQueries({ queryKey: qk.dashboard });
  };
  const markRead = useMutation({ mutationFn: notificationsApi.markRead, onSuccess: refresh });
  const markAll = useMutation({ mutationFn: notificationsApi.markAllRead, onSuccess: refresh });

  const open = (n: NotificationDto) => {
    if (!n.readAt) markRead.mutate(n.id);
    navigate(notificationLink(n));
  };

  const setQuery = (next: { page?: number; unread?: boolean }) => {
    const p = new URLSearchParams();
    if (next.unread ?? unreadOnly) p.set('unread', '1');
    if (next.page && next.page > 1) p.set('page', String(next.page));
    setParams(p);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-900">{t('notifications.title')}</h1>
          <p className="text-muted">{t('notifications.subtitle')}</p>
        </div>
        <Button variant="secondary" onClick={() => markAll.mutate()} loading={markAll.isPending}>
          {t('notifications.markAllRead')}
        </Button>
      </header>

      <div className="flex gap-2" role="group" aria-label={t('notifications.filter')}>
        {[false, true].map((u) => (
          <button
            key={String(u)}
            type="button"
            aria-pressed={unreadOnly === u}
            onClick={() => setQuery({ unread: u, page: 1 })}
            className={clsx(
              'rounded-full px-3 py-1.5 text-sm font-semibold ring-1',
              unreadOnly === u ? 'bg-brand-800 text-white ring-brand-800' : 'bg-white ring-brand-200 hover:bg-brand-50',
            )}
          >
            {u ? t('notifications.unreadOnly') : t('notifications.all')}
          </button>
        ))}
      </div>

      {markAll.isError && <Alert tone="error">{toMessage(markAll.error)}</Alert>}

      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
      ) : isPending ? (
        <div className="space-y-3" role="status" aria-label={t('common.loading')}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : data && data.items.length === 0 ? (
        <EmptyState title={t('notifications.emptyTitle')} body={t('notifications.emptyBody')} />
      ) : data ? (
        <>
          <ul className="divide-y divide-brand-100 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-brand-100">
            {data.items.map((n) => {
              const unread = !n.readAt;
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => open(n)}
                    className={clsx(
                      'flex w-full items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-brand-50/70 sm:px-5',
                      unread && 'bg-gold-50/60',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={clsx('mt-2 size-2.5 shrink-0 rounded-full', unread ? 'bg-brand-700' : 'bg-transparent')}
                    />
                    <span className="min-w-0 flex-1">
                      <span className={clsx('block', unread ? 'font-bold text-ink' : 'text-ink')}>
                        {unread && <span className="sr-only">{t('notifications.unread')}: </span>}
                        {t(`notifications.messages.${n.type}`, {
                          name: n.actor?.displayName ?? t('notifications.someone'),
                          defaultValue: t(`enums.NotificationType.${n.type}`),
                        })}
                      </span>
                      <time dateTime={n.createdAt} title={formatDateTime(n.createdAt, lang)} className="text-sm text-muted">
                        {formatRelative(n.createdAt, lang)}
                      </time>
                    </span>
                    <span aria-hidden="true" className="self-center text-muted">
                      ›
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <Pagination page={page} pageSize={data.meta.pageSize} total={data.meta.total} onChange={(p) => setQuery({ page: p })} />
        </>
      ) : null}
    </div>
  );
}
