import { HttpError } from './errors.js';

export async function respond(handler: () => Promise<unknown>): Promise<Response> {
  const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
  try {
    return Response.json({ data: await handler() }, { headers });
  } catch (cause) {
    const known = cause instanceof HttpError;
    // Never expose credentials, PII, provider output or internal exception details.
    return Response.json(
      {
        error: known ? cause.message : 'Server belum dapat memproses permintaan. Hubungi pengelola.',
        code: known ? cause.code : 'SERVICE_UNAVAILABLE',
      },
      { status: known ? cause.status : 503, headers },
    );
  }
}
