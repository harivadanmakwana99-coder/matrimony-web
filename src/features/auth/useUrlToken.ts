import { useEffect, useState } from 'react';

/**
 * Reads `?token=` once and then strips it from the address bar so it doesn't
 * linger in browser history or leak via Referer / screen sharing.
 * (The initializer is side-effect free — React may call it twice in StrictMode.)
 */
export function useUrlToken(): string | null {
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token'));

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('token')) {
      url.searchParams.delete('token');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    }
  }, []);

  return token;
}
