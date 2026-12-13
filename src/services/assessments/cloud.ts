import { assessmentInstrument, type AssessmentType } from '../../../shared/assessments';
import type { LearningEnvelope } from '../../../shared/learning';
import { apiClient } from '../core/client';
import type { RequestOptions } from '../core/http';

export const cloudAssessmentService = {
  start: (
    type: AssessmentType,
    instrumentVersion: string = assessmentInstrument.version,
    options?: RequestOptions,
  ): Promise<LearningEnvelope> => apiClient.post('assessments/start', { type, instrumentVersion }, options),
  saveAnswer: (
    type: AssessmentType,
    index: number,
    answer: number,
    instrumentVersion: string = assessmentInstrument.version,
    options?: RequestOptions,
    revision?: number,
  ): Promise<LearningEnvelope> =>
    apiClient.put('assessments/answers', { type, index, answer, instrumentVersion, revision }, options),
  submit: (
    type: AssessmentType,
    instrumentVersion: string = assessmentInstrument.version,
    options?: RequestOptions,
    revision?: number,
  ): Promise<LearningEnvelope> =>
    apiClient.post('assessments/submissions', { type, instrumentVersion, revision }, options),
};
