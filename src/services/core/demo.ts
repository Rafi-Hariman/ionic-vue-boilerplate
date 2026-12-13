import { ApiError } from './http';

import { runtimeConfig } from '@/config/runtime';
/** Legacy boilerplate CRUD is not the V3 research model. Never mix its mock data into cloud sessions. */
export function requireDemoService(): void {
  if (runtimeConfig.cloud)
    throw new ApiError(
      'Layanan ini tidak tersedia untuk sesi Anda.',
      501,
      'DEMO_ONLY',
    );
}
