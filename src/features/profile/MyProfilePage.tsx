import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/AuthProvider';
import { Avatar } from '@/features/discovery/Avatar';
import { formatBytes } from '@/lib/format';
import { ModerationBadge } from './ModerationBadge';
import { useMyProfile } from './profileApi';
import { ProfileSections, SectionCard } from './ProfileSections';

export function MyProfilePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data: profile, isPending, error, refetch, isRefetching } = useMyProfile();

  if (isPending) {
    return (
      <div className="space-y-6" role="status" aria-label={t('common.loading')}>
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (error || !profile) return <ErrorState error={error} onRetry={() => void refetch()} retrying={isRefetching} />;

  const name = profile.basic?.displayName || profile.basic?.fullName || user?.fullName || '';
  const primary = profile.photos.find((p) => p.isPrimary) ?? profile.photos[0];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-brand-100 sm:flex-row sm:items-center sm:p-6">
        <Avatar name={name} photoUrl={primary?.url ?? null} className="size-24 text-3xl" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-3xl font-bold text-brand-900">{name}</h1>
            {profile.isVerified && <Badge tone="success">✓ {t('profileCard.verified')}</Badge>}
            {profile.completion.isSearchable ? (
              <Badge tone="info">{t('myProfile.visibleInSearch')}</Badge>
            ) : (
              <Badge tone="warning">{t('myProfile.notVisibleInSearch')}</Badge>
            )}
          </div>
          <p className="text-sm text-muted">{t('myProfile.subtitle')}</p>
          <ProgressBar value={profile.completion.percent} label={t('wizard.progress')} className="max-w-md" />
        </div>
        <Link
          to="/complete-profile"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-800 px-5 font-semibold text-white hover:bg-brand-900"
        >
          {t('myProfile.editProfile')}
        </Link>
      </header>

      <ProfileSections
        basic={profile.basic}
        career={profile.career}
        personal={profile.personal}
        preferences={profile.preferences}
        editable
      />

      <SectionCard title={t('profile.steps.media')} editStep="media">
        <div className="space-y-5">
          {profile.photos.length > 0 ? (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {profile.photos.map((p) => (
                <li key={p.id} className="space-y-1">
                  <img src={p.url} alt={t('media.photoAlt')} loading="lazy" className="aspect-[3/4] w-full rounded-lg object-cover object-[center_18%] ring-1 ring-brand-100" />
                  <ModerationBadge status={p.moderationStatus} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">{t('media.noPhotos')}</p>
          )}
          <Card className="flex items-center justify-between gap-3 p-4 sm:p-4">
            {profile.biodata ? (
              <>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{profile.biodata.fileName}</p>
                  <p className="text-sm text-muted">{formatBytes(profile.biodata.sizeBytes)}</p>
                </div>
                <ModerationBadge status={profile.biodata.moderationStatus} />
              </>
            ) : (
              <p className="text-muted">{t('media.noBiodata')}</p>
            )}
          </Card>
        </div>
      </SectionCard>
    </div>
  );
}
