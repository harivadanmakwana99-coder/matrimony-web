import { LIMITS } from '@/shared';

export type FileCheck = { ok: true } | { ok: false; errorKey: 'errors.FILE_TYPE_NOT_ALLOWED' | 'errors.FILE_TOO_LARGE' | 'errors.PHOTO_LIMIT_REACHED' };

/** Client-side pre-check; the API re-validates (and re-encodes photos). */
export function checkPhotoFile(file: Pick<File, 'type' | 'size'>, currentCount: number): FileCheck {
  if (currentCount >= LIMITS.photos.maxCount) return { ok: false, errorKey: 'errors.PHOTO_LIMIT_REACHED' };
  if (!(LIMITS.photos.mimeTypes as readonly string[]).includes(file.type)) return { ok: false, errorKey: 'errors.FILE_TYPE_NOT_ALLOWED' };
  if (file.size > LIMITS.photos.maxBytes) return { ok: false, errorKey: 'errors.FILE_TOO_LARGE' };
  return { ok: true };
}

export function checkBiodataFile(file: Pick<File, 'type' | 'size'>): FileCheck {
  if (!(LIMITS.biodata.mimeTypes as readonly string[]).includes(file.type)) return { ok: false, errorKey: 'errors.FILE_TYPE_NOT_ALLOWED' };
  if (file.size > LIMITS.biodata.maxBytes) return { ok: false, errorKey: 'errors.FILE_TOO_LARGE' };
  return { ok: true };
}
