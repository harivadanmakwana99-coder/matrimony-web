import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import { useEffect, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { ErrorState } from '@/components/ui/ErrorState';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { Switch } from '@/components/ui/Switch';
import { PasswordField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthProvider';
import { ApiError, session } from '@/lib/apiClient';
import { useEnumOptions } from '@/lib/enums';
import { applyServerFieldErrors, useErrorMessage } from '@/lib/errors';
import { qk } from '@/lib/queryKeys';
import {
  changePasswordSchema,
  CONTACT_VISIBILITY,
  PHOTO_VISIBILITY,
  PROFILE_VISIBILITY,
  type ChangePasswordInput,
  type Language,
  type PrivacySettingsDto,
} from '@/shared';
import { accountApi, useReactivate } from './accountApi';
import { PasswordConfirmDialog } from './PasswordConfirmDialog';

function Section({ title, description, children, danger }: { title: string; description?: string; children: ReactNode; danger?: boolean }) {
  const id = `settings-${title.replace(/\s+/g, '-')}`;
  return (
    <Card className={clsx('p-5 sm:p-6', danger && 'ring-red-200')} aria-labelledby={id} role="region">
      <h2 id={id} className={clsx('text-lg font-bold', danger ? 'text-red-800' : 'text-brand-900')}>
        {title}
      </h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </Card>
  );
}

export function SettingsPage() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="font-display text-3xl font-bold text-brand-900">{t('settings.title')}</h1>
        <p className="text-muted">{t('settings.subtitle')}</p>
      </header>
      <PrivacySection />
      <LanguageSection />
      <PasswordSection />
      <SessionsSection />
      <AccountSection />
    </div>
  );
}

// ---------------------------------------------------------------- privacy

function PrivacySection() {
  const { t } = useTranslation();
  const { data, isPending, error, refetch, isRefetching } = useQuery({ queryKey: qk.privacy, queryFn: accountApi.getPrivacy });
  return (
    <Section title={t('settings.privacyTitle')} description={t('settings.privacyIntro')}>
      {isPending ? (
        <div className="space-y-3" role="status" aria-label={t('common.loading')}>
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : error || !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isRefetching} />
      ) : (
        <PrivacyForm initial={data} />
      )}
    </Section>
  );
}

function PrivacyForm({ initial }: { initial: PrivacySettingsDto }) {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  const queryClient = useQueryClient();
  const [value, setValue] = useState<PrivacySettingsDto>(initial);
  const save = useMutation({
    mutationFn: accountApi.updatePrivacy,
    onSuccess: (res) => {
      queryClient.setQueryData(qk.privacy, res);
      setValue(res);
      void queryClient.invalidateQueries({ queryKey: qk.myProfile });
      void queryClient.invalidateQueries({ queryKey: qk.dashboard });
    },
  });
  const set = <K extends keyof PrivacySettingsDto>(k: K, v: PrivacySettingsDto[K]) => {
    save.reset();
    setValue((s) => ({ ...s, [k]: v }));
  };

  const profileOptions = useEnumOptions('ProfileVisibility', PROFILE_VISIBILITY);
  const photoOptions = useEnumOptions('PhotoVisibility', PHOTO_VISIBILITY);
  const contactOptions = useEnumOptions('ContactVisibility', CONTACT_VISIBILITY);

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(value);
      }}
    >
      {save.isSuccess && <Alert tone="success">{t('settings.saved')}</Alert>}
      {save.isError && <Alert tone="error">{toMessage(save.error)}</Alert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label={t('settings.profileVisibility')}
          hint={t('settings.profileVisibilityHint')}
          options={profileOptions}
          value={value.profileVisibility}
          onChange={(e) => set('profileVisibility', e.target.value as PrivacySettingsDto['profileVisibility'])}
        />
        <Select
          label={t('settings.photoVisibility')}
          options={photoOptions}
          value={value.photoVisibility}
          onChange={(e) => set('photoVisibility', e.target.value as PrivacySettingsDto['photoVisibility'])}
        />
        <Select
          label={t('settings.mobileVisibility')}
          options={contactOptions}
          value={value.mobileVisibility}
          onChange={(e) => set('mobileVisibility', e.target.value as PrivacySettingsDto['mobileVisibility'])}
        />
        <Select
          label={t('settings.emailVisibility')}
          options={contactOptions}
          value={value.emailVisibility}
          onChange={(e) => set('emailVisibility', e.target.value as PrivacySettingsDto['emailVisibility'])}
        />
      </div>
      <p className="text-sm text-muted">{t('settings.contactNote')}</p>
      <div className="space-y-4 border-t border-brand-100 pt-5">
        <Switch
          label={t('settings.allowAccessRequests')}
          description={t('settings.allowAccessRequestsHint')}
          checked={value.allowAccessRequests}
          onChange={(v) => set('allowAccessRequests', v)}
        />
        <Switch
          label={t('settings.emailNotifications')}
          description={t('settings.emailNotificationsHint')}
          checked={value.emailNotifications}
          onChange={(v) => set('emailNotifications', v)}
        />
      </div>
      <Button type="submit" loading={save.isPending}>
        {t('common.save')}
      </Button>
    </form>
  );
}

// ---------------------------------------------------------------- language

function LanguageSection() {
  const { t, i18n } = useTranslation();
  const { user, setUser } = useAuth();
  const toMessage = useErrorMessage();
  const update = useMutation({
    mutationFn: accountApi.update,
    onSuccess: ({ user: fresh }) => {
      setUser(fresh);
      void i18n.changeLanguage(fresh.preferredLanguage);
    },
  });
  const current = (user?.preferredLanguage ?? 'gu') as Language;
  const options: Array<{ code: Language; label: string }> = [
    { code: 'gu', label: 'ગુજરાતી' },
    { code: 'en', label: 'English' },
  ];
  return (
    <Section title={t('settings.languageTitle')} description={t('settings.languageIntro')}>
      <fieldset className="space-y-3">
        <legend className="sr-only">{t('settings.languageTitle')}</legend>
        {update.isError && <Alert tone="error">{toMessage(update.error)}</Alert>}
        <div className="flex flex-wrap gap-3">
          {options.map((o) => (
            <label
              key={o.code}
              lang={o.code}
              className={clsx(
                'flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 ring-1',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-600',
                current === o.code ? 'bg-brand-50 ring-brand-400' : 'bg-white ring-brand-200 hover:bg-brand-50/60',
              )}
            >
              <input
                type="radio"
                name="preferredLanguage"
                value={o.code}
                checked={current === o.code}
                disabled={update.isPending}
                onChange={() => update.mutate({ preferredLanguage: o.code })}
                className="accent-brand-800"
              />
              <span className="font-semibold">{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </Section>
  );
}

// ---------------------------------------------------------------- password

function PasswordSection() {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onTouched',
    defaultValues: { currentPassword: '', password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setDone(false);
    try {
      // The API revokes other sessions and returns a fresh one for this device.
      const res = await accountApi.changePassword(values);
      session.set(res);
      reset();
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'WRONG_CURRENT_PASSWORD') {
        setError('currentPassword', { message: 'errors.WRONG_CURRENT_PASSWORD' });
      } else if (!applyServerFieldErrors(err, setError)) setFormError(toMessage(err));
    }
  });

  return (
    <Section title={t('settings.passwordTitle')} description={t('settings.passwordIntro')}>
      <form onSubmit={onSubmit} noValidate className="max-w-md space-y-4">
        {done && <Alert tone="success">{t('settings.passwordChanged')}</Alert>}
        {formError && <Alert tone="error">{formError}</Alert>}
        <PasswordField label={t('settings.currentPassword')} autoComplete="current-password" error={errors.currentPassword?.message} {...register('currentPassword')} />
        <PasswordField label={t('auth.newPassword')} autoComplete="new-password" hint={t('auth.passwordHint')} error={errors.password?.message} {...register('password')} />
        <PasswordField label={t('auth.confirmPassword')} autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        <Button type="submit" loading={isSubmitting}>
          {t('settings.changePassword')}
        </Button>
      </form>
    </Section>
  );
}

// ---------------------------------------------------------------- sessions

function useEndSession() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return (to: string) => {
    session.set(null);
    queryClient.clear();
    navigate(to, { replace: true });
  };
}

function SessionsSection() {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  const endSession = useEndSession();
  const [open, setOpen] = useState(false);
  const logoutAll = useMutation({ mutationFn: accountApi.logoutAll, onSuccess: () => endSession('/login') });
  return (
    <Section title={t('settings.sessionsTitle')} description={t('settings.sessionsIntro')}>
      {logoutAll.isError && <Alert tone="error" className="mb-4">{toMessage(logoutAll.error)}</Alert>}
      <Button variant="secondary" onClick={() => setOpen(true)} aria-haspopup="dialog">
        {t('settings.logoutAll')}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => logoutAll.mutate(undefined, { onSettled: () => setOpen(false) })}
        loading={logoutAll.isPending}
        title={t('settings.logoutAllTitle')}
        body={t('settings.logoutAllBody')}
        confirmLabel={t('settings.logoutAll')}
      />
    </Section>
  );
}

// ---------------------------------------------------------------- account status / delete

function AccountSection() {
  const { t } = useTranslation();
  const { user, setUser } = useAuth();
  const toMessage = useErrorMessage();
  const queryClient = useQueryClient();
  const endSession = useEndSession();
  const reactivate = useReactivate();
  const [dialog, setDialog] = useState<'deactivate' | 'delete' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const deactivated = user?.status === 'DEACTIVATED';

  useEffect(() => {
    if (reactivate.isSuccess) setNotice(t('settings.reactivated'));
  }, [reactivate.isSuccess, t]);

  const deactivate = async (password: string) => {
    const { user: fresh } = await accountApi.deactivate({ password });
    setUser(fresh);
    void queryClient.invalidateQueries();
    setDialog(null);
    setNotice(t('settings.deactivated'));
  };
  const remove = async (password: string) => {
    await accountApi.remove({ password });
    setDialog(null);
    endSession('/');
  };

  return (
    <>
      <Section title={t('settings.accountTitle')} description={deactivated ? t('settings.deactivatedIntro') : t('settings.deactivateIntro')}>
        {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}
        {reactivate.isError && <Alert tone="error" className="mb-4">{toMessage(reactivate.error)}</Alert>}
        {deactivated ? (
          <Button onClick={() => reactivate.mutate()} loading={reactivate.isPending}>
            {t('settings.reactivate')}
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setDialog('deactivate')} aria-haspopup="dialog">
            {t('settings.deactivate')}
          </Button>
        )}
      </Section>

      <Section title={t('settings.dangerTitle')} description={t('settings.deleteIntro')} danger>
        <Button className="bg-red-700 hover:bg-red-800" onClick={() => setDialog('delete')} aria-haspopup="dialog">
          {t('settings.deleteAccount')}
        </Button>
      </Section>

      <PasswordConfirmDialog
        open={dialog === 'deactivate'}
        onClose={() => setDialog(null)}
        title={t('settings.deactivateTitle')}
        body={t('settings.deactivateBody')}
        confirmLabel={t('settings.deactivate')}
        onConfirm={deactivate}
      />
      <PasswordConfirmDialog
        open={dialog === 'delete'}
        onClose={() => setDialog(null)}
        title={t('settings.deleteTitle')}
        body={t('settings.deleteBody')}
        confirmLabel={t('settings.deleteForever')}
        danger
        onConfirm={remove}
      />
    </>
  );
}
