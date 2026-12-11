<template>
  <PageFrame
    :title="post ? 'Posttest' : 'Pretest'"
    :description="post ? 'Lihat kembali pemahaman setelah belajar.' : 'Kenali titik awal perjalanan belajar Anda.'"
  >
    <template v-if="d">
      <section v-if="score !== null" class="v3-card v3-empty">
        <div class="v3-icon-tile mint"><IonIcon :icon="checkmarkCircleOutline" /></div>
        <h2>{{ post ? 'Posttest selesai' : 'Pretest selesai' }}</h2>
        <p>
          Terima kasih.
          {{ post ? 'Lihat ringkasan perjalanan Anda di halaman Hasil.' : 'Saatnya membuka materi pembelajaran.' }}
        </p>
        <RouterLink :to="post ? '/app/results' : '/app/materials'" class="v3-button primary">{{
          post ? 'Lihat hasil' : 'Mulai belajar'
        }}</RouterLink>
      </section>
      <section v-else-if="post && !learning.postAvailable" class="v3-card v3-empty">
        <div class="v3-icon-tile lavender"><IonIcon :icon="calendarOutline" /></div>
        <h2>
          {{
            !learning.ready
              ? 'Selesaikan langkah sebelumnya'
              : !d.schedule
                ? 'Jadwal belum ditentukan'
                : 'Waktu belajar, waktu bertumbuh.'
          }}
        </h2>
        <p>
          {{
            !learning.ready
              ? 'Selesaikan tiga materi wajib dan tentukan pilihan Simulasi AI terlebih dahulu.'
              : !d.schedule
                ? 'Peneliti akan menentukan waktu pembukaan posttest Anda. Materi tetap dapat dipelajari kembali.'
                : 'Posttest akan tersedia pada jadwal berikut.'
          }}
        </p>
        <strong v-if="d.schedule">{{ formatDate(d.schedule) }}</strong><RouterLink
          :to="learning.ready ? '/app/materials' : '/app/stages'"
          class="v3-button primary"
          >{{ learning.ready ? 'Pelajari materi kembali' : 'Lihat tahapan' }}</RouterLink
        >
      </section>
      <section v-else-if="!started" class="v3-card test-intro">
        <span class="v3-sticker">Satu langkah untuk mengenali diri</span>
        <h2>{{ post ? 'Siap melihat perkembangan Anda?' : 'Mulai dari yang Anda pahami.' }}</h2>
        <p>Jawab sesuai pemahaman Anda. Anda dapat kembali ke soal sebelumnya sebelum mengirim jawaban.</p>
        <div class="v3-grid">
          <div class="v3-callout lavender">
            <IonIcon :icon="clipboardOutline" /><strong>{{ questions.length }} pertanyaan</strong>
          </div>
          <div class="v3-callout mint"><IonIcon :icon="timeOutline" /><strong>Sesuai ritme Anda</strong></div>
        </div>
        <p class="v3-instrument-note">Soal development — bukan instrumen penelitian final.</p>
        <button class="v3-button primary" @click="started = true">
          {{ Object.keys(answers).length ? 'Lanjutkan pengisian' : 'Mulai ' + (post ? 'posttest' : 'pretest')
          }}<IonIcon :icon="arrowForwardOutline" />
        </button>
      </section>
      <section v-else class="v3-card v3-question">
        <div class="v3-row">
          <span class="v3-kicker">Soal {{ index + 1 }} dari {{ questions.length }}</span
          ><span class="v3-badge">{{ Object.keys(answers).length }} terjawab</span>
        </div>
        <progress :value="index + 1" :max="questions.length" aria-label="Posisi soal"></progress>
        <fieldset>
          <legend>{{ questions[index]?.title }}</legend>
          <label
            v-for="(option, i) in questions[index]?.options"
            :key="option"
            class="v3-option"
            :class="{ selected: answers[index] === i }"
            ><input
              :checked="answers[index] === i"
              type="radio"
              :name="`question-${index}`"
              :value="i"
              @change="answer(i)"
            /><span class="option-letter">{{ String.fromCharCode(65 + i) }}</span
            ><span>{{ option }}</span></label
          >
        </fieldset>
        <p class="v3-muted" role="status">Jawaban tersimpan selama sesi halaman ini.</p>
        <div class="v3-row v3-test-actions">
          <button class="v3-button" :disabled="index === 0" @click="index--">Sebelumnya</button
          ><button
            v-if="index < questions.length - 1"
            class="v3-button primary"
            :disabled="answers[index] === undefined"
            @click="index++"
          >
            Berikutnya <IonIcon :icon="arrowForwardOutline" /></button
          ><button
            v-else
            class="v3-button primary"
            :disabled="Object.keys(answers).length < questions.length"
            @click="confirmSubmit"
          >
            Kirim jawaban
          </button>
        </div>
      </section>
    </template>
  </PageFrame>
</template>
<script setup lang="ts">
import { computed, ref, onUnmounted } from 'vue';
import { RouterLink } from 'vue-router';
import { IonIcon, onIonViewWillEnter, onIonViewWillLeave, alertController } from '@ionic/vue';
import {
  arrowForwardOutline,
  calendarOutline,
  checkmarkCircleOutline,
  clipboardOutline,
  timeOutline,
} from 'ionicons/icons';
import PageFrame from '@/components/v3/PageFrame.vue';
import { useLearningStore } from '@/stores/learning';
const props = defineProps<{ type: 'pretest' | 'posttest' }>();
const learning = useLearningStore();
const d = computed(() => learning.data);
const post = computed(() => props.type === 'posttest');
const questions = learning.content.questions;
const answers = computed(() => d.value?.drafts[props.type] ?? {});
const score = computed(() => (post.value ? d.value?.post : d.value?.pre) ?? null);
const started = ref(false);
const index = ref(0);
function answer(value: number): void {
  if (d.value) {
    d.value.drafts[props.type]![index.value] = value;
    learning.save();
  }
}
const formatDate = (value: string): string =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(
    new Date(value),
  ) + ' WIB';
async function confirmSubmit(): Promise<void> {
  const alert = await alertController.create({
    header: 'Kirim semua jawaban?',
    message: 'Setelah dikirim, jawaban tidak dapat diubah.',
    buttons: [
      { text: 'Periksa lagi', role: 'cancel' },
      { text: 'Kirim jawaban', role: 'confirm' },
    ],
  });
  await alert.present();
  if (
    (await alert.onDidDismiss()).role !== 'confirm' ||
    !d.value ||
    score.value !== null ||
    (post.value && !learning.postAvailable)
  )
    return;
  const value = Math.round(
    (questions.filter((q, i) => answers.value[i] === q.correct).length / questions.length) * 100,
  );
  if (post.value) d.value.post = value;
  else d.value.pre = value;
  learning.save();
}
let clock: ReturnType<typeof setInterval> | undefined;
function stopClock(): void {
  clearInterval(clock);
}
onIonViewWillLeave(stopClock);
onUnmounted(stopClock);
onIonViewWillEnter(() => {
  stopClock();
  clock = setInterval(learning.refreshClock, 1000);
  learning.load();
  index.value = 0;
  started.value = false;
});
</script>
