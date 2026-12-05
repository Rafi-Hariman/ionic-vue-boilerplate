<template>
  <IonPage
    ><IonContent
      ><main class="session-page respondent-page">
        <PageHeader title="Materi" subtitle="Pelajari satu per satu, sesuai waktu Anda." />
        <SkeletonList v-if="loading" />
        <ErrorState v-else-if="error" :message="error" @retry="load" />
        <template v-else>
          <p class="muted-copy" role="status">{{ completedCount }} dari {{ materials.items.length }} materi selesai</p>
          <section v-if="!pretestDone" class="app-card section-stack">
            <h2>Materi masih terkunci</h2>
            <p>Selesaikan pre-test terlebih dahulu untuk mulai belajar.</p>
            <RouterLink class="text-action" to="/app/surveys">Buka kuesioner</RouterLink>
          </section>
          <PillInput
            v-model="search"
            label="Cari materi"
            type="search"
            inputmode="search"
            placeholder="Cari judul atau topik"
            :icon="searchOutline"
          />
          <div class="category-filters" role="group" aria-label="Kategori materi">
            <button
              v-for="item in categories"
              :key="item"
              type="button"
              :aria-pressed="category === item"
              @click="category = item"
            >
              {{ item }}
            </button>
          </div>
          <EmptyState
            v-if="!materials.items.length"
            message="Belum ada materi yang tersedia."
            button-text="Muat ulang"
            @action="load"
          />
          <EmptyState
            v-else-if="!filtered.length"
            message="Tidak ada materi yang cocok dengan pencarian Anda."
            button-text="Hapus filter"
            @action="resetFilters"
          />
          <div v-else class="material-grid">
            <MaterialCard
              v-for="item in filtered"
              :key="item.id"
              v-bind="item"
              :completed="completedIds.has(item.id)"
              :disabled="!pretestDone"
              @open="router.push(`/app/materials/${item.id}`)"
            />
          </div>
          <p class="example-note">Konten contoh untuk demonstrasi penelitian, bukan saran medis.</p>
        </template>
      </main></IonContent
    ></IonPage
  >
</template>
<script setup lang="ts">
import { IonContent, IonPage, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { searchOutline } from 'ionicons/icons';
import PageHeader from '@/components/app/PageHeader.vue';
import SkeletonList from '@/components/app/SkeletonList.vue';
import ErrorState from '@/components/app/ErrorState.vue';
import EmptyState from '@/components/app/EmptyState.vue';
import MaterialCard from '@/components/app/MaterialCard.vue';
import PillInput from '@/components/auth/PillInput.vue';
import { useRespondentData } from '@/composables/useRespondentData';
const { materials, loading, error, load, pretestDone, completedIds, completedCount } = useRespondentData();
const router = useIonRouter();
const search = ref('');
const category = ref('Semua');
const categories = computed(() => ['Semua', ...new Set(materials.items.map((item) => item.category))]);
const filtered = computed(() =>
  materials.items.filter(
    (item) =>
      (category.value === 'Semua' || item.category === category.value) &&
      `${item.title} ${item.category}`.toLocaleLowerCase('id').includes(search.value.trim().toLocaleLowerCase('id')),
  ),
);
function resetFilters(): void {
  search.value = '';
  category.value = 'Semua';
}
onIonViewWillEnter(async () => {
  await load();
  if (!categories.value.includes(category.value)) category.value = 'Semua';
});
</script>
