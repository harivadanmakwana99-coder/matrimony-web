import { describe, expect, it } from 'vitest';
import { notificationLink } from './notificationLink';

const actor = { userId: 'u42', displayName: 'Priya' };

describe('notificationLink', () => {
  it('routes request notifications to the right place', () => {
    expect(notificationLink({ type: 'ACCESS_REQUEST_RECEIVED', actor })).toBe('/requests?tab=received&status=PENDING');
    expect(notificationLink({ type: 'ACCESS_REQUEST_APPROVED', actor })).toBe('/biodata/u42');
    expect(notificationLink({ type: 'ACCESS_REQUEST_APPROVED', actor: null })).toBe('/requests?tab=sent&status=APPROVED');
    expect(notificationLink({ type: 'ACCESS_REVOKED', actor })).toBe('/requests?tab=sent');
  });

  it('routes moderation notifications to the media step', () => {
    expect(notificationLink({ type: 'PHOTO_REJECTED', actor: null })).toBe('/complete-profile?step=media');
  });
});
