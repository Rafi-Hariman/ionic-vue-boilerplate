import type { FlipbookProgress } from '../../../shared/flipbook';
import type { LearningEnvelope, MediaKind } from '../../../shared/learning';
import { apiClient } from '../core/client';
import type { RequestOptions } from '../core/http';

export const cloudLearningService = {
  load: (options?: RequestOptions): Promise<LearningEnvelope> => apiClient.get('learning', options),
  complete: (kind: MediaKind, progress?: FlipbookProgress, options?: RequestOptions): Promise<LearningEnvelope> =>
    apiClient.put('learning/media', { kind, confirmed: true, ...(progress ? { progress } : {}) }, options),
  recordFlipbook: (progress: FlipbookProgress, options?: RequestOptions): Promise<LearningEnvelope> =>
    apiClient.put('learning/flipbook', { progress }, options),
};
