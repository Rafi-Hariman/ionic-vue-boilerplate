import type { TamaraCommand } from '../../shared/contracts/api';

import { apiClient } from './core/client';

export { ApiError } from './core/http';
/** Compatibility adapter. New consumers should use the domain services. */
export function tamaraApi<T>(input: TamaraCommand): Promise<T> {
  return apiClient.post<T>(null, input);
}
