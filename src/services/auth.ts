import { profileService } from './auth/profile';
import { initializeFirebaseSession, googleSignIn, firebaseAuth, firebaseSignOut, authError } from './firebase';
import { delay, readDatabase, writeDatabase } from './mock/database';
import { demoUsers } from './mock/seed';
import { storageService } from './storage';

import { runtimeConfig } from '@/config/runtime';
import type { LoginInput, RegisterInput, User } from '@/types';
import { isValidEmail, validateRegistration } from '@/utils/validation';

export interface AuthService {
  login(input: LoginInput): Promise<User>;
  loginPresentation(email: string): Promise<User>;
  loginGoogle(redirect?: boolean): Promise<User | null>;
  register(input: RegisterInput): Promise<User>;
  restoreSession(): Promise<User | null>;
  logout(): Promise<void>;
  requestPasswordReset(email: string): Promise<string>;
}

async function digest(password: string, userId: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${userId}:${password}`);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export const authService: AuthService = {
  async loginGoogle(redirect = false) {
    try {
      await googleSignIn(redirect);
      if (redirect) return null;
      return await profileService.sync();
    } catch (cause) {
      throw new Error(authError(cause), { cause });
    }
  },
  async loginPresentation(email) {
    if (runtimeConfig.cloud) throw new Error('Gunakan tombol Login Google.');
    const normalized = email.trim().toLowerCase();
    if (!isValidEmail(normalized)) throw new Error('Masukkan alamat email yang valid.');
    const db = readDatabase();
    let user = db.users.find((entry) => entry.email === normalized);
    if (!user) {
      user = {
        id: crypto.randomUUID(),
        email: normalized,
        name: normalized === 'admin@gmail.com' ? 'Admin' : 'Peserta',
        role: normalized === 'admin@gmail.com' ? 'admin' : 'respondent',
        consentAt: null,
      };
      db.users.push(user);
    }
    // Explicit presentation allowlist. This is not Google authentication or production authorization.
    user.role = normalized === 'admin@gmail.com' ? 'admin' : 'respondent';
    writeDatabase(db);
    await this.logout();
    storageService.write('session', { userId: user.id }, 'session');
    return structuredClone(user);
  },
  async login(input) {
    if (runtimeConfig.cloud) throw new Error('Gunakan tombol Login Google.');
    await delay();
    const db = readDatabase();
    const user = db.users.find((item) => item.email === input.email.trim().toLowerCase());
    const credential = user && db.credentials.find((item) => item.userId === user.id);
    const valid =
      user &&
      (credential
        ? credential.digest === (await digest(input.password, user.id))
        : demoUsers.some((demo) => demo.id === user.id) && input.password === 'demo12345');
    if (!user || !valid) throw new Error('Email or password is incorrect.');
    // Do not carry a previous user's drafts into the next session.
    await this.logout();
    storageService.write('session', { userId: user.id }, input.remember ? 'local' : 'session');
    return structuredClone(user);
  },
  async register(input) {
    if (runtimeConfig.cloud) throw new Error('Akun dibuat melalui Login Google.');
    await delay();
    if (Object.keys(validateRegistration(input)).length) throw new Error('Check your registration details.');
    const id = crypto.randomUUID();
    const passwordDigest = await digest(input.password, id);
    const db = readDatabase();
    const email = input.email.trim().toLowerCase();
    if (db.users.some((user) => user.email === email)) throw new Error('This email address is already in use.');
    const user: User = { id, email, name: input.name.trim(), role: 'respondent', consentAt: null };
    db.users.push(user);
    db.credentials.push({ userId: id, digest: passwordDigest });
    writeDatabase(db);
    return structuredClone(user);
  },
  async restoreSession() {
    if (runtimeConfig.cloud) {
      try {
        await initializeFirebaseSession();
        return firebaseAuth().currentUser ? await profileService.sync() : null;
      } catch (cause) {
        throw new Error(authError(cause), { cause });
      }
    }
    await delay();
    const stored = storageService.read('session', 'session') ?? storageService.read('session', 'local');
    if (stored === null) return null;
    if (typeof stored !== 'object' || !('userId' in stored) || typeof stored.userId !== 'string') {
      throw new Error('Sesi tidak valid. Silakan masuk kembali.');
    }
    const user = readDatabase().users.find((item) => item.id === stored.userId);
    if (!user) {
      storageService.remove('session', 'local');
      storageService.remove('session', 'session');
      return null;
    }
    return structuredClone(user);
  },
  async logout() {
    if (runtimeConfig.cloud) {
      await firebaseSignOut();
      return;
    }
    const failures: unknown[] = [];
    for (const scope of ['local', 'session'] as const) {
      for (const operation of [
        () => storageService.remove('session', scope),
        () => storageService.removePrefix('draft:', scope),
      ]) {
        try {
          operation();
        } catch (error) {
          failures.push(error);
        }
      }
    }
    if (failures.length) throw new Error('Sesi atau draft belum dapat dihapus. Coba lagi.');
  },
  async requestPasswordReset(email) {
    if (runtimeConfig.cloud) return 'TAMARA memakai akun Google. Kelola pemulihan akun melalui Google.';
    await delay();
    if (!isValidEmail(email)) throw new Error('Enter a valid email address.');
    return 'If an account exists for this email, you will receive reset instructions. Demo only: no email is sent.';
  },
};
