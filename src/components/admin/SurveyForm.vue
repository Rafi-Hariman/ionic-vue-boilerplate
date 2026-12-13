<template>
  <form class="admin-editor" aria-label="Form kuesioner" @submit.prevent="save">
    <h2>{{ survey ? 'Ubah kuesioner' : 'Tambah kuesioner' }}</h2>
    <fieldset :disabled="busy || removing">
      <label class="admin-field">Judul kuesioner<input v-model="draft.title" required maxlength="200" /></label>
      <div class="admin-field">
        <label :id="stageId">Tahap</label>
        <IonSelect
          v-model="draft.type"
          interface="popover"
          :disabled="!!survey"
          :aria-labelledby="stageId"
        >
          <IonSelectOption
            value="pretest"
            :disabled="unavailableTypes.includes('pretest') && survey?.type !== 'pretest'"
            >Pre-test</IonSelectOption
          >
          <IonSelectOption
            value="posttest"
            :disabled="unavailableTypes.includes('posttest') && survey?.type !== 'posttest'"
            >Post-test</IonSelectOption
          >
        </IonSelect>
      </div>
      <label class="admin-field"
        >Durasi (menit)<input v-model.number="draft.minutes" required type="number" min="1" step="1"
      /></label>
      <p class="admin-editor-note">
        Satu kuesioner per tahap. Setiap soal membutuhkan minimal dua opsi dan setidaknya satu skor positif. Skor akhir
        dinormalisasi ke 0–100.
      </p>
      <section v-for="(question, index) in draft.questions" :key="question.id" class="admin-question section-stack">
        <div class="section-heading">
          <h3>Soal {{ index + 1 }}</h3>
          <button
            class="admin-button admin-button-danger"
            type="button"
            :disabled="draft.questions.length <= 1"
            :aria-label="`Hapus soal ${index + 1}`"
            @click="removeQuestion(question.id)"
          >
            Hapus soal
          </button>
        </div>
        <label class="admin-field"
          >Pertanyaan {{ index + 1 }}<textarea v-model="question.text" required rows="2" />
        </label>
        <div class="admin-options">
          <div v-for="(option, optionIndex) in question.options" :key="option.id" class="admin-option-row">
            <label class="admin-field"
              >Opsi {{ index + 1 }}.{{ optionIndex + 1 }}<input v-model="option.label" required
            /></label>
            <label class="admin-field"
              >Skor {{ index + 1 }}.{{ optionIndex + 1
              }}<input v-model.number="option.score" required type="number" min="0" step="any"
            /></label>
            <button
              class="admin-button admin-button-danger"
              type="button"
              :disabled="question.options.length <= 2"
              :aria-label="`Hapus opsi ${index + 1}.${optionIndex + 1}`"
              @click="question.options.splice(optionIndex, 1)"
            >
              Hapus opsi
            </button>
          </div>
        </div>
        <button
          class="admin-button"
          type="button"
          :aria-label="`Tambah opsi soal ${index + 1}`"
          @click="question.options.push(newOption())"
        >
          Tambah opsi
        </button>
      </section>
      <button class="admin-button" type="button" @click="draft.questions.push(newQuestion())">Tambah soal</button>
    </fieldset>
    <p v-if="validation || error" class="save-error" role="alert">{{ validation || error }}</p>
    <div class="admin-actions form-actions">
      <button class="admin-button" type="button" :disabled="busy || removing" @click="$emit('cancel')">Batal</button>
      <button class="admin-button admin-button-primary" type="submit" :disabled="busy || removing">
        {{ busy ? 'Menyimpan…' : 'Simpan kuesioner' }}
      </button>
    </div>
  </form>
</template>
<script setup lang="ts">
import { alertController, IonSelect, IonSelectOption } from '@ionic/vue';
import { ref, useId } from 'vue';
import type { Option, Question, Survey } from '@/types';
const props = defineProps<{
  survey: Survey | null;
  unavailableTypes: Survey['type'][];
  busy: boolean;
  error: string;
}>();
const emit = defineEmits<{ save: [survey: Survey]; cancel: [] }>();
const stageId = `survey-stage-${useId()}`;
function newOption(): Option {
  return { id: crypto.randomUUID(), label: '', score: 0 };
}
function newQuestion(): Question {
  return { id: crypto.randomUUID(), text: '', options: [{ ...newOption(), score: 1 }, newOption()] };
}
const draft = ref<Survey>(
  props.survey
    ? {
        ...props.survey,
        questions: props.survey.questions.map((question) => ({
          ...question,
          options: question.options.map((option) => ({ ...option })),
        })),
      }
    : {
        id: crypto.randomUUID(),
        type: props.unavailableTypes.includes('pretest') ? 'posttest' : 'pretest',
        title: '',
        minutes: 5,
        questions: [newQuestion()],
      },
);
const validation = ref('');
const removing = ref(false);
async function removeQuestion(id: string): Promise<void> {
  if (props.busy || removing.value || draft.value.questions.length <= 1) return;
  removing.value = true;
  try {
    const alert = await alertController.create({
      cssClass: 'tamara-confirm-dialog',
      header: 'Hapus soal?',
      message: 'Soal dan opsinya akan dihapus dari form. Perubahan diterapkan setelah kuesioner disimpan.',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        { text: 'Hapus', role: 'confirm' },
      ],
    });
    await alert.present();
    if ((await alert.onDidDismiss()).role === 'confirm')
      draft.value.questions = draft.value.questions.filter((question) => question.id !== id);
  } catch {
    validation.value = 'Konfirmasi belum dapat dibuka. Coba lagi.';
  } finally {
    removing.value = false;
  }
}
function save(): void {
  if (props.busy || removing.value) return;
  validation.value = '';
  if (!draft.value.title.trim() || !Number.isInteger(draft.value.minutes) || draft.value.minutes <= 0) {
    validation.value = 'Isi judul dan durasi dalam menit bulat positif.';
    return;
  }
  if (
    !draft.value.questions.length ||
    draft.value.questions.some(
      (question) =>
        !question.text.trim() ||
        question.options.length < 2 ||
        question.options.some((option) => !option.label.trim() || !Number.isFinite(option.score) || option.score < 0) ||
        !question.options.some((option) => option.score > 0),
    )
  ) {
    validation.value = 'Lengkapi setiap soal, minimal dua opsi, dan setidaknya satu skor positif per soal.';
    return;
  }
  emit('save', {
    ...draft.value,
    title: draft.value.title.trim(),
    questions: draft.value.questions.map((question) => ({
      ...question,
      text: question.text.trim(),
      options: question.options.map((option) => ({ ...option, label: option.label.trim() })),
    })),
  });
}
</script>
