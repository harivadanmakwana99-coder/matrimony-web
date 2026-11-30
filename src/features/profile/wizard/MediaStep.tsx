import { useMutation } from '@tanstack/react-query';
import { useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Spinner } from '@/components/ui/Spinner';
import { useErrorMessage } from '@/lib/errors';
import { formatBytes, formatDate } from '@/lib/format';
import { openSignedUrl } from '@/lib/openUrl';
import { LIMITS, type PhotoDto } from '@/shared';
import { checkBiodataFile, checkPhotoFile } from '../media';
import { ModerationBadge } from '../ModerationBadge';
import { profileApi, useApplyProfile } from '../profileApi';
import type { StepProps } from './BasicStep';

type Confirm = { kind: 'photo'; photo: PhotoDto } | { kind: 'biodata' } | null;

export function MediaStep({ profile, onSaved, onBack }: StepProps) {
  const { t, i18n } = useTranslation();
  const toMessage = useErrorMessage();
  const applyProfile = useApplyProfile();
  const photoInput = useRef<HTMLInputElement>(null);
  const biodataInput = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [biodataError, setBiodataError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [previewing, setPreviewing] = useState(false);

  const uploadPhoto = useMutation({ mutationFn: profileApi.uploadPhoto, onSuccess: applyProfile });
  const makePrimary = useMutation({
    mutationFn: (id: string) => profileApi.updatePhoto(id, { isPrimary: true }),
    onSuccess: applyProfile,
  });
  const deletePhoto = useMutation({ mutationFn: profileApi.deletePhoto, onSuccess: applyProfile });
  const uploadBiodata = useMutation({ mutationFn: profileApi.uploadBiodata, onSuccess: applyProfile });
  const deleteBiodata = useMutation({ mutationFn: profileApi.deleteBiodata, onSuccess: applyProfile });

  const photos = [...profile.photos].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder);
  const canAddPhoto = photos.length < LIMITS.photos.maxCount;
  const biodata = profile.biodata;

  const onPhotoChosen = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    setPhotoError(null);
    let count = photos.length;
    for (const file of files) {
      const check = checkPhotoFile(file, count);
      if (!check.ok) {
        setPhotoError(t(check.errorKey, { maxMb: LIMITS.photos.maxBytes / 1024 / 1024 }));
        return;
      }
      try {
        await uploadPhoto.mutateAsync(file);
        count++;
      } catch (err) {
        setPhotoError(toMessage(err));
        return;
      }
    }
  };

  const onBiodataChosen = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    setBiodataError(null);
    if (!file) return;
    const check = checkBiodataFile(file);
    if (!check.ok) {
      setBiodataError(t(check.errorKey));
      return;
    }
    try {
      await uploadBiodata.mutateAsync(file);
    } catch (err) {
      setBiodataError(toMessage(err));
    }
  };

  const preview = async () => {
    setBiodataError(null);
    setPreviewing(true);
    try {
      await openSignedUrl(() => profileApi.biodataUrl('inline'));
    } catch (err) {
      setBiodataError(toMessage(err));
    } finally {
      setPreviewing(false);
    }
  };

  const confirmDelete = async () => {
    if (!confirm) return;
    try {
      if (confirm.kind === 'photo') await deletePhoto.mutateAsync(confirm.photo.id);
      else await deleteBiodata.mutateAsync();
      setConfirm(null);
    } catch (err) {
      const msg = toMessage(err);
      if (confirm.kind === 'photo') setPhotoError(msg);
      else setBiodataError(msg);
      setConfirm(null);
    }
  };

  const busyPhotoId = (makePrimary.isPending && makePrimary.variables) || (deletePhoto.isPending && deletePhoto.variables) || null;

  return (
    <div className="space-y-6">
      {/* ------------------------------------------------------------ photos */}
      <Card className="p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-brand-900">{t('media.photosTitle')}</h2>
            <p className="mt-1 text-muted">
              {t('media.photosIntro', { max: LIMITS.photos.maxCount, maxMb: LIMITS.photos.maxBytes / 1024 / 1024 })}
            </p>
          </div>
          <Badge tone="brand">{t('media.photoCount', { n: photos.length, max: LIMITS.photos.maxCount })}</Badge>
        </div>

        <div className="mt-5 space-y-4">
          {photoError && <Alert tone="error">{photoError}</Alert>}
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {photos.map((p) => (
              <li key={p.id} className="overflow-hidden rounded-xl bg-brand-50 ring-1 ring-brand-100">
                <div className="relative aspect-[3/4]">
                  <img src={p.url} alt={t('media.photoAlt')} className="size-full object-cover object-[center_18%]" loading="lazy" />
                  <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                    {p.isPrimary && <Badge tone="brand">★ {t('media.primary')}</Badge>}
                    <ModerationBadge status={p.moderationStatus} />
                  </div>
                  {busyPhotoId === p.id && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/60 text-brand-800">
                      <Spinner />
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-1 p-2">
                  {!p.isPrimary && (
                    <button
                      type="button"
                      disabled={!!busyPhotoId}
                      onClick={() =>
                        makePrimary.mutate(p.id, { onError: (err) => setPhotoError(toMessage(err)) })
                      }
                      className="rounded-lg px-2 py-1 text-sm font-semibold text-brand-800 hover:bg-white disabled:opacity-50"
                    >
                      {t('media.makePrimary')}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!!busyPhotoId}
                    onClick={() => setConfirm({ kind: 'photo', photo: p })}
                    className="rounded-lg px-2 py-1 text-sm font-semibold text-red-700 hover:bg-white disabled:opacity-50"
                  >
                    {t('common.delete')}
                  </button>
                </div>
              </li>
            ))}
            {canAddPhoto && (
              <li>
                <button
                  type="button"
                  onClick={() => photoInput.current?.click()}
                  disabled={uploadPhoto.isPending}
                  className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand-200 bg-white text-brand-800 hover:bg-brand-50 disabled:opacity-70"
                >
                  {uploadPhoto.isPending ? (
                    <>
                      <Spinner />
                      <span className="text-sm font-semibold" role="status">
                        {t('media.uploading')}
                      </span>
                    </>
                  ) : (
                    <>
                      <span aria-hidden="true" className="text-3xl leading-none">
                        +
                      </span>
                      <span className="text-sm font-semibold">{t('media.addPhoto')}</span>
                    </>
                  )}
                </button>
              </li>
            )}
          </ul>
          <input
            ref={photoInput}
            type="file"
            accept={LIMITS.photos.mimeTypes.join(',')}
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-label={t('media.addPhoto')}
            onChange={(e) => void onPhotoChosen(e)}
          />
          <p className="text-sm text-muted">{t('media.photoModerationNote')}</p>
        </div>
      </Card>

      {/* ------------------------------------------------------------ biodata */}
      <Card className="p-5 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-brand-900">{t('media.biodataTitle')}</h2>
        <p className="mt-1 text-muted">{t('media.biodataIntro', { maxMb: LIMITS.biodata.maxBytes / 1024 / 1024 })}</p>
        <div className="mt-5 space-y-4">
          {biodataError && <Alert tone="error">{biodataError}</Alert>}
          {biodata ? (
            <div className="flex flex-col gap-4 rounded-xl bg-brand-50/60 p-4 ring-1 ring-brand-100 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-white font-bold text-red-700 ring-1 ring-brand-100">
                  PDF
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{biodata.fileName}</p>
                  <p className="text-sm text-muted">
                    {formatBytes(biodata.sizeBytes)} · {formatDate(biodata.uploadedAt, i18n.resolvedLanguage ?? 'gu')}
                  </p>
                  <div className="mt-1">
                    <ModerationBadge status={biodata.moderationStatus} />
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => void preview()} loading={previewing}>
                  {t('media.preview')}
                </Button>
                <Button variant="secondary" onClick={() => biodataInput.current?.click()} loading={uploadBiodata.isPending}>
                  {t('media.replace')}
                </Button>
                <Button variant="ghost" className="text-red-700" onClick={() => setConfirm({ kind: 'biodata' })}>
                  {t('common.delete')}
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="secondary" onClick={() => biodataInput.current?.click()} loading={uploadBiodata.isPending}>
              {uploadBiodata.isPending ? t('media.uploading') : t('media.uploadBiodata')}
            </Button>
          )}
          <input
            ref={biodataInput}
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            tabIndex={-1}
            aria-label={t('media.uploadBiodata')}
            onChange={(e) => void onBiodataChosen(e)}
          />
          <p className="text-sm text-muted">{t('media.biodataPrivacyNote')}</p>
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        {onBack ? (
          <Button variant="secondary" onClick={onBack}>
            ← {t('common.back')}
          </Button>
        ) : (
          <span />
        )}
        <Button onClick={onSaved}>{t('wizard.finish')}</Button>
      </div>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => void confirmDelete()}
        loading={deletePhoto.isPending || deleteBiodata.isPending}
        danger
        title={confirm?.kind === 'biodata' ? t('media.deleteBiodataTitle') : t('media.deletePhotoTitle')}
        body={confirm?.kind === 'biodata' ? t('media.deleteBiodataBody') : t('media.deletePhotoBody')}
        confirmLabel={t('common.delete')}
      />
    </div>
  );
}
