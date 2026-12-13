import { describe, expect, it } from 'vitest';

import { validateBuildEnv } from '../../server/build-env';

const production = {
  VERCEL: '1',
  VERCEL_ENV: 'production',
  VITE_DATA_MODE: 'firebase',
  VITE_FIREBASE_PROJECT_ID: 'project',
  VITE_FIREBASE_APP_ID: 'app',
  VITE_FIREBASE_AUTH_DOMAIN: 'project.firebaseapp.com',
  VITE_FIREBASE_API_KEY: 'test',
  FIREBASE_PROJECT_ID: 'project',
  FIREBASE_CLIENT_EMAIL: 'test@example.test',
  FIREBASE_PRIVATE_KEY: 'test',
  TAMARA_BACKEND_ENABLED: 'true',
  TAMARA_APP_ORIGIN: 'https://modul-interaktif-web.vercel.app',
};

describe('TAMARA production build', () => {
  it('accepts Firebase on the live origin', () => expect(() => validateBuildEnv(production)).not.toThrow());
  it.each([
    ['VITE_DATA_MODE', 'demo'],
    ['VITE_DATA_MODE', ''],
    ['VITE_DESIGN_PREVIEW', 'true'],
    ['VITE_FIREBASE_APP_ID', 'YOUR_APP_ID'],
    ['TAMARA_BACKEND_ENABLED', 'false'],
    ['FIREBASE_PROJECT_ID', 'other'],
    ['FIREBASE_PRIVATE_KEY', ''],
    ['TAMARA_APP_ORIGIN', 'http://localhost:8100'],
    ['FIRESTORE_EMULATOR_HOST', 'localhost:8080'],
  ])('rejects invalid %s', (key, value) => {
    expect(() => validateBuildEnv({ ...production, [key]: value })).toThrow(key);
  });
  it('requires Gemini settings when enabled', () => {
    expect(() => validateBuildEnv({ ...production, TAMARA_AI_ENABLED: 'true' })).toThrow('GEMINI_API_KEY');
  });
});
