import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DetailList } from '@/components/ui/DetailList';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { Avatar } from '@/features/discovery/Avatar';
import { ProfileSections } from '@/features/profile/ProfileSections';
import { ApiError } from '@/lib/apiClient';
import { useErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { downloadSignedUrl, openSignedUrl } from '@/lib/openUrl';
import { qk } from '@/lib/queryKeys';
import { biodataApi } from './biodataApi';

export function BiodataPage() {
  const { t, i18n } = useTranslation();
  const toMessage = useErrorMessage();
  const { ownerId = '' } = useParams();
  const [busy, setBusy] = useState<'inline' | 'attachment' | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
  const { data, isPending, error, refetch, isRefetching } = useQuery({
    queryKey: qk.biodata(ownerId),
    queryFn: () => biodataApi.view(ownerId),
    enabled: !!ownerId,
    // Grants can be revoked at any time: always re-check when opened.
    staleTime: 0,
  });

  const openDoc = async (disposition: 'inline' | 'attachment') => {
    setDocError(null);
    setBusy(disposition);
    try {
      const fetchUrl = () => biodataApi.documentUrl(ownerId, disposition);
      if (disposition === 'inline') await openSignedUrl(fetchUrl);
      else await downloadSignedUrl(fetchUrl);
    } catch (err) {
      setDocError(toMessage(err));
    } finally {
      setBusy(null);
    }
  };

  if (isPending) {
    return (
      <div className="space-y-6" role="status" aria-label={t('common.loading')}>
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }
  if (error instanceof ApiError && (error.code === 'ACCESS_DENIED' || error.status === 403 || error.status === 404)) {
    return (
      <EmptyState
        title={t('biodata.deniedTitle')}
        body={t('biodata.deniedBody')}
        action={
          <Link
            to={`/profiles/${encodeURIComponent(ownerId)}`}
            className="inline-flex h-11 items-center rounded-xl bg-brand-800 px-5 font-semibold text-white hover:bg-brand-900"
          >
            {t('biodata.viewProfile')}
          </Link>
        }
      />
    );
  }
  if (error || !data) return <ErrorState error={error} onRetry={() => void refetch()} retrying={isRefetching} />;

  const p = data.profile;
  const lang = i18n.resolvedLanguage ?? 'gu';
  const hasContact = data.contact.mobile !== null || data.contact.email !== null;

  return (
    <div className="space-y-6">
      <Link to={`/profiles/${encodeURIComponent(ownerId)}`} className="inline-block text-sm font-semibold text-brand-800 hover:underline">
        ← {t('biodata.viewProfile')}
      </Link>

      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={p.displayName} photoUrl={p.photoUrl} className="size-24 text-3xl" />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold text-brand-900">{t('biodata.title', { name: p.displayName })}</h1>
              {p.isVerified && <Badge tone="success">✓ {t('profileCard.verified')}</Badge>}
            </div>
            {data.grantedAt && <p className="text-sm text-muted">{t('biodata.grantedAt', { date: formatDate(data.grantedAt, lang) })}</p>}
          </div>
          {data.hasDocument ? (
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void openDoc('inline')} loading={busy === 'inline'} disabled={!!busy}>
                {t('biodata.viewPdf')}
              </Button>
              <Button variant="secondary" onClick={() => void openDoc('attachment')} loading={busy === 'attachment'} disabled={!!busy}>
                {t('biodata.downloadPdf')}
              </Button>
            </div>
          ) : (
            <Badge tone="neutral">{t('biodata.noDocument')}</Badge>
          )}
        </div>
        {docError && <Alert tone="error" className="mt-4">{docError}</Alert>}
        <p className="mt-4 text-sm text-muted">{t('biodata.confidentialNote')}</p>
      </Card>

      {p.photos.length > 0 && (
        <Card className="p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold">{t('biodata.photos', { count: p.photos.length })}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {p.photos.map((url, i) => (
              <li key={url}>
                <img
                  src={url}
                  alt={t('publicProfile.photoOf', { name: p.displayName, n: i + 1 })}
                  loading="lazy"
                  className="aspect-[3/4] w-full rounded-xl object-cover object-[center_18%]"
                />
              </li>
            ))}
          </ul>
        </Card>
      )}

      {hasContact && (
        <Card className="p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-brand-900">{t('biodata.contact')}</h2>
          <DetailList
            items={[
              {
                label: t('auth.mobile'),
                value: data.contact.mobile ? (
                  <a href={`tel:${data.contact.mobile}`} dir="ltr" className="text-brand-800 underline">
                    {data.contact.mobile}
                  </a>
                ) : null,
              },
              {
                label: t('auth.email'),
                value: data.contact.email ? (
                  <a href={`mailto:${data.contact.email}`} className="break-all text-brand-800 underline">
                    {data.contact.email}
                  </a>
                ) : null,
              },
            ]}
          />
        </Card>
      )}

      <ProfileSections basic={data.basic} career={data.career} personal={data.personal} preferences={data.preferences} showDob={false} />
    </div>
  );
}
