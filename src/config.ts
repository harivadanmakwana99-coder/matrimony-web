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
} as const;
