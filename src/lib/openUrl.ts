import type { SignedUrlDto } from '@/shared';

/**
 * Open a short-lived signed URL fetched on demand. The tab is opened
 * synchronously (inside the click) so popup blockers allow it, then pointed at
 * the URL once it arrives. The URL is never stored.
 */
export async function openSignedUrl(fetchUrl: () => Promise<SignedUrlDto>): Promise<void> {
  const win = typeof window !== 'undefined' ? window.open('', '_blank') : null;
  if (win) win.opener = null;
  try {
    const { url } = await fetchUrl();
    if (win) win.location.href = url;
    else window.open(url, '_blank', 'noopener,noreferrer');
  } catch (err) {
    win?.close();
    throw err;
  }
}

/** Trigger a download (Content-Disposition: attachment) without leaving the page. */
export async function downloadSignedUrl(fetchUrl: () => Promise<SignedUrlDto>): Promise<void> {
  const { url } = await fetchUrl();
  const a = document.createElement('a');
  a.href = url;
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
}
