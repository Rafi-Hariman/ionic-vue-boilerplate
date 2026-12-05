import { onIonViewDidLeave, onIonViewWillEnter } from '@ionic/vue';
import { onBeforeUnmount, ref, shallowRef, watch, type Ref, type ShallowRef } from 'vue';

import { useAuthStore } from '@/stores/auth';

interface AdminData<T> {
  data: ShallowRef<T | null>;
  loading: Ref<boolean>;
  error: Ref<string>;
  load: () => Promise<void>;
}

export function useAdminData<T>(fetchData: () => Promise<T>): AdminData<T> {
  const auth = useAuthStore();
  const data = shallowRef<T | null>(null);
  const loading = ref(true);
  const error = ref('');
  let generation = 0;
  async function load(): Promise<void> {
    const userId = auth.user?.id;
    if (!userId || auth.user?.role !== 'admin') return;
    const request = ++generation;
    loading.value = true;
    error.value = '';
    data.value = null;
    try {
      const result = await fetchData();
      if (request === generation && auth.user?.id === userId) data.value = result;
    } catch (cause) {
      if (request === generation) error.value = cause instanceof Error ? cause.message : 'Data belum dapat dimuat.';
    } finally {
      if (request === generation) loading.value = false;
    }
  }
  function clear(): void {
    ++generation;
    data.value = null;
  }
  onIonViewWillEnter(load);
  onIonViewDidLeave(clear);
  onBeforeUnmount(clear);
  watch(() => auth.user?.id, clear);
  return { data, loading, error, load };
}
