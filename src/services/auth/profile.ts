import type { Profile } from '../../../shared/contracts/api';
import { apiClient } from '../core/client';
import type { RequestOptions } from '../core/http';

export const profileService = {
  sync: (options?: RequestOptions): Promise<Profile> => apiClient.post('profile', {}, options),
};
