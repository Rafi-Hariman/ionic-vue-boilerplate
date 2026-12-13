import { HttpError } from './errors.js';

export function text(value: unknown, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max)
    throw new HttpError(400, 'Data permintaan tidak valid.');
  return value.trim();
}
export function documentId(value: unknown): string {
  const id = text(value, 128);
  if (id === '.' || id === '..' || id.includes('/') || /^__.*__$/.test(id))
    throw new HttpError(400, 'Identitas dokumen tidak valid.');
  return id;
}
export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new HttpError(400, 'Data permintaan tidak valid.');
  return value as Record<string, unknown>;
}
export async function readJson(request: Request): Promise<Record<string, unknown>> {
  if (request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json')
    throw new HttpError(415, 'Gunakan data JSON.');
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'Data permintaan kosong.');
  const decoder = new TextDecoder();
  let raw = '';
  let size = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > 24000) {
        await reader.cancel();
        throw new HttpError(413, 'Data terlalu besar.');
      }
      raw += decoder.decode(chunk.value, { stream: true });
    }
    raw += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new HttpError(400, 'JSON tidak valid.');
  }
  return object(parsed);
}
