import { defineStore } from 'pinia';
import { computed, ref, toRaw } from 'vue';

import { useAuthStore } from './auth';

import { learningContent, learningService, type LearningState, type MediaKind } from '@/services/learning';

export const useLearningStore = defineStore('learning', () => {
  const data = ref<LearningState | null>(null);
  const error = ref('');
  const now = ref(Date.now());
  function refreshClock(): void {
    now.value = Date.now();
  }
  const content = learningContent;
  const allMedia = computed(() => !!data.value && Object.values(data.value.media).every(Boolean));
  const ready = computed(() => allMedia.value && data.value?.ai !== 'pending');
  const postAvailable = computed(
    () => ready.value && !!data.value?.schedule && Date.parse(data.value.schedule) <= now.value,
  );
  const progress = computed(() =>
    data.value
      ? Math.round(
          ((Number(data.value.pre !== null) +
            Object.values(data.value.media).filter(Boolean).length +
            Number(data.value.ai !== 'pending') +
            Number(data.value.post !== null)) /
            6) *
            100,
        )
      : 0,
  );
  function load(): void {
    error.value = '';
    refreshClock();
    try {
      const user = useAuthStore().user;
      data.value = user ? learningService.load(user) : null;
    } catch {
      error.value = 'Pembelajaran belum dapat dimuat. Silakan coba lagi.';
    }
  }
  function save(): void {
    const user = useAuthStore().user;
    if (user && data.value) learningService.save(user.id, toRaw(data.value));
  }
  function complete(kind: MediaKind): void {
    if (data.value?.pre === null || !data.value) return;
    data.value.media[kind] = true;
    save();
  }
  return { data, error, content, allMedia, ready, postAvailable, progress, load, save, complete, refreshClock };
});
