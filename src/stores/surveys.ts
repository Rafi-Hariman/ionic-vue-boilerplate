import { defineStore } from 'pinia';
import { ref } from 'vue';

import { surveysService } from '@/services/surveys';
import type { Submission, SurveyItem } from '@/types';

export const useSurveysStore = defineStore('surveys', () => {
  const items = ref<SurveyItem[]>([]);
  const submissions = ref<Submission[]>([]);
  const loading = ref(false);
  const submitting = ref(false);
  const error = ref('');
  let generation = 0;
  const pending = new Map<string, Promise<Submission>>();

  async function load(userId: string): Promise<void> {
    const request = ++generation;
    loading.value = true;
    error.value = '';
    items.value = [];
    submissions.value = [];
    try {
      const [surveys, sent] = await Promise.all([surveysService.list(userId), surveysService.submissions(userId)]);
      if (request === generation) {
        items.value = surveys;
        submissions.value = sent;
      }
    } catch (cause) {
      if (request === generation) error.value = cause instanceof Error ? cause.message : 'Kuesioner gagal dimuat.';
      throw cause;
    } finally {
      if (request === generation) loading.value = false;
    }
  }

  function submit(userId: string, surveyId: string, answers: Record<string, string>): Promise<Submission> {
    const key = `${userId}:${surveyId}`;
    const existing = pending.get(key);
    if (existing) return existing;
    const request = generation;
    submitting.value = true;
    error.value = '';
    const task = surveysService
      .submit(userId, surveyId, answers)
      .then((submission) => {
        if (request === generation) {
          submissions.value.push(submission);
          const item = items.value.find((value) => value.survey.id === surveyId);
          if (item) item.status = 'completed';
        }
        return submission;
      })
      .catch((cause: unknown) => {
        if (request === generation) error.value = cause instanceof Error ? cause.message : 'Jawaban gagal dikirim.';
        throw cause;
      })
      .finally(() => {
        pending.delete(key);
        submitting.value = pending.size > 0;
      });
    pending.set(key, task);
    return task;
  }
  function reset(): void {
    ++generation;
    items.value = [];
    submissions.value = [];
    error.value = '';
    loading.value = false;
  }
  return { items, submissions, loading, submitting, error, load, submit, reset };
});
