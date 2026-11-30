import { afterEach, describe, expect, it, vi } from 'vitest';
import i18n from './index';
import { loadTranslationOverrides } from './overrides';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('loadTranslationOverrides', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('merges flat dotted overrides and ignores failures', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) =>
        url.endsWith('/i18n/gu')
          ? Promise.resolve(json({ data: { locale: 'gu', overrides: { 'footer.tagline': 'નવી ટેગલાઇન', bad: 5 }, updatedAt: null } }))
          : Promise.resolve(json({ error: { code: 'INTERNAL_ERROR', message: '' } }, 500)),
      ),
    );
    await loadTranslationOverrides();
    expect(i18n.t('footer.tagline', { lng: 'gu' })).toBe('નવી ટેગલાઇન');
    expect(i18n.t('footer.tagline', { lng: 'en' })).toBe('A trusted matrimony platform for the 500 Patanwada Rohit Samaj.');
    expect(i18n.t('common.login', { lng: 'gu' })).toBe('લોગિન');
  });
});
