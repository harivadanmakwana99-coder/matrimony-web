import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { useEnumLabel } from '@/lib/enums';
import { formatHeight, initials } from '@/lib/format';
import type { ProfileCardDto } from '@/shared';

export function ProfileCard({ profile }: { profile: ProfileCardDto }) {
  const { t } = useTranslation();
  const label = useEnumLabel();
  const career = [label('EducationLevel', profile.highestEducation), label('Profession', profile.profession)].filter(Boolean);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-brand-100 transition-shadow focus-within:ring-2 focus-within:ring-brand-600 hover:shadow-md">
      {/* overflow-hidden also resets flex min-height so the aspect ratio wins over the photo's natural height */}
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-brand-50 to-gold-50 sm:aspect-[4/3]">
        {profile.photoUrl ? (
          <img src={profile.photoUrl} alt="" loading="lazy" className="size-full object-cover object-[center_18%]" />
        ) : (
          <div className="flex size-full items-center justify-center" aria-hidden="true">
            <span className="flex size-14 items-center justify-center rounded-full bg-white/80 font-display text-2xl sm:size-20 sm:text-3xl font-bold text-brand-700 shadow-sm">
              {initials(profile.displayName)}
            </span>
          </div>
        )}
        {profile.isVerified && (
          <Badge tone="success" className="absolute left-2 top-2 shadow-sm sm:left-3 sm:top-3">
            ✓ {t('profileCard.verified')}
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3 sm:gap-1.5 sm:p-4">
        <h3 className="truncate text-base font-bold text-ink sm:text-lg">
          <Link to={`/profiles/${encodeURIComponent(profile.userId)}`} className="after:absolute after:inset-0 focus:outline-none">
            {profile.displayName}
          </Link>
        </h3>
        {profile.gol && (
          <span className="w-fit rounded-full bg-gold-100 px-2 py-0.5 text-xs font-semibold text-gold-700">
            {label('Gol', profile.gol)}
          </span>
        )}
        <p className="text-sm text-ink">
          {t('profile.ageYears', { age: profile.age })} · {formatHeight(profile.heightCm)}
        </p>
        {/* phones: compact two-column grid shows only the essentials */}
        <p className="truncate text-sm text-muted sm:hidden">{profile.city}</p>
        <p className="hidden text-sm text-muted sm:block">
          {[profile.city, profile.state].filter(Boolean).join(', ')} · {label('MaritalStatus', profile.maritalStatus)}
        </p>
        {career.length > 0 && <p className="line-clamp-1 text-sm text-muted sm:line-clamp-none">{career.join(' · ')}</p>}
        {profile.shortIntro && <p className="mt-1 hidden text-sm text-ink/80 sm:line-clamp-3">{profile.shortIntro}</p>}
      </div>
    </article>
  );
}

export function ProfileCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-brand-100" aria-hidden="true">
      <Skeleton className="aspect-square w-full rounded-none sm:aspect-[4/3]" />
      <div className="space-y-2 p-3 sm:p-4">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}

export function ProfileGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">{children}</div>;
}
