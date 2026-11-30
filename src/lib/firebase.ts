import type { Auth } from 'firebase/auth';
import { config } from '@/config';

/**
 * Firebase is used on the client ONLY for phone-number OTP (Firebase Phone Auth).
 * The resulting ID token is sent to our API, which verifies it server-side.
 * No Firestore/Storage access happens from the browser.
 *
 * The SDK is loaded lazily, so it isn't part of the main bundle.
 */
export const isFirebaseConfigured = Boolean(
  config.firebase.apiKey && config.firebase.authDomain && config.firebase.projectId,
);

export type FirebaseAuthModule = typeof import('firebase/auth');

let loading: Promise<{ auth: Auth; fb: FirebaseAuthModule }> | undefined;

export function loadFirebaseAuth(): Promise<{ auth: Auth; fb: FirebaseAuthModule }> {
  if (!isFirebaseConfigured) return Promise.reject(new Error('Firebase is not configured'));
  loading ??= Promise.all([import('firebase/app'), import('firebase/auth')]).then(([appMod, fb]) => {
    const app = appMod.initializeApp({
      apiKey: config.firebase.apiKey,
      authDomain: config.firebase.authDomain,
      projectId: config.firebase.projectId,
      appId: config.firebase.appId,
    });
    const auth = fb.getAuth(app);
    if (config.firebase.authEmulatorUrl) {
      fb.connectAuthEmulator(auth, config.firebase.authEmulatorUrl, { disableWarnings: true });
    }
    return { auth, fb };
  });
  return loading;
}
