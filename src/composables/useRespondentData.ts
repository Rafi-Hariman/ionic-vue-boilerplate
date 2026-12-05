import { computed, ref } from 'vue';
import type { ComputedRef, Ref } from 'vue';

import { useAuthStore } from '@/stores/auth';
import { useMaterialsStore } from '@/stores/materials';
import { useSurveysStore } from '@/stores/surveys';

interface RespondentData {
  auth: ReturnType<typeof useAuthStore>;
  materials: ReturnType<typeof useMaterialsStore>;
  surveys: ReturnType<typeof useSurveysStore>;
  loading: Ref<boolean>;
  error: Ref<string>;
  load: () => Promise<void>;
  pretestDone: ComputedRef<boolean>;
  posttestDone: ComputedRef<boolean>;
  completedIds: ComputedRef<Set<string>>;
  completedCount: ComputedRef<number>;
  allMaterialsDone: ComputedRef<boolean>;
}

export function useRespondentData(): RespondentData {
  const auth = useAuthStore();
  const materials = useMaterialsStore();
  const surveys = useSurveysStore();
  const loading = ref(true);
  const error = ref('');
  let generation = 0;
  async function load(): Promise<void> {
    const userId = auth.user?.id;
    if (!userId) return;
    const request = ++generation;
    loading.value = true;
    error.value = '';
    const results = await Promise.allSettled([materials.load(userId), surveys.load(userId)]);
    if (request !== generation || auth.user?.id !== userId) return;
    const failure = results.find((result) => result.status === 'rejected');
    if (failure?.status === 'rejected') {
      error.value = failure.reason instanceof Error ? failure.reason.message : 'Data belum dapat dimuat.';
    }
    loading.value = false;
  }
  const pretestDone = computed(() =>
    surveys.items.some((item) => item.survey.type === 'pretest' && item.status === 'completed'),
  );
  const posttestDone = computed(() =>
    surveys.items.some((item) => item.survey.type === 'posttest' && item.status === 'completed'),
  );
  const completedIds = computed(
    () => new Set(materials.progress.filter((item) => item.userId === auth.user?.id).map((item) => item.materialId)),
  );
  const completedCount = computed(() => materials.items.filter((item) => completedIds.value.has(item.id)).length);
  const allMaterialsDone = computed(() => materials.items.every((item) => completedIds.value.has(item.id)));
  return {
    auth,
    materials,
    surveys,
    loading,
    error,
    load,
    pretestDone,
    posttestDone,
    completedIds,
    completedCount,
    allMaterialsDone,
  };
}
