<template>
  <section ref="host" class="v3-flipbook" aria-labelledby="module-flipbook-title">
    <div class="v3-section-title">
      <h2 id="module-flipbook-title">Buku interaktif</h2>
      <button class="v3-button" :disabled="!connected" @click="goToPage(2)">Daftar isi</button>
    </div>
    <div v-if="connectionError" class="v3-callout">
      <p role="alert">{{ connectionError }}</p>
      <button class="v3-button" @click="reload">Muat ulang buku</button>
    </div>
    <p v-else-if="!connected" role="status">Menghubungkan buku interaktif…</p>
    <div v-if="book.error" class="v3-callout">
      <p class="v3-error" role="alert">{{ book.error }}</p>
      <button class="v3-button" :disabled="book.saving" @click="book.flush">Simpan ulang progres</button>
    </div>
    <iframe
      ref="frame"
      class="v3-flipbook-frame"
      :src="flipbookUrl"
      title="Buku interaktif TAMARA: lima misi perlindungan anak"
      sandbox="allow-scripts"
      @load="connect"
      @error="connectionError = 'Buku belum dapat dimuat. Silakan coba lagi.'"
    ></iframe>
    <p v-if="book.session" class="v3-kicker" role="status">
      <span :key="book.session.progress.page">
        Halaman {{ book.session.progress.page }} dari {{ book.session.progress.total }} ·
        {{ book.session.progress.missions.length }} dari 5 misi selesai
      </span>
      <span v-if="book.saving"> · Menyimpan posisi buku…</span>
    </p>
  </section>
</template>
<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { onIonViewWillEnter, onIonViewWillLeave } from '@ionic/vue';
import { useAuthStore } from '@/stores/auth';
import { useFlipbookStore } from '@/stores/flipbook';
import { parseFlipbookProgress, type FlipbookProgress } from '@/services/flipbook';

const emit = defineEmits<{
  progress: [value: FlipbookProgress | null];
  'request-complete': [];
}>();
const flipbookUrl = `${import.meta.env.BASE_URL}flipbook/index.html?v=d1589eb756c5&parentOrigin=${encodeURIComponent(window.location.origin)}`;
const frame = ref<HTMLIFrameElement>();
const host = ref<HTMLElement>();
const connected = ref(false);
const connectionError = ref('');
const book = useFlipbookStore();
const auth = useAuthStore();
let port: MessagePort | undefined;
let scrollElement: HTMLElement | undefined;
let active = true;
let pendingScroll = 0;
let scrollFrame = 0;
let generation = 0;
let totalPages = 0;
let connectionTimer: ReturnType<typeof setTimeout> | undefined;
function disconnect(): void {
  generation++;
  clearTimeout(connectionTimer);
  port?.close();
  port = undefined;
  connected.value = false;
  totalPages = 0;
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
  pendingScroll = 0;
  emit('progress', null);
}
async function connect(): Promise<void> {
  disconnect();
  connectionError.value = '';
  if (!active || !frame.value?.contentWindow) return;
  const attempt = generation;
  try {
    await book.load();
  } catch (cause) {
    if (attempt === generation)
      connectionError.value = cause instanceof Error ? cause.message : 'Progres belum dapat dimuat.';
    return;
  }
  if (attempt !== generation || !active) return;
  const content = host.value?.closest('ion-content') as
    (HTMLElement & { getScrollElement(): Promise<HTMLElement> }) | null;
  try {
    scrollElement = await content?.getScrollElement();
  } catch {
    if (attempt === generation) connectionError.value = 'Area buku belum siap. Silakan muat ulang buku.';
    return;
  }
  if (attempt !== generation || !active) return;
  const channel = new MessageChannel();
  port = channel.port1;
  port.onmessage = (event: MessageEvent<unknown>) => {
    if (attempt !== generation || !active || !event.data || typeof event.data !== 'object' || Array.isArray(event.data))
      return;
    const message = event.data as Record<string, unknown>;
    if (message.version !== 1) return;
    if (message.type === 'ready') {
      if (connected.value) return;
      if (!Number.isInteger(message.total) || Number(message.total) < 1 || Number(message.total) > 500) return;
      totalPages = Number(message.total);
      clearTimeout(connectionTimer);
      connected.value = true;
      port?.postMessage({ type: 'restore', version: 1, progress: parseFlipbookProgress(book.session?.progress) });
    } else if (!connected.value) {
      return;
    } else if (message.type === 'progress') {
      const progress = parseFlipbookProgress(message.progress);
      if (progress && progress.total === totalPages && progress.visited.includes(progress.page)) {
        book.record(progress);
        emit('progress', progress);
      }
    } else if (message.type === 'request-complete') {
      const progress = book.session?.progress;
      if (progress && progress.page === progress.total && progress.visited.includes(progress.total)) {
        emit('request-complete');
      }
    } else if (message.type === 'scroll' && typeof message.delta === 'number' && Number.isFinite(message.delta)) {
      pendingScroll += Math.max(-1000, Math.min(1000, message.delta));
      if (!scrollFrame)
        scrollFrame = requestAnimationFrame(() => {
          scrollElement?.scrollBy({ top: pendingScroll, behavior: 'instant' });
          pendingScroll = 0;
          scrollFrame = 0;
        });
    }
  };
  connectionTimer = setTimeout(() => {
    if (attempt !== generation || connected.value) return;
    disconnect();
    connectionError.value = 'Buku belum terhubung. Silakan muat ulang buku.';
  }, 8000);
  // The sandbox has an opaque origin. A transferred port avoids accepting global messages from other frames.
  try {
    frame.value.contentWindow.postMessage({ type: 'flipbook:connect', version: 1 }, '*', [channel.port2]);
  } catch {
    channel.port2.close();
    disconnect();
    connectionError.value = 'Buku belum terhubung. Silakan muat ulang buku.';
  }
}
function goToPage(page: number): void {
  if (connected.value && Number.isInteger(page) && page >= 1 && page <= (book.session?.progress.total ?? 0)) {
    port?.postMessage({ type: 'navigate', version: 1, page });
  }
}
function reload(): void {
  disconnect();
  connectionError.value = '';
  if (frame.value) frame.value.src = flipbookUrl;
}
watch(
  () => auth.user?.id,
  () => {
    reload();
  },
);
onIonViewWillEnter(() => {
  active = true;
  void connect();
});
onIonViewWillLeave(() => {
  active = false;
  disconnect();
});
onBeforeUnmount(disconnect);
defineExpose({ goToPage });
</script>
