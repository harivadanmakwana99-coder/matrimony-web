import type { NotificationDto } from '@/shared';

/** Where clicking a notification should take the member. */
export function notificationLink(n: Pick<NotificationDto, 'type' | 'actor'>): string {
  const actorId = n.actor?.userId;
  switch (n.type) {
    case 'ACCESS_REQUEST_RECEIVED':
      return '/requests?tab=received&status=PENDING';
    case 'ACCESS_REQUEST_CANCELLED':
      return '/requests?tab=received';
    case 'ACCESS_REQUEST_APPROVED':
      return actorId ? `/biodata/${encodeURIComponent(actorId)}` : '/requests?tab=sent&status=APPROVED';
    case 'ACCESS_REQUEST_REJECTED':
    case 'ACCESS_REVOKED':
      return '/requests?tab=sent';
    case 'PROFILE_VERIFIED':
      return '/profile';
    case 'PHOTO_REJECTED':
    case 'BIODATA_REJECTED':
      return '/complete-profile?step=media';
    case 'ACCOUNT_SUSPENDED':
    case 'ACCOUNT_REINSTATED':
      return '/settings';
    default:
      return '/notifications';
  }
}
