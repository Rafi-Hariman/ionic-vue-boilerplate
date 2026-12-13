import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  browserSessionPersistence,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  type Auth,
} from 'firebase/auth';

import { runtimeConfig } from '@/config/runtime';

let instance: Auth | undefined;
let initialization: Promise<void> | undefined;
export function firebaseAuth(): Auth {
  if (!runtimeConfig.cloud) throw new Error('Login Google tersedia pada mode Firebase.');
  if (instance) return instance;
  const options = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
  if (Object.values(options).some((v) => !v || v.startsWith('YOUR_')))
    throw new Error('Konfigurasi Firebase belum lengkap. Hubungi pengelola TAMARA.');
  const app = getApps().find((entry) => entry.name === 'tamara-client') ?? initializeApp(options, 'tamara-client');
  instance = getAuth(app);
  instance.languageCode = 'id';
  return instance;
}
export async function initializeFirebaseSession(): Promise<void> {
  if (!initialization)
    initialization = (async () => {
      const auth = firebaseAuth();
      await setPersistence(auth, browserSessionPersistence);
      if (runtimeConfig.redirectEnabled) await getRedirectResult(auth);
      await auth.authStateReady();
    })().catch((error: unknown) => {
      initialization = undefined;
      throw error;
    });
  return initialization;
}
export async function googleSignIn(redirect = false): Promise<void> {
  const auth = firebaseAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await setPersistence(auth, browserSessionPersistence);
  if (redirect) {
    if (!runtimeConfig.redirectEnabled) throw new Error('Login pengalihan belum dikonfigurasi. Gunakan popup.');
    await signInWithRedirect(auth, provider);
  } else await signInWithPopup(auth, provider);
}
export async function firebaseSignOut(): Promise<void> {
  await signOut(firebaseAuth());
}
export function observeFirebaseSession(listener: (uid: string | null) => void): () => void {
  return onAuthStateChanged(firebaseAuth(), (user) => listener(user?.uid ?? null));
}
export function authError(cause: unknown): string {
  const code = cause && typeof cause === 'object' && 'code' in cause ? cause.code : '';
  const messages: Record<string, string> = {
    'auth/popup-closed-by-user': 'Login dibatalkan. Tekan Login untuk mencoba lagi.',
    'auth/cancelled-popup-request': 'Permintaan login sebelumnya dibatalkan. Coba lagi.',
    'auth/popup-blocked':
      'Popup diblokir browser. Izinkan popup untuk situs ini atau gunakan pilihan pengalihan jika tersedia.',
    'auth/unauthorized-domain': 'Domain aplikasi belum diizinkan di Firebase. Hubungi pengelola.',
    'auth/network-request-failed': 'Koneksi login terputus. Periksa jaringan lalu coba lagi.',
  };
  return typeof code === 'string' && messages[code]
    ? messages[code]!
    : cause instanceof Error && !String(code).startsWith('auth/')
      ? cause.message
      : 'Login belum berhasil. Silakan coba lagi.';
}
