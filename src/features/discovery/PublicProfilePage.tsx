import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DetailList } from '@/components/ui/DetailList';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { ApiError } from '@/lib/apiClient';
import { useEnumLabel } from '@/lib/enums';
import { formatDate, formatHeight } from '@/lib/format';
import { qk } from '@/lib/queryKeys';
import { AccessCtaPanel } from './AccessCtaPanel';
import { Avatar } from './Avatar';
import { BasicInfoPrompt } from './BasicInfoPrompt';
import { discoveryApi } from './discoveryApi';
import { ReportDialog } from './ReportDialog';

export function PublicProfilePage() {
  const { t, i18n } = useTranslation();
  const label = useEnumLabel();
  const { userId = '' } = useParams();
  const [reportOpen, setReportOpen] = useState(false);
  const { data: p, isPending, error, refetch, isRefetching } = useQuery({
    queryKey: qk.profile(userId),
    queryFn: () => discoveryApi.profile(userId),
    enabled: !!userId,
  });

  if (isPending) {
    return (
      <div className="space-y-6" role="status" aria-label={t('common.loading')}>
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (error instanceof ApiError && error.code === 'BASIC_INFO_REQUIRED') return <BasicInfoPrompt />;
  if (error instanceof ApiError && (error.code === 'PROFILE_NOT_FOUND' || error.status === 404)) {
    return (
      <EmptyState
        title={t('publicProfile.notFoundTitle')}
        body={t('publicProfile.notFoundBody')}
        action={
          <Link to="/search" className="font-semibold text-brand-800 underline">
            {t('publicProfile.backToSearch')}
          </Link>
        }
      />
    );
  }
  if (error || !p) return <ErrorState error={error} onRetry={() => void refetch()} retrying={isRefetching} />;

  const lang = i18n.resolvedLanguage ?? 'gu';
  // `photos` is only filled for approved members; others see just the main photo.
  const extraPhotos = p.photos.filter((u) => u !== p.photoUrl);
  const lockedPhotos = p.photos.length === 0 ? Math.max(0, p.totalPhotos - (p.photoUrl ? 1 : 0)) : 0;

  return (
    <div className="space-y-6">
      <Link to="/search" className="inline-block text-sm font-semibold text-brand-800 hover:underline">
        ← {t('publicProfile.backToSearch')}
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <Card className="p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar name={p.displayName} photoUrl={p.photoUrl} className="size-28 text-4xl" />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-3xl font-bold text-brand-900">{p.displayName}</h1>
                  {p.isVerified && <Badge tone="success">✓ {t('profileCard.verified')}</Badge>}
                </div>
                <p className="text-ink">
                  {t('profile.ageYears', { age: p.age })} · {formatHeight(p.heightCm)}
                </p>
                <p className="text-muted">
                  {[p.city, p.state].filter(Boolean).join(', ')} · {label('MaritalStatus', p.maritalStatus)}
                </p>
                <p className="text-sm text-muted">{t('publicProfile.joined', { date: formatDate(p.joinedAt, lang) })}</p>
              </div>
            </div>
          </Card>

          {lockedPhotos > 0 && (
            <Card className="flex items-center gap-4 p-5 sm:p-6">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-2xl" aria-hidden="true">
                🔒
              </span>
              <p className="text-ink">{t('publicProfile.morePhotosLocked', { count: lockedPhotos })}</p>
            </Card>
          )}

          {extraPhotos.length > 0 && (
            <Card className="p-5 sm:p-6">
              <h2 className="mb-4 text-lg font-bold">{t('publicProfile.photos')}</h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {extraPhotos.map((url, i) => (
                  <li key={url}>
                    <img src={url} alt={t('publicProfile.photoOf', { name: p.displayName, n: i + 2 })} loading="lazy" className="aspect-[3/4] w-full rounded-xl object-cover object-[center_18%]" />
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="p-5 sm:p-6">
            <h2 className="mb-4 text-lg font-bold">{t('publicProfile.about')}</h2>
            {p.aboutMe ? <p className="whitespace-pre-line text-ink">{p.aboutMe}</p> : <p className="text-muted">{t('publicProfile.noAbout')}</p>}
            <div className="mt-6">
              <DetailList
                items={[
                  { label: t('profile.fields.highestEducation'), value: label('EducationLevel', p.highestEducation) },
                  { label: t('profile.fields.profession'), value: label('Profession', p.profession) },
                  { label: t('profile.fields.religion'), value: label('Religion', p.religion) },
                  { label: t('profile.fields.gol'), value: label('Gol', p.gol) },
                  { label: t('profile.fields.community'), value: p.community },
                  { label: t('profile.fields.motherTongue'), value: label('SpokenLanguage', p.motherTongue) },
                ]}
              />
            </div>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5 sm:p-6">
            <AccessCtaPanel profile={p} />
          </Card>
          <p className="text-sm text-muted">{t('publicProfile.privacyNote')}</p>
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            aria-haspopup="dialog"
            className="text-sm font-semibold text-red-700 hover:underline"
          >
            ⚑ {t('report.open')}
          </button>
        </aside>
      </div>

      <ReportDialog userId={p.userId} name={p.displayName} open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}
