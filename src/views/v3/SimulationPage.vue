<template>
  <PageFrame
    title="Simulasi AI"
    description="Ruang berlatih, ruang untuk lebih memahami."
    class="simulation-page"
    :class="{ 'simulation-index': !roomVisible, 'simulation-chat': roomVisible }"
    :hide-header="roomVisible"
    :hide-footer="roomVisible"
  >
    <section v-if="roomVisible && d" class="sim-room" aria-label="Ruang chat simulasi AI">
      <header class="sim-room-head">
        <span class="sim-orb" aria-hidden="true"></span>
        <div class="sim-room-title">
          <h1>{{ scenarios[scenario]?.title }}</h1>
          <small>Skenario fiktif</small>
        </div>
        <button
          type="button"
          class="sim-room-button"
          :aria-expanded="guideOpen"
          aria-controls="simulation-guide"
          @click="guideOpen = !guideOpen"
        >
          Panduan
        </button>
        <button type="button" class="sim-room-button" @click="closeRoom">Akhiri</button>
      </header>
      <Transition name="sim-guide">
        <section v-show="guideOpen" id="simulation-guide" class="sim-guide" aria-label="Panduan latihan">
          <ul>
            <li>Tetap tenang dan dengarkan sampai selesai.</li>
            <li>Ajukan pertanyaan terbuka, jangan mengarahkan jawaban.</li>
            <li>Jangan berjanji menyimpan rahasia.</li>
            <li>Katakan bahwa anak tidak bersalah karena bercerita.</li>
          </ul>
          <p>{{ disclosure }}</p>
          <p>Gunakan skenario fiktif saja. Jangan masukkan nama anak, lokasi, pelaku, atau rincian kasus nyata.</p>
        </section>
      </Transition>
      <div
        ref="thread"
        class="sim-thread"
        @scroll.passive="trackScroll"
        role="log"
        aria-label="Percakapan skenario fiktif"
        aria-live="polite"
        tabindex="0"
      >
        <p class="sim-room-note">Latihan dimulai. Tanggapi dengan cara Anda sebagai guru.</p>
        <div class="sim-ai">
          <span class="sim-orb" aria-hidden="true"></span>
          <div class="sim-ai-bubble">
            <b>{{ scenarios[scenario]?.title }}</b>
            <p>{{ scenarios[scenario]?.opening }}</p>
          </div>
        </div>
        <template v-for="(entry, i) in displayedChat" :key="i">
          <div v-if="entry.role === 'user'" class="sim-me" aria-label="Anda · guru">{{ entry.text }}</div>
          <div v-else class="sim-ai">
            <span class="sim-orb" aria-hidden="true"></span>
            <div class="sim-ai-bubble">
              <template v-if="i === d.chat.length - 1 && d.simulationFeedback?.summary === entry.text">
                <b>Refleksi latihan</b>
                <p>{{ reflectionText }}</p>
              </template>
              <template v-else>
                <b>{{ scenarios[scenario]?.title }}</b>
                <p>{{ entry.text }}</p>
              </template>
            </div>
          </div>
        </template>
        <div
          v-if="waitingForReply"
          class="sim-ai sim-typing"
          role="status"
          aria-label="Menunggu balasan. Percakapan belum ditandai selesai."
        >
          <span class="sim-orb" aria-hidden="true"></span>
          <div class="sim-ai-bubble">
            <div class="sim-dots" aria-hidden="true"><i></i><i></i><i></i></div>
          </div>
        </div>
      </div>
      <p v-if="actionError" class="sim-chat-alert" role="alert">{{ actionError }}</p>
      <div v-if="!learning.aiAvailable && replies < 3" class="sim-chat-alert" role="status">
        <p>{{ unavailableMessage }}</p>
        <button type="button" class="sim-room-button" :disabled="sending || learning.busy" @click="load">
          Perbarui status
        </button>
      </div>
      <form v-if="replies < 3" class="sim-compose" @submit.prevent="send">
        <textarea
          ref="composer"
          v-model="message"
          :readonly="sending || learning.busy"
          enterkeyhint="send"
          required
          maxlength="500"
          rows="1"
          placeholder="Balas sebagai guru…"
          aria-label="Balasan Anda sebagai guru"
          @keydown.enter="handleEnter"
        ></textarea>
        <button
          class="sim-send"
          type="submit"
          @mousedown.prevent
          aria-label="Kirim balasan"
          :disabled="!message.trim() || sending || learning.busy || !learning.aiAvailable"
        >
          ↑
        </button>
      </form>
      <div v-else class="sim-finish">
        <button type="button" class="sim-room-button" :disabled="sending || learning.busy" @click="finish">
          {{ sending && !pendingTurn ? 'Menyimpan…' : 'Selesaikan latihan' }}
        </button>
      </div>
      <div v-if="replies < 3" class="sim-under">
        <span>Jangan masukkan nama atau rincian kasus nyata.</span><span>{{ message.length }}/500</span>
      </div>
    </section>
    <div v-else class="sim-grid">
      <section class="sim-action" aria-label="Pilih simulasi">
        <aside class="sim-note">
          <div class="sim-card sim-notice">
            <IonIcon :icon="shieldCheckmarkOutline" aria-hidden="true" />
            <p>Gunakan skenario fiktif saja. Jangan masukkan nama anak, lokasi, pelaku, atau rincian kasus nyata.</p>
          </div>
        </aside>

        <div v-if="learning.loading" class="sim-card" role="status">Memuat simulasi…</div>
        <div v-else-if="learning.error" class="sim-card">
          <p class="sim-error" role="alert">{{ learning.error }}</p>
          <button class="sim-button" @click="load">Coba lagi</button>
        </div>
        <section v-else-if="!learning.allMedia" class="sim-card sim-result">
          <IonIcon :icon="lockClosedOutline" aria-hidden="true" />
          <h2>Bekali diri sebelum berlatih.</h2>
          <p>
            Selesaikan modul dan video untuk membuka simulasi. Tahap ini opsional setelah materi selesai.
          </p>
          <RouterLink to="/app/materials" class="sim-button primary">Lihat materi</RouterLink>
        </section>
        <template v-else-if="d">
          <template v-if="d.ai !== 'pending' && !practiceId">
            <section class="sim-card sim-result">
              <template v-if="canResume">
                <h2>Latihan Anda belum selesai.</h2>
                <p>{{ scenarios[d.scenario ?? 0]?.title }} · {{ replies }} dari 3 giliran selesai.</p>
              </template>
              <template v-else>
                <IonIcon :icon="checkmarkCircleOutline" aria-hidden="true" />
                <h2>{{ d.ai === 'skipped' ? 'Pilihan Anda sudah dicatat.' : 'Terima kasih sudah berlatih.' }}</h2>
                <p v-if="d.post !== null">Posttest sudah selesai. Anda bisa melihat kembali hasil evaluasi.</p>
                <p v-else-if="learning.postAvailable">Anda bisa langsung mengerjakan posttest.</p>
                <p v-else-if="d.aiDecidedAt">Posttest terbuka 7 hari setelah Anda menyelesaikan atau melewati simulasi. Latihan ulang tidak mengubah jadwal.</p>
                <p v-else>Lihat jadwal posttest untuk langkah berikutnya.</p>
              </template>
              <p v-if="actionError" class="sim-error" role="alert">{{ actionError }}</p>
              <div class="sim-result-actions">
                <template v-if="d.ai === 'completed'">
                  <button
                    v-if="canResume"
                    type="button"
                    class="sim-button primary"
                    :disabled="sending || learning.busy || !learning.aiAvailable"
                    @click="resumePractice"
                  >
                    Lanjutkan simulasi
                  </button>
                  <button
                    type="button"
                    class="sim-button sim-repeat"
                    :class="canResume ? 'ghost' : 'primary'"
                    :disabled="sending || learning.busy"
                    @click="choosePractice"
                  >
                    <IonIcon :icon="refreshOutline" aria-hidden="true" /> Simulasi lagi
                  </button>
                </template>
                <RouterLink :to="d.post !== null ? '/app/results' : '/app/posttest'" class="sim-button" :class="d.ai === 'completed' ? 'ghost' : 'primary'"
                  >{{ d.post !== null ? 'Lihat hasil' : learning.postAvailable ? 'Mulai posttest' : 'Lihat langkah berikutnya' }}</RouterLink
                >
              </div>
            </section>
            <section v-if="d.ai === 'completed' && feedback" class="sim-card sim-reflection">
              <h2>
                <button
                  type="button"
                  class="sim-reflection-toggle"
                  :aria-expanded="reflectionOpen"
                  aria-controls="simulation-reflection"
                  @click="reflectionOpen = !reflectionOpen"
                >
                  Refleksi latihan
                  <IonIcon :icon="chevronDownOutline" aria-hidden="true" />
                </button>
              </h2>
              <div
                id="simulation-reflection"
                class="sim-reflection-panel"
                :aria-hidden="!reflectionOpen"
                :inert="!reflectionOpen"
              >
                <div>
                  <div class="sim-reflection-copy">
                    <p v-if="reflectionText">{{ reflectionText }}</p>
                    <div v-if="feedback.strengths?.length">
                      <h3>Kekuatan Anda</h3>
                      <ul>
                        <li v-for="(item, index) in feedback.strengths" :key="index">{{ item }}</li>
                      </ul>
                    </div>
                    <div v-if="feedback.improvements?.length">
                      <h3>Yang bisa ditingkatkan</h3>
                      <ul>
                        <li v-for="(item, index) in feedback.improvements" :key="index">{{ item }}</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </template>
          <template v-else>
            <fieldset class="sim-picks">
              <legend class="sim-sr-only">Pilih skenario</legend>
              <label v-for="(item, i) in scenarios" :key="item.title" class="sim-pick"
                ><input
                  v-model="scenario"
                  @change="clearDraft"
                  type="radio"
                  name="simulation-scenario"
                  :value="i"
                  :disabled="d.chat.length > 0 || sending || learning.busy" /><span class="sim-card"
                  ><span
                    ><small>SKENARIO {{ i + 1 }}</small
                    ><strong>{{ item.title }}</strong
                    ><span class="sim-pick-description">{{
                      i === 0 ? 'Memberi ruang untuk bercerita.' : 'Membangun percakapan yang tenang.'
                    }}</span></span
                  ><span class="sim-dot" aria-hidden="true"></span></span
              ></label>
            </fieldset>
            <section class="sim-card sim-detail">
              <div class="sim-detail-copy">
                <span class="sim-badge">Latihan opsional</span>
                <h2 :key="scenario">{{ scenarios[scenario]?.title }}</h2>
                <p class="sim-disclosure">{{ disclosure }}</p>
              </div>
              <div class="sim-cta">
                <button
                  type="button"
                  class="sim-button primary"
                  :disabled="!learning.aiAvailable || sending || learning.busy"
                  @click="openRoom"
                >
                  <span>{{ d.chat.length ? 'Lanjutkan simulasi' : 'Ikuti simulasi' }}</span><span class="sim-arrow"
                    ><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg
                  ></span>
                </button>
              </div>
              <div v-if="!learning.aiAvailable" class="sim-status" role="status">
                <p>{{ unavailableMessage }}</p>
                <button class="sim-button" :disabled="sending || learning.busy" @click="load">Perbarui status</button>
              </div>
              <p v-if="actionError" class="sim-error" role="alert">{{ actionError }}</p>
            </section>
            <button
              v-if="practiceId"
              type="button"
              class="sim-button ghost sim-cancel"
              :disabled="sending || learning.busy"
              @click="cancelPractice"
            >
              Kembali
            </button>
            <section v-else class="sim-card sim-skip">
              <div>
                <h3>Ingin melanjutkan tanpa simulasi?</h3>
                <p>Melewati simulasi tidak menghalangi Anda mengikuti posttest.</p>
              </div>
              <button type="button" class="sim-button ghost" :disabled="sending || learning.busy" @click="skip">
                Lewati simulasi<span class="sim-arrow"
                  ><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg
                ></span>
              </button>
            </section>
          </template>
        </template>
      </section>
    </div>
  </PageFrame>
</template>
<script setup lang="ts">
import { computed, ref, watch, nextTick, onBeforeUnmount } from 'vue';
import { RouterLink } from 'vue-router';
import { IonIcon, onIonViewWillEnter, onIonViewWillLeave, alertController } from '@ionic/vue';
import {
  lockClosedOutline,
  shieldCheckmarkOutline,
  checkmarkCircleOutline,
  chevronDownOutline,
  refreshOutline,
} from 'ionicons/icons';
import PageFrame from '@/components/v3/PageFrame.vue';
import { useLearningStore } from '@/stores/learning';
import { useAuthStore } from '@/stores/auth';
import { newPractice, simulationScenarios } from '@/services/learning';
import { runtimeConfig } from '@/config/runtime';
import { participantDialog, reducedMotion } from '@/utils/participantMotion';
const learning = useLearningStore();
const auth = useAuthStore();
const practiceId = ref<string>();
const d = computed(() => {
  const state = learning.data;
  return state && practiceId.value && state.practiceId !== practiceId.value
    ? newPractice(state, practiceId.value)
    : state;
});
const reflectionOpen = ref(false);
const feedback = computed(() => {
  const value = d.value?.simulationFeedback;
  return value?.summary?.trim() || value?.strengths?.length || value?.improvements?.length ? value : null;
});
const reflectionText = computed(() => {
  const summary = feedback.value?.summary ?? '';
  return summary.replace(/^refleksi latihan\s*:\s*/i, '') || summary;
});
const message = ref('');
const scenario = ref(0);
const sending = ref(false);
const actionError = ref('');
const started = ref(false);
const roomClosed = ref(false);
const guideOpen = ref(false);
const thread = ref<HTMLDivElement>();
const composer = ref<HTMLTextAreaElement>();
const pendingTurn = ref<{ message: string; turn: number } | null>(null);
const replies = computed(() => d.value?.chat.filter((m) => m.role === 'user').length ?? 0);
const canResume = computed(() => !!d.value?.practiceId && replies.value > 0 && replies.value < 3);
const unavailableMessage = computed(() =>
  practiceId.value
    ? 'Simulasi belum tersedia. Coba perbarui status atau kembali ke hasil latihan.'
    : 'Simulasi belum tersedia. Anda dapat memperbarui status atau memilih melewati simulasi.',
);
// The store can receive the confirmed pair before sendTurn resolves. Keep the same row for the user's bubble.
const waitingForReply = computed(() => pendingTurn.value?.turn === replies.value);
const displayedChat = computed(() => {
  const chat = d.value?.chat ?? [];
  return pendingTurn.value && waitingForReply.value
    ? [...chat, { role: 'user' as const, text: pendingTurn.value.message }]
    : chat;
});
const roomVisible = computed(
  () =>
    (!learning.loading || !!pendingTurn.value) &&
    !learning.error &&
    learning.allMedia &&
    (d.value?.ai === 'pending' || (d.value?.ai === 'completed' && !!practiceId.value)) &&
    !roomClosed.value &&
    (started.value || !!d.value?.chat.length),
);
const disclosure = computed(() =>
  runtimeConfig.cloud
    ? 'Balasan dibuat oleh Gemini. Percakapan fiktif disimpan untuk peneliti. Setiap sesi terdiri dari tiga giliran. Refleksi tidak digunakan sebagai penilaian klinis atau skor penelitian.'
    : 'Balasan sudah disiapkan sebelumnya. Percakapan disimpan di browser ini.',
);
let composerResize: Animation | undefined;
function resizeComposer(): void {
  const el = composer.value;
  if (!el) return;
  const previous = el.offsetHeight;
  composerResize?.cancel();
  el.style.height = 'auto';
  const height = Math.max(44, Math.min(el.scrollHeight, 120));
  el.style.height = height + 'px';
  if (previous && previous !== height && !reducedMotion()) {
    composerResize = el.animate?.([{ height: previous + 'px' }, { height: height + 'px' }], {
      duration: 150,
      easing: 'ease-out',
    });
  }
}
function handleEnter(event: KeyboardEvent): void {
  if (event.shiftKey || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  if (!event.repeat) void send();
}
function choosePractice(): void {
  started.value = false;
  roomClosed.value = true;
  practiceId.value = crypto.randomUUID();
  reflectionOpen.value = false;
  scenario.value = 0;
  clearDraft();
}
function clearDraft(): void {
  message.value = '';
  actionError.value = '';
  attempt = null;
}
function resumePractice(): void {
  actionError.value = '';
  practiceId.value = learning.data?.practiceId;
  scenario.value = learning.data?.scenario ?? 0;
  void openRoom();
}
function cancelPractice(): void {
  practiceId.value = undefined;
  clearDraft();
}
async function openRoom(): Promise<void> {
  roomClosed.value = false;
  started.value = true;
  await nextTick();
  composer.value?.focus({ preventScroll: true });
}
async function closeRoom(): Promise<void> {
  const version = context;
  const room = thread.value?.closest('.sim-room');
  if (room?.animate && !reducedMotion()) {
    const exit = room.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(8px)' }], {
      duration: 150,
      easing: 'ease-in',
    });
    await exit.finished.catch(() => undefined);
    if (!active || version !== context || !room.contains(thread.value ?? null)) return;
  }
  roomClosed.value = true;
  started.value = false;
  guideOpen.value = false;
  if (practiceId.value && !pendingTurn.value && !actionError.value) cancelPractice();
}
let followLatest = true;
let lastScrollTop = 0;
function trackScroll(): void {
  const el = thread.value;
  if (!el) return;
  if (el.scrollHeight - el.clientHeight - el.scrollTop <= 40) followLatest = true;
  else if (el.scrollTop < lastScrollTop) followLatest = false;
  lastScrollTop = el.scrollTop;
}
function scrollToLatest(): void {
  const el = thread.value;
  if (!active || !el || !followLatest) return;
  el.scrollTo?.({ top: el.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' });
}
watch(
  thread,
  (el, _, onCleanup) => {
    if (!el) return;
    followLatest = true;
    lastScrollTop = 0;
    resizeComposer();
    scrollToLatest();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(scrollToLatest);
    observer.observe(el);
    onCleanup(() => observer.disconnect());
  },
  { flush: 'post' },
);
watch(() => displayedChat.value.length, scrollToLatest, { flush: 'post' });
watch(message, resizeComposer, { flush: 'post' });
const scenarios = simulationScenarios;
let active = false;
let context = 0;
let dialog: HTMLIonAlertElement | undefined;
let attempt: { id: string; message: string; scenario: number; turn: number } | null = null;
watch(
  () => d.value?.scenario,
  (value) => {
    if (d.value?.chat.length && value != null) scenario.value = value;
  },
);
async function load(): Promise<void> {
  const version = context;
  const savedPracticeId = practiceId.value && (replies.value > 0 || attempt?.turn) ? practiceId.value : undefined;
  await learning.load();
  if (!active || version !== context) return;
  if (savedPracticeId && learning.data && learning.data.practiceId !== savedPracticeId) {
    cancelPractice();
    actionError.value = 'Sesi latihan berubah di tab lain. Sesi terbaru sudah dimuat.';
    return;
  }
  if (d.value?.chat.length && d.value.scenario != null) scenario.value = d.value.scenario;
  if (attempt && d.value?.lastTurnId === attempt.id) {
    attempt = null;
    message.value = '';
    actionError.value = '';
  }
}
async function send(): Promise<void> {
  if (
    !active ||
    sending.value ||
    learning.busy ||
    !roomVisible.value ||
    !message.value.trim() ||
    replies.value >= 3 ||
    !learning.aiAvailable
  )
    return;
  const version = context;
  const text = message.value.trim();
  const turn = replies.value;
  if (!attempt || attempt.message !== text || attempt.scenario !== scenario.value || attempt.turn !== turn)
    attempt = { id: crypto.randomUUID(), message: text, scenario: scenario.value, turn };
  const currentAttempt = attempt;
  const draft = message.value;
  followLatest = true;
  pendingTurn.value = currentAttempt;
  message.value = '';
  sending.value = true;
  actionError.value = '';
  try {
    await learning.sendTurn(currentAttempt.scenario, text, currentAttempt.id, turn, practiceId.value);
    if (active && version === context) attempt = null;
  } catch (cause) {
    if (active && version === context) {
      await load();
      if (active && version === context && attempt === currentAttempt) {
        message.value = draft;
        actionError.value = cause instanceof Error ? cause.message : 'Balasan belum tersimpan. Coba lagi.';
      }
    }
  } finally {
    if (version === context) {
      pendingTurn.value = null;
      sending.value = false;
      if (practiceId.value && roomClosed.value && !attempt) cancelPractice();
    }
  }
}
async function finish(): Promise<void> {
  if (!active || sending.value || learning.busy) return;
  // A repeat is saved with its third reply. The original research decision stays final.
  if (practiceId.value) return closeRoom();
  const version = context;
  sending.value = true;
  actionError.value = '';
  try {
    await learning.finishSimulation();
  } catch (cause) {
    if (version === context)
      actionError.value = cause instanceof Error ? cause.message : 'Status belum tersimpan. Coba lagi.';
  } finally {
    if (version === context) sending.value = false;
  }
}
async function skip(): Promise<void> {
  if (!active || sending.value || learning.busy) return;
  const version = context;
  const uid = auth.user?.id;
  sending.value = true;
  actionError.value = '';
  let alert: HTMLIonAlertElement | undefined;
  try {
    alert = await alertController.create({
      ...participantDialog(),
      header: 'Lewati simulasi?',
      message:
        'Simulasi bersifat opsional. Percakapan yang sudah tersimpan tetap dapat ditinjau peneliti.',
      buttons: [
        { text: 'Kembali', role: 'cancel' },
        { text: 'Lewati', role: 'confirm' },
      ],
    });
    if (!active || version !== context) return;
    dialog = alert;
    const dismissal = alert.onDidDismiss();
    await alert.present();
    if (!active || version !== context) {
      await alert.dismiss();
      return;
    }
    if ((await dismissal).role === 'confirm' && active && version === context && uid === auth.user?.id)
      await learning.skipSimulation();
  } catch (cause) {
    if (version === context)
      actionError.value = cause instanceof Error ? cause.message : 'Pilihan belum tersimpan. Coba lagi.';
  } finally {
    if (dialog === alert) dialog = undefined;
    if (version === context) sending.value = false;
  }
}
function leave(): void {
  active = false;
  context++;
  sending.value = false;
  pendingTurn.value = null;
  practiceId.value = undefined;
  attempt = null;
  composerResize?.cancel();
  composerResize = undefined;
  if (dialog) void dialog.dismiss(undefined, 'cancel');
}
watch(
  () => auth.user?.id,
  () => {
    leave();
    message.value = '';
    attempt = null;
    started.value = false;
  },
);
onIonViewWillLeave(leave);
onBeforeUnmount(leave);
onIonViewWillEnter(() => {
  leave();
  active = true;
  reflectionOpen.value = false;
  message.value = '';
  started.value = false;
  roomClosed.value = false;
  guideOpen.value = false;
  actionError.value = '';
  void load();
});
</script>
