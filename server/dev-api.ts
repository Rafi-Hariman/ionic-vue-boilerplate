import { Readable } from 'node:stream';
import type { Plugin } from 'vite';

/** Serve the same Function locally; credentials stay in the Vite Node process. */
export function localApi(environment: Record<string, string>): Plugin {
  return {
    name: 'tamara-local-api',
    apply: 'serve',
    configureServer(server) {
      for (const key of [
        'FIREBASE_PROJECT_ID',
        'FIREBASE_CLIENT_EMAIL',
        'FIREBASE_PRIVATE_KEY',
        'GOOGLE_APPLICATION_CREDENTIALS',
        'GEMINI_API_KEY',
        'GEMINI_MODEL',
        'TAMARA_BACKEND_ENABLED',
        'TAMARA_AI_ENABLED',
      ]) {
        if (environment[key] !== undefined) process.env[key] = environment[key];
      }
      server.middlewares.use(async (incoming, outgoing, next) => {
        if (incoming.url?.split('?')[0] !== '/api/tamara') return next();
        try {
          const origin = `http://localhost:${incoming.socket.localPort}`;
          process.env.TAMARA_APP_ORIGIN = origin;
          const headers = new Headers();
          for (const [key, value] of Object.entries(incoming.headers)) {
            if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
          }
          const method = incoming.method ?? 'GET';
          const init: RequestInit & { duplex?: 'half' } = { method, headers };
          if (method !== 'GET' && method !== 'HEAD') {
            init.body = Readable.toWeb(incoming) as ReadableStream<Uint8Array>;
            init.duplex = 'half';
          }
          const module = (await server.ssrLoadModule('/api/tamara.ts')) as {
            default: { fetch(request: Request): Promise<Response> };
          };
          const response = await module.default.fetch(new Request(new URL(incoming.url, origin), init));
          outgoing.statusCode = response.status;
          response.headers.forEach((value, key) => outgoing.setHeader(key, value));
          outgoing.end(Buffer.from(await response.arrayBuffer()));
        } catch {
          outgoing.statusCode = 503;
          outgoing.setHeader('Content-Type', 'application/json');
          outgoing.end(
            JSON.stringify({
              error: 'API lokal belum tersedia. Periksa konfigurasi server.',
              code: 'SERVICE_UNAVAILABLE',
            }),
          );
        }
      });
    },
  };
}
