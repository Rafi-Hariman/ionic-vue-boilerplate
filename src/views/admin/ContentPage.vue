<template>
  <IonPage
    ><IonContent ref="content"
      ><main class="session-page admin-page">
        <PageHeader title="Konten" subtitle="Kelola materi dan soal yang digunakan dalam penelitian." />
        <SkeletonList v-if="loading" />
        <ErrorState v-else-if="error" :message="error" @retry="load" />
        <template v-else-if="data">
          <p v-if="notice" class="completion-notice" role="status">{{ notice }}</p>
          <p v-if="actionError && !editor" class="save-error" role="alert">{{ actionError }}</p>
          <MaterialForm
            v-if="editor?.kind === 'material'"
            ref="editorElement"
            :key="editor.key"
            :material="editor.item"
            :busy="busy"
            :error="actionError"
            @save="saveMaterial"
            @cancel="cancelEditor"
          />
          <SurveyForm
            v-else-if="editor?.kind === 'survey'"
            ref="editorElement"
            :key="editor.key"
            :survey="editor.item"
            :unavailable-types="data.surveys.map((item) => item.type)"
            :busy="busy"
            :error="actionError"
            @save="saveSurvey"
            @cancel="cancelEditor"
          />
          <template v-else>
            <section class="section-stack" aria-labelledby="materials-title">
              <div class="section-heading">
                <h2 id="materials-title">Materi · {{ data.materials.length }}</h2>
                <button
                  class="admin-button admin-button-primary"
                  type="button"
                  :disabled="busy"
                  @click="openMaterial(null)"
                >
                  Tambah materi
                </button>
              </div>
              <EmptyState
                v-if="!data.materials.length"
                message="Belum ada materi."
                button-text="Tambah materi"
                @action="openMaterial(null)"
              />
              <div class="material-grid">
                <article v-for="item in data.materials" :key="item.id" class="app-card section-stack">
                  <span class="status-badge">{{ item.category }}</span>
                  <h3>{{ item.title }}</h3>
                  <p class="muted-copy">{{ item.minutes }} menit</p>
                  <div class="admin-actions">
                    <button
                      class="admin-button"
                      type="button"
                      :disabled="busy"
                      :aria-label="`Ubah materi ${item.title}`"
                      @click="openMaterial(item)"
                    >
                      Ubah</button
                    ><button
                      class="admin-button admin-button-danger"
                      type="button"
                      :disabled="busy"
                      :aria-label="`Hapus materi ${item.title}`"
                      @click="deleteItem('material', item)"
                    >
                      Hapus
                    </button>
                  </div>
                </article>
              </div>
            </section>
            <section class="section-stack" aria-labelledby="surveys-title">
              <div class="section-heading">
                <h2 id="surveys-title">Kuesioner dan soal · {{ data.surveys.length }}</h2>
                <button
                  class="admin-button admin-button-primary"
                  type="button"
                  :disabled="busy || data.surveys.length >= 2"
                  @click="openSurvey(null)"
                >
                  Tambah kuesioner
                </button>
              </div>
              <p class="example-note">
                Maksimal satu pre-test dan satu post-test. Kuesioner yang sudah memiliki kiriman tidak dapat diubah atau
                dihapus.
              </p>
              <EmptyState
                v-if="!data.surveys.length"
                message="Belum ada kuesioner."
                button-text="Tambah kuesioner"
                @action="openSurvey(null)"
              />
              <article v-for="item in data.surveys" :key="item.id" class="app-card section-stack">
                <div class="section-heading">
                  <h3>{{ item.title }}</h3>
                  <span class="status-badge">{{ item.type === 'pretest' ? 'Pre-test' : 'Post-test' }}</span>
                </div>
                <p class="muted-copy">{{ item.questions.length }} soal · {{ item.minutes }} menit</p>
                <details>
                  <summary class="text-action">Lihat soal dan opsi</summary>
                  <ol class="section-stack">
                    <li v-for="question in item.questions" :key="question.id">
                      <p>{{ question.text }}</p>
                      <ul>
                        <li v-for="option in question.options" :key="option.id">
                          {{ option.label }} · skor {{ option.score }}
                        </li>
                      </ul>
                    </li>
                  </ol>
                </details>
                <p v-if="data.lockedSurveyIds.includes(item.id)" class="example-note">
                  Terkunci: sudah memiliki kiriman responden.
                </p>
                <div class="admin-actions">
                  <button
                    class="admin-button"
                    type="button"
                    :disabled="busy || data.lockedSurveyIds.includes(item.id)"
                    :aria-label="`Ubah kuesioner ${item.title}`"
                    @click="openSurvey(item)"
                  >
                    Ubah</button
                  ><button
                    class="admin-button admin-button-danger"
                    type="button"
                    :disabled="busy || data.lockedSurveyIds.includes(item.id)"
                    :aria-label="`Hapus kuesioner ${item.title}`"
                    @click="deleteItem('survey', item)"
                  >
                    Hapus
                  </button>
                </div>
              </article>
            </section>
            <p class="example-note">
              Materi ini bukan saran medis. Menghapus materi juga menghapus progres
              materi tersebut.
            </p>
          </template>
        </template>
      </main></IonContent
    ></IonPage
  >
</template>
<script setup lang="ts">
import { IonContent, IonPage, alertController, onIonViewWillEnter, onIonViewDidLeave } from '@ionic/vue';
import { nextTick, onBeforeUnmount, ref } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';
import PageHeader from '@/components/app/PageHeader.vue';
import SkeletonList from '@/components/app/SkeletonList.vue';
import ErrorState from '@/components/app/ErrorState.vue';
import EmptyState from '@/components/app/EmptyState.vue';
import MaterialForm from '@/components/admin/MaterialForm.vue';
import SurveyForm from '@/components/admin/SurveyForm.vue';
import { useAdminData } from '@/composables/useAdminData';
import { adminService } from '@/services/admin';
import type { Material, Survey } from '@/types';
import { useAuthStore } from '@/stores/auth';

type Editor =
  { kind: 'material'; item: Material | null; key: string } | { kind: 'survey'; item: Survey | null; key: string };
const { data, loading, error, load } = useAdminData(() => adminService.content());
const auth = useAuthStore();
const content = ref<InstanceType<typeof IonContent> | null>(null);
const editorElement = ref<InstanceType<typeof MaterialForm> | InstanceType<typeof SurveyForm> | null>(null);
const editor = ref<Editor | null>(null);
const busy = ref(false);
const notice = ref('');
const actionError = ref('');
let active = false;
let leaveCheck: Promise<boolean> | null = null;

async function focusEditor(): Promise<void> {
  await nextTick();
  await content.value?.$el.scrollToTop(0);
  editorElement.value?.$el.querySelector('input')?.focus();
}
function openMaterial(item: Material | null): void {
  if (busy.value || editor.value) return;
  notice.value = '';
  actionError.value = '';
  editor.value = { kind: 'material', item, key: crypto.randomUUID() };
  void focusEditor();
}
function openSurvey(item: Survey | null): void {
  if (
    busy.value ||
    editor.value ||
    (item && data.value?.lockedSurveyIds.includes(item.id)) ||
    (!item && (data.value?.surveys.length ?? 0) >= 2)
  )
    return;
  notice.value = '';
  actionError.value = '';
  editor.value = { kind: 'survey', item, key: crypto.randomUUID() };
  void focusEditor();
}
async function confirmDiscard(): Promise<boolean> {
  const alert = await alertController.create({
    cssClass: 'tamara-confirm-dialog',
    header: 'Tutup form?',
    message: 'Perubahan pada form ini belum disimpan.',
    buttons: [
      { text: 'Tetap di sini', role: 'cancel' },
      { text: 'Buang perubahan', role: 'confirm' },
    ],
  });
  await alert.present();
  return (await alert.onDidDismiss()).role === 'confirm';
}
async function cancelEditor(): Promise<void> {
  if (await canLeave()) {
    editor.value = null;
    actionError.value = '';
  }
}
function canLeave(): Promise<boolean> {
  if (!active || !auth.user) return Promise.resolve(true);
  if (busy.value) return Promise.resolve(false);
  if (!editor.value) return Promise.resolve(true);
  if (!leaveCheck)
    leaveCheck = confirmDiscard().finally(() => {
      leaveCheck = null;
    });
  return leaveCheck;
}
async function saveChange(operation: () => Promise<void>): Promise<void> {
  if (busy.value) return;
  busy.value = true;
  actionError.value = '';
  notice.value = '';
  try {
    await operation();
    editor.value = null;
    notice.value = 'Konten berhasil disimpan.';
    await load();
  } catch (cause) {
    actionError.value = cause instanceof Error ? cause.message : 'Konten belum dapat disimpan. Coba lagi.';
  } finally {
    busy.value = false;
  }
}
function saveMaterial(item: Material): Promise<void> {
  return saveChange(() => adminService.saveMaterial(item));
}
function saveSurvey(item: Survey): Promise<void> {
  return saveChange(() => adminService.saveSurvey(item));
}
async function deleteItem(kind: 'material' | 'survey', item: Material | Survey): Promise<void> {
  if (busy.value || editor.value) return;
  busy.value = true;
  actionError.value = '';
  notice.value = '';
  try {
    const alert = await alertController.create({
      cssClass: 'tamara-confirm-dialog',
      header: kind === 'material' ? 'Hapus materi?' : 'Hapus kuesioner?',
      message:
        kind === 'material'
          ? 'Materi dan progres terkait akan dihapus. Tindakan ini tidak dapat dibatalkan.'
          : 'Kuesioner beserta seluruh soalnya akan dihapus. Tindakan ini tidak dapat dibatalkan.',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        { text: 'Hapus', role: 'confirm' },
      ],
    });
    await alert.present();
    if ((await alert.onDidDismiss()).role !== 'confirm') return;
    if (kind === 'material') await adminService.deleteMaterial(item.id);
    else await adminService.deleteSurvey(item.id);
    notice.value = 'Konten berhasil dihapus.';
    await load();
  } catch (cause) {
    actionError.value = cause instanceof Error ? cause.message : 'Konten belum dapat dihapus. Coba lagi.';
  } finally {
    busy.value = false;
  }
}
function beforeUnload(event: BeforeUnloadEvent): void {
  if (active && (editor.value || busy.value)) {
    event.preventDefault();
    event.returnValue = '';
  }
}
onBeforeRouteLeave(canLeave);
onIonViewWillEnter(() => {
  active = true;
  notice.value = '';
  actionError.value = '';
  window.addEventListener('beforeunload', beforeUnload);
});
onIonViewDidLeave(() => {
  active = false;
  editor.value = null;
  window.removeEventListener('beforeunload', beforeUnload);
});
onBeforeUnmount(() => {
  active = false;
  window.removeEventListener('beforeunload', beforeUnload);
});
</script>
