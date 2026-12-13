import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

import { useAuthStore } from './auth';

import {
  createAssessmentSubmission,
  isValidAssessmentAnswer,
  type AssessmentAnswers,
  type AssessmentSubmission,
} from '@/services/assessments';


/** Transient UI preview; never writes to participant progress or storage. */
export const useAssessmentPreviewStore = defineStore('assessment-preview', () => {
  const auth = useAuthStore();
  const answers = ref<AssessmentAnswers>({});
  const submission = ref<AssessmentSubmission | null>(null);
  function reset(): void {
    answers.value = {};
    submission.value = null;
  }
  function answer(index: number, value: number): void {
    if (!import.meta.env.DEV || submission.value || !isValidAssessmentAnswer(index, value)) return;
    answers.value = { ...answers.value, [index]: value };
  }
  function submit(): void {
    if (!import.meta.env.DEV || submission.value) return;
    submission.value = createAssessmentSubmission('posttest', answers.value);
  }
  watch(() => auth.user?.id, reset, { flush: 'sync' });
  return { answers, submission, answer, submit, reset };
});
