import type { HttpMethod } from '../../../shared/contracts/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code = `HTTP_${status}`,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
export interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
  query?: Record<string, string | number | boolean | null | undefined>;
}
export interface HttpSession {
  uid: string;
  getIdToken(): Promise<string>;
}
export interface HttpClientConfig {
  /** Same-origin endpoint only: Firebase ID tokens must never go to arbitrary URLs. */
  endpoint: string;
  session(): HttpSession | null;
  fetch?: typeof fetch;
}
export interface HttpClient {
  get<T>(resource: string, options?: RequestOptions): Promise<T>;
  post<T>(resource: string | null, input: unknown, options?: RequestOptions): Promise<T>;
  put<T>(resource: string, input: unknown, options?: RequestOptions): Promise<T>;
  delete<T = void>(resource: string, options?: RequestOptions): Promise<T>;
}
export function createHttpClient(config: HttpClientConfig): HttpClient {
  if (!config.endpoint.startsWith('/') || config.endpoint.startsWith('//') || /[?#\\]/.test(config.endpoint))
    throw new Error('Endpoint API harus berupa path origin aplikasi.');
  async function request<T>(
    method: HttpMethod,
    resource: string | null,
    input: unknown,
    options: RequestOptions = {},
  ): Promise<T> {
    // Serialize before awaiting a token so caller mutations cannot change the payload.
    const payload = input === undefined ? undefined : JSON.stringify(input);
    const query = new URLSearchParams();
    if (resource !== null) query.set('resource', resource);
    for (const [key, value] of Object.entries(options.query ?? {})) {
      if (key === 'resource') throw new ApiError('Parameter layanan tidak dapat ditimpa.', 400);
      if (value !== undefined && value !== null) query.set(key, String(value));
    }
    const user = config.session();
    if (!user) throw new ApiError('Sesi berakhir. Silakan login kembali.', 401);
    const timeoutMs = options.timeoutMs ?? 50000;
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new ApiError('Batas waktu tidak valid.', 400);
    const controller = new AbortController();
    let timedOut = false;
    const cancel = () => controller.abort();
    options.signal?.addEventListener('abort', cancel, { once: true });
    if (options.signal?.aborted) cancel();
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    const checkSession = () => {
      if (config.session() !== user)
        throw new ApiError('Akun atau sesi berubah. Muat ulang halaman.', 401, 'SESSION_CHANGED');
    };
    // A single deadline includes token acquisition and response-body reading.
    const aborted = new Promise<never>((_, reject) => {
      const fail = () =>
        reject(
          new ApiError(
            timedOut ? 'Waktu tunggu habis. Muat ulang status sebelum mencoba lagi.' : 'Permintaan dibatalkan.',
            0,
            timedOut ? 'TIMEOUT' : 'ABORTED',
          ),
        );
      if (controller.signal.aborted) fail();
      else controller.signal.addEventListener('abort', fail, { once: true });
    });
    try {
      return await Promise.race([
        aborted,
        (async () => {
          const token = await user.getIdToken();
          checkSession();
          if (controller.signal.aborted) return await aborted;
          const suffix = query.toString();
          const response = await (config.fetch ?? globalThis.fetch)(`${config.endpoint}${suffix ? `?${suffix}` : ''}`, {
            method,
            headers: {
              Authorization: `Bearer ${token}`,
              ...(payload === undefined ? {} : { 'Content-Type': 'application/json' }),
            },
            body: payload,
            signal: controller.signal,
            cache: 'no-store',
            credentials: 'same-origin',
            redirect: 'error',
          });
          const body: unknown = response.status === 204 ? null : await response.json().catch(() => null);
          checkSession();
          if (!response.ok) {
            const error = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
            throw new ApiError(
              typeof error.error === 'string' ? error.error : 'Data belum dapat diproses. Silakan coba lagi.',
              response.status,
              typeof error.code === 'string' ? error.code : undefined,
            );
          }
          if (response.status === 204) return undefined as T;
          if (!body || typeof body !== 'object' || !('data' in body))
            throw new ApiError('Respons server tidak valid. Hubungi pengelola.', 502, 'INVALID_RESPONSE');
          return body.data as T;
        })(),
      ]);
    } catch (cause) {
      checkSession();
      if (cause instanceof ApiError) throw cause;
      if (controller.signal.aborted) return await aborted;
      throw new ApiError(
        'Koneksi atau sesi gagal. Muat ulang status sebelum mencoba lagi.',
        0,
        'NETWORK_OR_SESSION_ERROR',
      );
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', cancel);
    }
  }
  return {
    get: <T>(resource: string, options?: RequestOptions) => request<T>('GET', resource, undefined, options),
    post: <T>(resource: string | null, input: unknown, options?: RequestOptions) =>
      request<T>('POST', resource, input, options),
    put: <T>(resource: string, input: unknown, options?: RequestOptions) => request<T>('PUT', resource, input, options),
    delete: <T = void>(resource: string, options?: RequestOptions) =>
      request<T>('DELETE', resource, undefined, options),
  };
}
