<template>
  <section class="section-stack">
    <SkeletonList v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="$emit('retry')" />
    <template v-else>
      <div class="admin-filters">
        <PillInput
          v-model="search"
          label="Cari responden"
          type="search"
          inputmode="search"
          placeholder="Cari nama atau email"
          :icon="searchOutline"
        />
        <div class="admin-field">
          <label :id="statusId">Status responden</label>
          <IonSelect v-model="status" interface="popover" :aria-labelledby="statusId">
            <IonSelectOption value="all">Semua status</IonSelectOption>
            <IonSelectOption value="new">Belum pre-test</IonSelectOption>
            <IonSelectOption value="pre">Selesai pre-test</IonSelectOption>
            <IonSelectOption value="post">Selesai post-test</IonSelectOption>
          </IonSelect>
        </div>
      </div>
      <div class="section-heading">
        <p class="muted-copy" role="status">{{ filtered.length }} dari {{ data?.length ?? 0 }} responden</p>
        <button
          v-if="results"
          class="admin-button admin-button-primary action-end"
          type="button"
          :disabled="!filtered.length || exporting"
          @click="exportCsv"
        >
          {{ exporting ? 'Mengekspor…' : 'Ekspor CSV' }}
        </button>
      </div>
      <p v-if="exportError" class="save-error" role="alert">{{ exportError }}</p>
      <p v-if="results" class="example-note">
        CSV mengikuti pencarian dan filter. Skor kosong berarti belum dikirim; selisih = post-test − pre-test.
      </p>
      <EmptyState
        v-if="!data?.length"
        message="Belum ada responden terdaftar."
        button-text="Muat ulang"
        @action="$emit('retry')"
      />
      <EmptyState
        v-else-if="!filtered.length"
        message="Tidak ada responden yang cocok."
        button-text="Hapus filter"
        @action="resetFilters"
      />
      <template v-else>
        <table class="admin-table">
          <caption class="sr-only">
            {{
              results ? 'Hasil pre-test dan post-test responden' : 'Daftar dan status responden'
            }}
          </caption>
          <thead>
            <tr>
              <th scope="col">Responden</th>
              <template v-if="results"
                ><th scope="col">Pre-test</th>
                <th scope="col">Post-test</th>
                <th scope="col">Selisih</th></template
              ><template v-else
                ><th scope="col">Status</th>
                <th scope="col">Persetujuan</th></template
              >
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in filtered" :key="row.user.id">
              <th scope="row">
                <span>{{ row.user.name }}</span><span class="admin-email">{{ row.user.email }}</span>
              </th>
              <template v-if="results"
                ><td>{{ score(row.preScore) }}</td>
                <td>{{ score(row.postScore) }}</td>
                <td>{{ difference(row.difference) }}</td></template
              >
              <template v-else
                ><td>
                  <span class="status-badge">{{ statusLabel(row) }}</span>
                </td>
                <td>{{ row.user.consentAt ? 'Sudah tercatat' : 'Belum tercatat' }}</td></template
              >
            </tr>
          </tbody>
        </table>
        <div class="admin-record-cards">
          <article v-for="row in filtered" :key="row.user.id" class="app-card section-stack">
            <div>
              <h2>{{ row.user.name }}</h2>
              <p class="admin-email">{{ row.user.email }}</p>
            </div>
            <span class="status-badge">{{ statusLabel(row) }}</span>
            <dl v-if="results" class="admin-score-grid">
              <div>
                <dt>Pre-test</dt>
                <dd>{{ score(row.preScore) }}</dd>
              </div>
              <div>
                <dt>Post-test</dt>
                <dd>{{ score(row.postScore) }}</dd>
              </div>
              <div>
                <dt>Selisih</dt>
                <dd>{{ difference(row.difference) }}</dd>
              </div>
            </dl>
            <p v-else class="muted-copy">Persetujuan: {{ row.user.consentAt ? 'sudah tercatat' : 'belum tercatat' }}</p>
          </article>
        </div>
      </template>
    </template>
  </section>
</template>
<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { IonSelect, IonSelectOption } from '@ionic/vue';
import { searchOutline } from 'ionicons/icons';
import PillInput from '@/components/auth/PillInput.vue';
import SkeletonList from '@/components/app/SkeletonList.vue';
import ErrorState from '@/components/app/ErrorState.vue';
import EmptyState from '@/components/app/EmptyState.vue';
import { toCsv } from '@/utils/csv';
import type { ResultRow } from '@/types';
const props = defineProps<{ results?: boolean; data: ResultRow[] | null; loading: boolean; error: string }>();
defineEmits<{ retry: [] }>();
const search = ref('');
const status = ref('all');
const statusId = `respondent-status-${useId()}`;
const exporting = ref(false);
const exportError = ref('');
function stage(row: ResultRow): string {
  return row.postScore !== null ? 'post' : row.preScore !== null ? 'pre' : 'new';
}
function statusLabel(row: ResultRow): string {
  return row.postScore !== null ? 'Selesai post-test' : row.preScore !== null ? 'Selesai pre-test' : 'Belum pre-test';
}
function score(value: number | null): string {
  return value === null ? '—' : String(value);
}
function difference(value: number | null): string {
  return value !== null && value > 0 ? `+${value}` : score(value);
}
const filtered = computed(() =>
  (props.data ?? []).filter(
    (row) =>
      (status.value === 'all' || stage(row) === status.value) &&
      `${row.user.name} ${row.user.email}`
        .toLocaleLowerCase('id')
        .includes(search.value.trim().toLocaleLowerCase('id')),
  ),
);
function resetFilters(): void {
  search.value = '';
  status.value = 'all';
}
function exportCsv(): void {
  if (exporting.value || !filtered.value.length) return;
  exporting.value = true;
  exportError.value = '';
  let url: string | undefined;
  let link: HTMLAnchorElement | undefined;
  try {
    const csv = toCsv([
      ['Nama', 'Email', 'Status', 'Skor pre-test', 'Skor post-test', 'Selisih'],
      ...filtered.value.map((row) => [
        row.user.name,
        row.user.email,
        statusLabel(row),
        row.preScore,
        row.postScore,
        row.difference,
      ]),
    ]);
    url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    link = document.createElement('a');
    link.href = url;
    link.download = 'hasil-penelitian.csv';
    document.body.append(link);
    link.click();
    // Let the browser consume the object URL before releasing it.
    const downloadUrl = url;
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    url = undefined;
  } catch {
    exportError.value = 'CSV belum dapat diunduh. Coba ekspor lagi.';
  } finally {
    link?.remove();
    if (url) URL.revokeObjectURL(url);
    exporting.value = false;
  }
}
</script>
