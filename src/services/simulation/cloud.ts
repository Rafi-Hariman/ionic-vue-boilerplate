import type { SimulationTurnInput } from '../../../shared/contracts/api';
import type { LearningEnvelope } from '../../../shared/learning';
import { apiClient } from '../core/client';
import type { RequestOptions } from '../core/http';

export const cloudSimulationService = {
  sendTurn: (input: SimulationTurnInput, options?: RequestOptions): Promise<LearningEnvelope> =>
    apiClient.post('simulation/turns', input, options),
  skip: (options?: RequestOptions): Promise<LearningEnvelope> =>
    apiClient.put('simulation/decision', { action: 'simulationSkip' }, options),
  complete: (options?: RequestOptions): Promise<LearningEnvelope> =>
    apiClient.put('simulation/decision', { action: 'simulationComplete' }, options),
};
