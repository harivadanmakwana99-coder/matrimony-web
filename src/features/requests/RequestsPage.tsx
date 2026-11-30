import { keepPreviousData, useQuery } from '@tanstack/react-query';
import clsx from 'clsx';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs } from '@/components/ui/Tabs';
import { Avatar } from '@/features/discovery/Avatar';
import { useEnumLabel } from '@/lib/enums';
import { useErrorMessage } from '@/lib/errors';
import { formatDateTime, formatHeight } from '@/lib/format';
import { qk } from '@/lib/queryKeys';
import { ACCESS_REQUEST_STATUSES, LIMITS, type AccessRequestDto, type AccessRequestStatus } from '@/shared';
import { requestsApi, useRequestAction, type RequestAction, type RequestDirection } from './requestsApi';

export const statusTone: Record<AccessRequestStatus, BadgeTone> = {
  PENDING: 'warning',
  APPROVED: 'success',
  REJECTED: 'danger',
  CANCELLED: 'neutral',
  REVOKED: 'neutral',
};

const isStatus = (v: string | null): v is AccessRequestStatus => !!v && (ACCESS_REQUEST_STATUSES as readonly string[]).includes(v);

/** Which actions are available for a request from this side. */
export function availableActions(direction: RequestDirection, status: AccessRequestStatus): RequestAction[] {
  if (direction === 'received') {
    if (status === 'PENDING') return ['approve', 'reject'];
    if (status === 'APPROVED') return ['revoke'];
    return [];
  }
  return status === 'PENDING' ? ['cancel'] : [];
}

export function RequestsPage() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const tab: RequestDirection = params.get('tab') === 'sent' ? 'sent' : 'received';
  const statusParam = params.get('status');
  const status = isStatus(statusParam) ? statusParam : undefined;
  const page = Math.max(1, Number(params.get('page')) || 1);

  const setQuery = (next: { tab?: RequestDirection; status?: AccessRequestStatus; page?: number }) => {
    const p = new URLSearchParams();
    p.set('tab', next.tab ?? tab);
    if (next.status) p.set('status', next.status);
    if (next.page && next.page > 1) p.set('page', String(next.page));
    setParams(p);
  };

  const listParams = { page, pageSize: LIMITS.pageSize.default, status };
  const { data, isPending, isFetching, error, refetch } = useQuery({
    queryKey: qk.requestList(tab, listParams),
    queryFn: () => requestsApi.list(tab, listParams),
    placeholderData: keepPreviousData,
  });

  const chip = (value: AccessRequestStatus | undefined, text: string) => {
    const active = status === value;
    return (
      <button
        key={value ?? 'all'}
        type="button"
        aria-pressed={active}
        onClick={() => setQuery({ status: value, page: 1 })}
        className={clsx(
          'rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition-colors',
          active ? 'bg-brand-800 text-white ring-brand-800' : 'bg-white text-ink ring-brand-200 hover:bg-brand-50',
        )}
      >
        {text}
      </button>
    );
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl font-bold text-brand-900">{t('requests.title')}</h1>
        <p className="text-muted">{t('requests.subtitle')}</p>
      </header>

      <Tabs
        label={t('requests.title')}
        idPrefix="requests"
        value={tab}
        onChange={(v) => setQuery({ tab: v, status, page: 1 })}
        items={[
          { value: 'received', label: t('requests.received') },
          { value: 'sent', label: t('requests.sent') },
        ]}
      />

      <div id="requests-panel" role="tabpanel" aria-labelledby={`requests-tab-${tab}`} className="space-y-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('requests.filterByStatus')}>
          {chip(undefined, t('requests.all'))}
          {ACCESS_REQUEST_STATUSES.map((s) => chip(s, t(`enums.AccessRequestStatus.${s}`)))}
        </div>

        {error && !data ? (
          <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
        ) : isPending ? (
          <div className="space-y-4" role="status" aria-label={t('common.loading')}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : data && data.items.length === 0 ? (
          <EmptyState
            title={t(tab === 'received' ? 'requests.emptyReceivedTitle' : 'requests.emptySentTitle')}
            body={t(tab === 'received' ? 'requests.emptyReceivedBody' : 'requests.emptySentBody')}
            action={
              tab === 'sent' ? (
                <Link to="/search" className="inline-flex h-11 items-center rounded-xl bg-brand-800 px-5 font-semibold text-white hover:bg-brand-900">
                  {t('requests.findProfiles')}
                </Link>
              ) : undefined
            }
          />
        ) : data ? (
          <>
            <ul className={clsx('space-y-4', isFetching && 'opacity-70')}>
              {data.items.map((r) => (
                <RequestItem key={r.id} request={r} direction={tab} />
              ))}
            </ul>
            <Pagination page={page} pageSize={data.meta.pageSize} total={data.meta.total} onChange={(p) => setQuery({ status, page: p })} />
          </>
        ) : null}
      </div>
    </div>
  );
}

const ACTION_STYLE: Record<RequestAction, { variant: 'primary' | 'secondary'; danger?: boolean }> = {
  approve: { variant: 'primary' },
  reject: { variant: 'secondary', danger: true },
  revoke: { variant: 'secondary', danger: true },
  cancel: { variant: 'secondary' },
};

function RequestItem({ request: r, direction }: { request: AccessRequestDto; direction: RequestDirection }) {
  const { t, i18n } = useTranslation();
  const label = useEnumLabel();
  const toMessage = useErrorMessage();
  const lang = i18n.resolvedLanguage ?? 'gu';
  const [pending, setPending] = useState<RequestAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const action = useRequestAction();
  const c = r.counterpart;
  const name = c?.displayName ?? t('requests.unavailableMember');

  const run = async () => {
    if (!pending) return;
    setError(null);
    try {
      await action.mutateAsync({ id: r.id, action: pending, counterpartId: c?.userId });
      setPending(null);
    } catch (err) {
      setPending(null);
      setError(toMessage(err));
    }
  };

  const actions = availableActions(direction, r.status);
  const timeline = [
    { key: 'createdAt', at: r.createdAt },
    { key: 'respondedAt', at: r.respondedAt },
    { key: 'cancelledAt', at: r.cancelledAt },
    { key: 'revokedAt', at: r.revokedAt },
  ].filter((x) => x.at);

  return (
    <li className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-brand-100 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Avatar name={name} photoUrl={c?.photoUrl ?? null} className="size-16 text-xl" />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {c ? (
              <Link to={`/profiles/${encodeURIComponent(c.userId)}`} className="text-lg font-bold text-ink hover:text-brand-800 hover:underline">
                {c.displayName}
              </Link>
            ) : (
              <span className="text-lg font-bold text-muted">{name}</span>
            )}
            {c?.isVerified && <Badge tone="success">✓ {t('profileCard.verified')}</Badge>}
            <Badge tone={statusTone[r.status]}>{label('AccessRequestStatus', r.status)}</Badge>
          </div>
          {c && (
            <p className="text-sm text-muted">
              {t('profile.ageYears', { age: c.age })} · {formatHeight(c.heightCm)} · {[c.city, c.state].filter(Boolean).join(', ')}
              {c.profession && <> · {label('Profession', c.profession)}</>}
            </p>
          )}
          {r.message && (
            <blockquote className="mt-2 whitespace-pre-line rounded-xl bg-brand-50/60 px-3 py-2 text-sm text-ink">
              <span className="sr-only">{t('requests.message')}: </span>“{r.message}”
            </blockquote>
          )}
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-muted">
            {timeline.map((x) => (
              <li key={x.key}>
                {t(`requests.timeline.${x.key}`)}: <time dateTime={x.at!}>{formatDateTime(x.at, lang)}</time>
              </li>
            ))}
          </ul>
          {error && <Alert tone="error" className="mt-2">{error}</Alert>}
        </div>
        {(actions.length > 0 || (direction === 'sent' && r.status === 'APPROVED' && c)) && (
          <div className="flex flex-wrap gap-2 sm:flex-col sm:items-stretch">
            {direction === 'sent' && r.status === 'APPROVED' && c && (
              <Link
                to={`/biodata/${encodeURIComponent(c.userId)}`}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-800 px-5 font-semibold text-white hover:bg-brand-900"
              >
                {t('access.viewBiodata')}
              </Link>
            )}
            {actions.map((a) => (
              <Button
                key={a}
                variant={ACTION_STYLE[a].variant}
                className={ACTION_STYLE[a].danger ? 'text-red-700' : undefined}
                onClick={() => setPending(a)}
                aria-haspopup="dialog"
              >
                {t(`requests.actions.${a}`)}
              </Button>
            ))}
          </div>
        )}
      </div>
      <ConfirmDialog
        open={!!pending}
        onClose={() => setPending(null)}
        onConfirm={() => void run()}
        loading={action.isPending}
        danger={!!pending && !!ACTION_STYLE[pending].danger}
        title={pending ? t(`requests.confirm.${pending}Title`) : ''}
        body={pending ? t(`requests.confirm.${pending}Body`, { name }) : undefined}
        confirmLabel={pending ? t(`requests.actions.${pending}`) : ''}
      />
    </li>
  );
}
