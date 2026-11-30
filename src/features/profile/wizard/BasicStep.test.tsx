import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '@/features/auth/AuthProvider';
import type { MyProfileDto } from '@/shared';
import { BasicStep } from './BasicStep';

const emptyProfile: MyProfileDto = {
  userId: 'u1',
  account: { email: 'a@example.com', mobile: '+919876543210' },
  basic: null,
  career: null,
  personal: null,
  preferences: null,
  photos: [],
  biodata: null,
  completion: { percent: 0, isSearchable: false, steps: { basic: false, career: false, personal: false, preferences: false, media: false } },
  isVerified: false,
};

function setup() {
  // Session restore on mount gets a 401 → anonymous; no other calls expected.
  const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 401 }));
  vi.stubGlobal('fetch', fetchMock);
  const onSaved = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthProvider>
        <MemoryRouter>
          <BasicStep profile={emptyProfile} onSaved={onSaved} />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
  return { fetchMock, onSaved };
}

describe('BasicStep', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('prefills defaults and shows the account read-only', () => {
    setup();
    expect(screen.getByLabelText('શહેર', { exact: false })).toHaveValue('Patan');
    expect(screen.getByLabelText('રાજ્ય', { exact: false })).toHaveValue('Gujarat');
    expect(screen.getByLabelText('દેશ', { exact: false })).toHaveValue('India');
    expect(screen.getByLabelText('ઇમેઇલ સરનામું', { exact: false })).toHaveValue('a@example.com');
    expect(screen.getByLabelText('ઇમેઇલ સરનામું', { exact: false })).toBeDisabled();
  });

  it('validates required fields in Gujarati and does not submit', async () => {
    const { fetchMock, onSaved } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'સાચવો અને આગળ વધો' }));
    expect((await screen.findAllByText('આ માહિતી જરૂરી છે.')).length).toBeGreaterThan(2);
    expect(onSaved).not.toHaveBeenCalled();
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/profile/me/basic'))).toBe(false);
  });

  it('enforces the legal minimum age by gender and shows the computed age', async () => {
    const { fetchMock } = setup();
    // Fill every other field so the cross-field (age) rule runs.
    await userEvent.type(screen.getByLabelText('પૂરું નામ', { exact: false }), 'Rahul Makwana');
    await userEvent.selectOptions(screen.getByLabelText('ઊંચાઈ', { exact: false }), '170');
    await userEvent.selectOptions(screen.getByLabelText('વૈવાહિક સ્થિતિ', { exact: false }), 'NEVER_MARRIED');
    await userEvent.selectOptions(screen.getByLabelText('પ્રોફાઇલ કોણે બનાવી', { exact: false }), 'SELF');
    await userEvent.clear(screen.getByLabelText('શહેર', { exact: false }));
    await userEvent.type(screen.getByLabelText('શહેર', { exact: false }), 'Surat');
    await userEvent.selectOptions(screen.getByLabelText('લિંગ', { exact: false }), 'MALE');
    const dob = screen.getByLabelText('જન્મ તારીખ', { exact: false });
    const y = new Date().getUTCFullYear() - 19;
    await userEvent.type(dob, `${y}-01-01`);
    expect(screen.getByText(/19 વર્ષ|18 વર્ષ/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'સાચવો અને આગળ વધો' }));
    await waitFor(() => expect(screen.getByText('વરની ઉંમર ઓછામાં ઓછી 21 વર્ષ હોવી જોઈએ.')).toBeInTheDocument());
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/profile/me/basic'))).toBe(false);
  });
});
