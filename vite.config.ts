import legacy from '@vitejs/plugin-legacy';
import vue from '@vitejs/plugin-vue';
import path from 'path';
import { loadEnv, type ViteDevServer, type PreviewServer } from 'vite';
import { defineConfig } from 'vitest/config';

import { validateBuildEnv } from './server/build-env';
import { localApi } from './server/dev-api';

// The sandboxed flipbook loads local fonts from an opaque origin.
function serveBookFonts(server: ViteDevServer | PreviewServer): void {
  server.middlewares.use((req, res, next) => {
    if (/^\/fonts\/(fredoka|nunito)-\d+\.ttf(?:\?|$)/.test(req.url ?? ''))
      res.setHeader('Access-Control-Allow-Origin', '*');
    next();
  });
}

// https://vitejs.dev/config/
export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (command === 'build') {
    if (process.env.NODE_ENV !== 'production') throw new Error('Build TAMARA memerlukan NODE_ENV=production.');
    validateBuildEnv(env);
  }
  return {
    plugins: [
      vue(),
      legacy(),
      { name: 'flipbook-fonts', configureServer: serveBookFonts, configurePreviewServer: serveBookFonts },
      command === 'serve' && !isPreview && localApi(env),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    test: {
      globals: true,
      env: { VITE_DATA_MODE: 'demo', VITE_DESIGN_PREVIEW: 'false' },
      environment: 'jsdom',
      // Playwright e2e specs live in tests/e2e.
      include: ['tests/unit/**/*.spec.{js,ts}'],
    },
  };
});
