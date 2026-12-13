import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';


import { useAuthStore } from './auth';
import { useLearningStore } from './learning';

import type { FlipbookProgress, FlipbookSession } from '@/services/flipbook';

export const useFlipbookStore = defineStore('flipbook', () => {
  const auth = useAuthStore();
  const learning = useLearningStore();
  const pending = ref<FlipbookProgress | null>(null);
  const error = ref('');
  const saving = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let generation = 0;
  const session = computed<FlipbookSession | null>(() =>
    pending.value
      ? { progress: pending.value, logs: learning.data?.flipbook?.logs ?? [] }
      : (learning.data?.flipbook ?? null),
  );
  watch(
    () => auth.user?.id,
    () => {
      generation++;
      clearTimeout(timer);
      pending.value = null;
      error.value = '';
      saving.value = false;
    },
    { flush: 'sync' },
  );
  async function load(): Promise<void> {
    clearTimeout(timer);
    if (pending.value) await flush();
    if (!learning.data || learning.loadedFor !== auth.user?.id) await learning.load();
    if (learning.error) throw new Error(learning.error);
    if (!learning.data || learning.loadedFor !== auth.user?.id) throw new Error('Muat ulang materi untuk melanjutkan.');
  }
  async function flush(): Promise<void> {
    clearTimeout(timer);
    const progress = pending.value;
    if (!progress || !auth.user) return;
    const context = generation;
    saving.value = true;
    try {
      await learning.recordFlipbook({
        page: progress.page,
        total: progress.total,
        visited: [...progress.visited],
        missions: [...progress.missions],
      });
      if (context === generation) {
        if (pending.value === progress) pending.value = null;
        error.value = '';
      }
    } catch (cause) {
      if (context === generation)
        error.value = cause instanceof Error ? cause.message : 'Progres buku belum tersimpan. Coba lagi.';
    } finally {
      if (context === generation) saving.value = false;
    }
  }
  function record(progress: FlipbookProgress): void {
    pending.value = progress;
    clearTimeout(timer);
    timer = setTimeout(() => {
      void flush();
    }, 800);
  }
  return { session, error, saving, load, record, flush };
});
