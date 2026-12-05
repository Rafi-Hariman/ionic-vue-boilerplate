import { defineStore } from 'pinia';
import { ref } from 'vue';

import { materialsService } from '@/services/materials';
import type { Material, MaterialProgress } from '@/types';

export const useMaterialsStore = defineStore('materials', () => {
  const items = ref<Material[]>([]);
  const progress = ref<MaterialProgress[]>([]);
  const loading = ref(false);
  const error = ref('');
  let generation = 0;
  const completing = new Map<string, Promise<MaterialProgress>>();

  async function load(userId: string): Promise<void> {
    const request = ++generation;
    loading.value = true;
    error.value = '';
    items.value = [];
    progress.value = [];
    try {
      const [materials, completed] = await Promise.all([materialsService.list(), materialsService.progress(userId)]);
      if (request === generation) {
        items.value = materials;
        progress.value = completed;
      }
    } catch (cause) {
      if (request === generation) error.value = cause instanceof Error ? cause.message : 'Materi gagal dimuat.';
      throw cause;
    } finally {
      if (request === generation) loading.value = false;
    }
  }

  function complete(userId: string, materialId: string): Promise<MaterialProgress> {
    const key = `${userId}:${materialId}`;
    const existing = completing.get(key);
    if (existing) return existing;
    const request = generation;
    const pending = materialsService
      .complete(userId, materialId)
      .then((item) => {
        if (
          request === generation &&
          !progress.value.some((value) => value.userId === userId && value.materialId === materialId)
        )
          progress.value.push(item);
        return item;
      })
      .catch((cause: unknown) => {
        if (request === generation) error.value = cause instanceof Error ? cause.message : 'Progres gagal disimpan.';
        throw cause;
      })
      .finally(() => {
        completing.delete(key);
      });
    completing.set(key, pending);
    return pending;
  }
  function reset(): void {
    ++generation;
    items.value = [];
    progress.value = [];
    error.value = '';
    loading.value = false;
  }
  return { items, progress, loading, error, load, complete, reset };
});
