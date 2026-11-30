import { api } from '@/lib/apiClient';
import { SUPPORTED_LANGUAGES, type TranslationOverridesDto } from '@/shared';
import i18n from './index';

/**
 * Admin-edited copy: flat dotted keys (e.g. `landing.heroTitle`) merged over the
 * bundled translations. Non-blocking — failures keep the bundled text.
 */
export async function loadTranslationOverrides(): Promise<void> {
  await Promise.all(
    SUPPORTED_LANGUAGES.map(async (lng) => {
      try {
        const res = await api<TranslationOverridesDto>(`/i18n/${lng}`, { auth: false });
        const flat = Object.fromEntries(
          Object.entries(res?.overrides ?? {}).filter(([key, value]) => key && typeof value === 'string'),
        );
        // Flat dotted keys are split on '.' by i18next; emits one 'added' event → re-render.
        if (Object.keys(flat).length > 0) i18n.addResources(lng, 'translation', flat);
      } catch {
        /* keep bundled translations */
      }
    }),
  );
}
