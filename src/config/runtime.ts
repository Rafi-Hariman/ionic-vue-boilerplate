// Only a local development server can opt into browser fixtures or design preview.
const local = import.meta.env.DEV && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const mode = local ? (import.meta.env.VITE_DATA_MODE ?? 'firebase') : 'firebase';
const designPreview = local && import.meta.env.VITE_DESIGN_PREVIEW === 'true';
if (mode !== 'demo' && mode !== 'firebase') throw new Error('VITE_DATA_MODE harus demo atau firebase.');
export const runtimeConfig = {
  mode,
  cloud: mode === 'firebase' && !designPreview,
  designPreview,
  redirectEnabled: import.meta.env.VITE_AUTH_REDIRECT_ENABLED === 'true',
} as const;
