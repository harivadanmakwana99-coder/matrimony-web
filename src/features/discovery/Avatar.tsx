import clsx from 'clsx';
import { initials } from '@/lib/format';

/** Photo, or a soft gradient with initials when there's no (visible) photo. */
export function Avatar({ name, photoUrl, className }: { name: string; photoUrl: string | null; className?: string }) {
  if (photoUrl) {
    return <img src={photoUrl} alt={name} loading="lazy" className={clsx('shrink-0 rounded-full object-cover object-[center_18%] ring-2 ring-white', className)} />;
  }
  return (
    <div
      role="img"
      aria-label={name}
      className={clsx(
        'flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-gold-100 font-display font-bold text-brand-800 ring-2 ring-white',
        className,
      )}
    >
      <span aria-hidden="true">{initials(name)}</span>
    </div>
  );
}
