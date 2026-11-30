const env = import.meta.env;

export const config = {
  appName: {
    en: (env.VITE_APP_NAME as string | undefined) ?? 'Sagpan',
    gu: (env.VITE_APP_NAME_GU as string | undefined) ?? 'સગપણ',
  },
  /** The community this platform serves (prefilled in profiles, used in copy). */
  community: {
    gu: (env.VITE_COMMUNITY_NAME_GU as string | undefined) ?? '500 પાટણવાડા રોહિત સમાજ',
    en: (env.VITE_COMMUNITY_NAME as string | undefined) ?? '500 Patanwada Rohit Samaj',
  },
  apiBaseUrl: ((env.VITE_API_BASE_URL as string | undefined) ?? '/api/v1').replace(/\/$/, ''),
  firebase: {
    apiKey: env.VITE_FIREBASE_API_KEY as string | undefined,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
    projectId: env.VITE_FIREBASE_PROJECT_ID as string | undefined,
    appId: env.VITE_FIREBASE_APP_ID as string | undefined,
    authEmulatorUrl: (env.VITE_FIREBASE_AUTH_EMULATOR_URL as string | undefined) || undefined,
  },
} as const;
