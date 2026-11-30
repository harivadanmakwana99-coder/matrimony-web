import type { ConfirmationResult, RecaptchaVerifier } from 'firebase/auth';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { inputClass } from '@/components/ui/TextField';
import { authApi } from '@/features/auth/authApi';
import { useAuth } from '@/features/auth/AuthProvider';
import { ApiError } from '@/lib/apiClient';
import { useErrorMessage } from '@/lib/errors';
import { isFirebaseConfigured, loadFirebaseAuth } from '@/lib/firebase';
import { StatusBadge, VerificationCard } from './VerificationCard';

const RESEND_SECONDS = 30;

function firebaseErrorKey(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  if (code === 'auth/invalid-verification-code') return 'verification.otpInvalid';
  if (code === 'auth/code-expired') return 'verification.otpExpired';
  if (code === 'auth/too-many-requests' || code === 'auth/quota-exceeded') return 'verification.otpTooMany';
  return 'verification.otpFailed';
}

export function PhoneVerificationCard() {
  const { t, i18n } = useTranslation();
  const toMessage = useErrorMessage();
  const { user, setUser } = useAuth();

  const [phase, setPhase] = useState<'idle' | 'sending' | 'codeSent' | 'verifying'>('idle');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  const recaptchaEl = useRef<HTMLDivElement>(null);
  const verifier = useRef<RecaptchaVerifier | null>(null);
  const confirmation = useRef<ConfirmationResult | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  useEffect(() => () => verifier.current?.clear(), []);

  if (!user) return null;
  const verified = user.mobileVerified;

  const resetRecaptcha = () => {
    verifier.current?.clear();
    verifier.current = null;
  };

  const sendOtp = async () => {
    setError(null);
    setPhase('sending');
    try {
      const { auth, fb } = await loadFirebaseAuth();
      auth.languageCode = i18n.resolvedLanguage ?? 'gu';
      verifier.current ??= new fb.RecaptchaVerifier(auth, recaptchaEl.current!, { size: 'invisible' });
      confirmation.current = await fb.signInWithPhoneNumber(auth, user.mobile, verifier.current);
      setPhase('codeSent');
      setCode('');
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      resetRecaptcha();
      setError(t(firebaseErrorKey(err)));
      setPhase(confirmation.current ? 'codeSent' : 'idle');
    }
  };

  const verifyOtp = async () => {
    if (!/^\d{6}$/.test(code)) {
      setError(t('validation.otpInvalid'));
      return;
    }
    if (!confirmation.current) return;
    setError(null);
    setPhase('verifying');
    try {
      const cred = await confirmation.current.confirm(code);
      const idToken = await cred.user.getIdToken();
      const res = await authApi.verifyMobile(idToken);
      // Firebase Auth was only a proof-of-possession step; drop its session.
      const { auth, fb } = await loadFirebaseAuth();
      await fb.signOut(auth).catch(() => undefined);
      setUser(res.user);
    } catch (err) {
      setError(err instanceof ApiError ? toMessage(err) : t(firebaseErrorKey(err)));
      setPhase('codeSent');
    }
  };

  return (
    <VerificationCard title={t('verification.mobileTitle')} badge={<StatusBadge verified={verified} />}>
      {verified ? (
        <p className="text-muted" dir="ltr">
          {user.mobile}
        </p>
      ) : !isFirebaseConfigured ? (
        <Alert tone="warning">{t('verification.otpNotConfigured')}</Alert>
      ) : (
        <div className="space-y-4">
          {error && <Alert tone="error">{error}</Alert>}

          {phase === 'idle' || phase === 'sending' ? (
            <>
              <p className="text-muted">
                {t('verification.sendOtpTo', { mobile: user.mobile })}
              </p>
              <Button onClick={sendOtp} loading={phase === 'sending'}>
                {t('verification.sendOtp')}
              </Button>
            </>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                void verifyOtp();
              }}
            >
              <p className="text-sm text-muted">{t('verification.otpSent', { mobile: user.mobile })}</p>
              <div className="space-y-1.5">
                <label htmlFor="otp" className="block text-sm font-semibold">
                  {t('verification.otpLabel')}
                </label>
                <input
                  id="otp"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  className={`${inputClass(false)} max-w-48 text-center text-2xl tracking-[0.5em]`}
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" loading={phase === 'verifying'}>
                  {t('verification.verifyOtp')}
                </Button>
                <Button variant="ghost" onClick={sendOtp} disabled={cooldown > 0 || phase === 'verifying'}>
                  {cooldown > 0 ? t('verification.resendOtpIn', { seconds: cooldown }) : t('verification.resendOtp')}
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
      <div ref={recaptchaEl} />
    </VerificationCard>
  );
}
