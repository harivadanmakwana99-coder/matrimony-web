import { describe, expect, it } from 'vitest';
import type { ViewerAccessDto } from '@/shared';
import { accessCtaState } from './accessCta';

const base: ViewerAccessDto = { status: null, requestId: null, canRequest: true, blockedReason: null, retryAfter: null };

describe('accessCtaState', () => {
  it('offers a request when nothing exists yet', () => {
    expect(accessCtaState(base, true)).toEqual({ kind: 'request' });
  });

  it('shows pending with the request id for cancelling', () => {
    expect(accessCtaState({ ...base, status: 'PENDING', requestId: 'r1', canRequest: false, blockedReason: 'REQUEST_ALREADY_PENDING' }, true)).toEqual({
      kind: 'pending',
      requestId: 'r1',
    });
  });

  it('links to the biodata once approved, even without a PDF', () => {
    expect(accessCtaState({ ...base, status: 'APPROVED', canRequest: false }, false)).toEqual({ kind: 'approved' });
  });

  it('explains when the member has no biodata', () => {
    expect(accessCtaState(base, false)).toEqual({ kind: 'noBiodata' });
  });

  it('surfaces the blocked reason and cooldown date', () => {
    const access: ViewerAccessDto = {
      status: 'REJECTED',
      requestId: 'r2',
      canRequest: false,
      blockedReason: 'REQUEST_COOLDOWN',
      retryAfter: '2026-12-31T00:00:00.000Z',
    };
    expect(accessCtaState(access, true)).toEqual({ kind: 'blocked', reason: 'REQUEST_COOLDOWN', retryAfter: '2026-12-31T00:00:00.000Z' });
  });

  it('allows a fresh request after a cancelled one', () => {
    expect(accessCtaState({ ...base, status: 'CANCELLED', requestId: 'r3' }, true)).toEqual({ kind: 'request' });
  });
});
