<template>
  <section class="eval-card score-board">
    <p class="eval-badge">Papan Skor</p>
    <h2>{{ name }}</h2>
    <p class="score-rank">{{ rank }}</p>
    <div class="eval-scores">
      <div v-for="item in scores" :key="item.label">
        <h3>{{ item.label }}</h3>
        <p>Pengetahuan</p>
        <div class="score-ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="52" />
            <circle
              v-if="item.score"
              class="score-arc"
              cx="60"
              cy="60"
              r="52"
              pathLength="100"
              stroke-dasharray="100"
              :stroke-dashoffset="100 - item.score"
            />
          </svg>
          <strong>{{ item.score ?? '—' }}</strong>
        </div>
        <p v-if="item.detail">{{ item.detail.correct }} dari {{ item.detail.total }} benar</p>
        <p v-if="item.detail?.attitudeScore != null">
          <strong>Sikap {{ item.detail.attitudeScore }} / 40</strong>
        </p>
      </div>
    </div>
    <p v-if="difference !== null" class="score-change">
      Perubahan skor pengetahuan {{ difference > 0 ? '+' : '' }}{{ difference }} poin
    </p>
    <p v-if="attitudeChange !== null" class="score-change">
      Perubahan skor sikap {{ attitudeChange > 0 ? '+' : '' }}{{ attitudeChange }} poin
    </p>
    <p v-else-if="preview">Pretest tidak disertakan dalam hasil sementara.</p>
  </section>
  <section v-if="postResult?.review" class="eval-card score-review">
    <h2>
      {{
        postResult.review.length
          ? 'Soal posttest yang perlu ditinjau'
          : 'Semua jawaban pengetahuan posttest benar. Hebat!'
      }}
    </h2>
    <article v-for="item in postResult.review" :key="item.number">
      <h3>{{ item.number }}. {{ item.title }}</h3>
      <p><b>Jawaban benar</b> · {{ item.correctAnswer }}</p>
    </article>
  </section>
  <div class="eval-hero">
    <RouterLink to="/app/home" class="v3-text-link">Kembali ke beranda</RouterLink>
    <RouterLink to="/app/materials" class="eval-button"
      >Pelajari materi kembali<span class="eval-arrow" aria-hidden="true">→</span></RouterLink
    >
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { assessmentResult, type AssessmentSubmission } from '@/services/assessments';
import type { LearningState } from '@/services/learning';
const props = defineProps<{ name?: string; learning: LearningState; preview: AssessmentSubmission | null }>();
const postScore = computed(() => props.preview?.knowledgeScore ?? props.learning.post);
const postResult = computed(() =>
  props.preview
    ? assessmentResult(props.preview)
    : (props.learning.results?.posttest ?? assessmentResult(props.learning.submissions?.posttest)),
);
const scores = computed(() => [
  {
    label: 'Pretest',
    score: props.preview ? null : props.learning.pre,
    detail: props.preview
      ? null
      : (props.learning.results?.pretest ?? assessmentResult(props.learning.submissions?.pretest)),
  },
  { label: 'Posttest', score: postScore.value, detail: postResult.value },
]);
const attitudeChange = computed(() => {
  const versions = props.learning.assessmentVersions;
  const preVersion = props.learning.submissions?.pretest?.instrumentVersion ?? versions?.pretest;
  const postVersion = props.learning.submissions?.posttest?.instrumentVersion ?? versions?.posttest;
  if (!preVersion || preVersion !== postVersion) return null;
  const pre = scores.value[0]?.detail?.attitudeScore;
  const post = postResult.value?.attitudeScore;
  return pre != null && post != null ? post - pre : null;
});
const difference = computed(() =>
  !props.preview && props.learning.pre != null && postScore.value != null ? postScore.value - props.learning.pre : null,
);
const rank = computed(() => {
  const value = postScore.value;
  if (value == null) return '';
  if (value >= 80) return 'Guru Penjaga Jagoan';
  if (value >= 60) return 'Guru Penjaga Naik Daun';
  return 'Ayo semangat, level berikutnya menunggu!';
});
</script>
<style scoped>
.score-board {
  text-align: center;
  overflow-wrap: anywhere;
}
.score-board .eval-badge {
  margin: 0 0 12px;
}
.score-board .eval-scores {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  max-width: 460px;
  gap: 10px;
  margin: 20px auto;
}
.score-board p {
  margin: 0;
}
.score-board .score-rank,
.score-board .score-change {
  font: 600 20px/1.4 var(--app-heading-font);
  color: var(--app-purple);
}
.score-board .score-change {
  background: var(--app-mint);
  color: var(--app-sim-ink);
  border-radius: var(--app-eval-radius-note);
  padding: 10px;
}
.score-ring {
  display: grid;
  place-items: center;
  width: min(100%, 136px);
  margin: 8px auto;
}
.score-ring > * {
  grid-area: 1 / 1;
}
.score-ring strong {
  font: 600 clamp(26px, 8vw, 38px) var(--app-heading-font);
}
.score-ring svg {
  width: 100%;
  fill: none;
  stroke: var(--app-sim-line);
  stroke-width: 11;
  transform: rotate(-90deg);
}
.score-arc {
  stroke: var(--app-purple);
  stroke-linecap: round;
}
.eval-scores > :last-child .score-arc {
  stroke: var(--app-quiz-progress-end);
}
.score-review article {
  border-top: 1px solid var(--app-sim-line);
  margin-top: 16px;
  padding-top: 16px;
}
.score-review article h3 {
  font-size: 18px;
  line-height: 1.4;
  margin: 0;
}
.score-review article p {
  font-size: 16px;
  line-height: 1.55;
  margin: 6px 0 0;
  color: var(--app-sim-muted);
}
@media (prefers-reduced-motion: no-preference) {
  .score-arc {
    animation: draw-score 650ms ease-out;
  }
  @keyframes draw-score {
    from {
      stroke-dashoffset: 100;
    }
  }
}
</style>
