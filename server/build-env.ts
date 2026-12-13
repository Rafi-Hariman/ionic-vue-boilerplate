export function validateBuildEnv(env: Record<string, string | undefined>): void {
  const required = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_APP_ID',
  ];
  const vercel = env.VERCEL === '1' || !!env.VERCEL_ENV;
  if (vercel) {
    required.push('FIREBASE_PROJECT_ID', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY');
    if (env.TAMARA_AI_ENABLED === 'true') required.push('GEMINI_API_KEY', 'GEMINI_MODEL');
  }
  const invalid = required.filter((key) => !env[key]?.trim() || env[key]?.trim().startsWith('YOUR_'));
  if (env.VITE_DATA_MODE !== 'firebase') invalid.push('VITE_DATA_MODE=firebase');
  if (env.VITE_DESIGN_PREVIEW === 'true') invalid.push('VITE_DESIGN_PREVIEW=false');
  if (vercel) {
    if (env.TAMARA_BACKEND_ENABLED !== 'true') invalid.push('TAMARA_BACKEND_ENABLED=true');
    if (env.FIREBASE_PROJECT_ID !== env.VITE_FIREBASE_PROJECT_ID) invalid.push('FIREBASE_PROJECT_ID');
    const origin = env.TAMARA_APP_ORIGIN;
    const production = 'https://modul-interaktif-web.vercel.app';
    if (
      origin !== production &&
      !(env.VERCEL_ENV === 'preview' && env.VERCEL_URL && origin === 'https://' + env.VERCEL_URL)
    )
      invalid.push('TAMARA_APP_ORIGIN');
    for (const key of ['FIRESTORE_EMULATOR_HOST', 'FIREBASE_AUTH_EMULATOR_HOST', 'GOOGLE_APPLICATION_CREDENTIALS']) {
      if (env[key]) invalid.push(key);
    }
  }
  if (invalid.length) throw new Error('Periksa konfigurasi build TAMARA — ' + [...new Set(invalid)].join(', '));
}
