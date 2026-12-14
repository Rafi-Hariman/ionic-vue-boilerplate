<template>
  <section class="v3-card v3-assessment-result">
    <h2>{{ title }}</h2>
    <template v-if="submission">
      <dl class="v3-assessment-metrics">
        <div>
          <dt>Pengetahuan</dt>
          <dd>{{ submission.knowledgeScore }} / 100</dd>
        </div>
        <div>
          <dt>Jawaban benar</dt>
          <dd>{{ submission.knowledgeCorrect }} / {{ submission.knowledgeTotal }}</dd>
        </div>
        <div v-if="submission.attitudeScore != null">
          <dt>Sikap</dt>
          <dd>
            {{ submission.attitudeScore }}
            <small>(rentang {{ submission.attitudeMin }}–{{ submission.attitudeMax }})</small>
          </dd>
        </div>
      </dl>
      <p class="v3-muted">
        Dikirim: {{ submittedLabel }} ·
        {{ submission.timestampSource === 'server' ? 'waktu server' : 'waktu perangkat' }}
      </p>
      <details v-if="visibleQuestions.length" class="v3-answer-details">
        <summary>Lihat {{ visibleQuestions.length }} jawaban</summary>
        <ol class="v3-answer-list">
          <li v-for="(question, i) in visibleQuestions" :key="question.id">
            <p class="v3-kicker">
              {{ question.section === 'knowledge' ? 'Pengetahuan' : 'Sikap' }} {{ question.number }}
            </p>
            <p>{{ question.title }}</p>
            <strong>{{ question.options[submission.answers[i] ?? -1] ?? 'Jawaban tidak tersedia' }}</strong>
          </li>
        </ol>
      </details>
      <p v-else>Detail jawaban tidak ditampilkan karena versi instrumen berbeda.</p>
    </template>
    <template v-else-if="legacyScore !== null">
      <strong class="v3-score">{{ legacyScore }}</strong>
      <p>Hasil instrumen sebelumnya. Rincian jawaban tidak tersedia.</p>
      <p class="v3-instrument-note">Instrumen saat ini terdiri dari {{ questions.length }} soal.</p>
    </template>
    <p v-else>Belum ada jawaban yang dikirim.</p>
  </section>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { knowledgeOnlyVersion, type AssessmentQuestion, type AssessmentSubmission } from '@/services/assessments';
const props = defineProps<{
  title: string;
  legacyScore: number | null;
  submission: AssessmentSubmission | null;
  questions: readonly AssessmentQuestion[];
  instrumentVersion: string;
}>();
const visibleQuestions = computed(() => {
  const version = props.submission?.instrumentVersion;
  if (version === knowledgeOnlyVersion) return props.questions.filter((q) => q.section === 'knowledge');
  return version === props.instrumentVersion ? props.questions : [];
});
const submittedLabel = computed(() => {
  const date = props.submission?.submittedAt;
  if (!date || !Number.isFinite(Date.parse(date))) return 'Tidak tersedia';
  return (
    new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(
      new Date(date),
    ) + ' WIB'
  );
});
</script>
