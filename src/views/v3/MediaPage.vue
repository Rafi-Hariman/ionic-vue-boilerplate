<template>
  <PageFrame
    :title="media?.title || 'Materi'"
    description="Ambil waktu Anda. Pemahaman tumbuh selangkah demi selangkah."
  >
    <RouterLink to="/app/materials" class="v3-text-link">← Semua materi</RouterLink>
    <section v-if="learning.data?.pre === null" class="v3-card v3-empty">
      <div class="v3-icon-tile lavender"><IonIcon :icon="lockClosedOutline" /></div>
      <h2>Materi akan segera terbuka</h2>
      <p>Selesaikan pretest untuk mulai mempelajari materi.</p>
      <RouterLink to="/app/pretest" class="v3-button primary">Buka pretest</RouterLink>
    </section>
    <template v-else-if="learning.data">
      <span v-if="learning.data.media[kind]" class="v3-badge" role="status"
        >✓ Selesai dipelajari · Anda dapat membuka kembali</span
      >
      <template v-if="kind === 'module'"
        ><div class="v3-reader-layout">
          <aside class="v3-card v3-contents">
            <h2>Daftar isi</h2>
            <button
              v-for="(chapter, i) in units"
              :key="chapter.title"
              :aria-current="unit === i ? 'step' : undefined"
              @click="openUnit(i)"
            >
              <span>{{ String(i + 1).padStart(2, '0') }}</span>{{ chapter.title
              }}<IonIcon v-if="read.has(i)" :icon="checkmarkOutline" />
            </button>
          </aside>
          <article class="v3-card v3-paper">
            <div class="v3-row">
              <span class="v3-sticker">Unit {{ unit + 1 }}</span
              ><span>{{ unit + 1 }} / {{ units.length }}</span>
            </div>
            <p class="v3-kicker">{{ units[unit]?.subtitle }}</p>
            <h2>{{ units[unit]?.title }}</h2>
            <p>{{ units[unit]?.body }}</p>
            <div class="v3-card lavender">
              <h3>Fokus pembelajaran</h3>
              <ul>
                <li v-for="point in units[unit]?.points" :key="point">{{ point }}</li>
              </ul>
            </div>
            <p class="v3-muted">Konten lengkap mengikuti materi yang disetujui ahli.</p>
            <div class="v3-row v3-reader-actions">
              <button class="v3-button" :disabled="unit === 0" @click="openUnit(unit - 1)">Sebelumnya</button
              ><button v-if="unit < units.length - 1" class="v3-button primary" @click="openUnit(unit + 1)">
                Berikutnya →</button
              ><button
                v-else
                class="v3-button primary"
                :disabled="read.size < units.length || learning.data.media.module"
                @click="complete"
              >
                {{ learning.data.media.module ? 'Sudah selesai' : 'Selesai membaca' }}
              </button>
            </div>
            <p v-if="unit === units.length - 1 && read.size < units.length" role="status">
              Buka seluruh unit sebelum mengonfirmasi selesai.
            </p>
          </article>
        </div></template
      >
      <template v-else-if="kind === 'video'"
        ><section class="v3-card">
          <div class="v3-video-placeholder mint">
            <IonIcon :icon="playCircleOutline" />
            <h2>Belajar melalui video</h2>
            <p>Video materi tersedia melalui sumber pembelajaran.</p>
            <button class="v3-button primary" @click="videoOpen = true">Buka pemutar</button>
          </div>
          <iframe
            v-if="videoOpen"
            class="v3-video"
            src="https://drive.google.com/file/d/1kzyS0L2TA4fU4hjJ02D_lQ_gObQvYKsh/preview"
            title="Video materi pembelajaran"
            allow="fullscreen"
            allowfullscreen
          ></iframe>
          <div class="v3-section-title">
            <h2>Video pembelajaran</h2>
            <a
              class="v3-text-link"
              href="https://drive.google.com/file/d/1kzyS0L2TA4fU4hjJ02D_lQ_gObQvYKsh/view"
              target="_blank"
              rel="noopener noreferrer"
              @click="videoOpen = true"
              >Buka di tab baru ↗</a
            >
          </div>
          <p>Jika pemutar tidak dapat dimuat, buka video di tab baru.</p>
          <div class="v3-callout">
            <IonIcon :icon="informationCircleOutline" />
            <p>Setelah menonton sampai akhir, konfirmasikan penyelesaian Anda di bawah.</p>
          </div>
          <label class="v3-check"
            ><input v-model="watched" type="checkbox" :disabled="!videoOpen" />Saya telah menonton video sampai
            akhir.</label
          ><button class="v3-button primary" :disabled="!watched || learning.data.media.video" @click="complete">
            {{ learning.data.media.video ? 'Sudah selesai' : 'Konfirmasi selesai' }}
          </button>
        </section></template
      >
      <template v-else
        ><section class="v3-card v3-empty">
          <div class="v3-poster peach">
            <IonIcon :icon="imageOutline" /><span class="v3-sticker">E-poster</span>
            <h2>Ringkasan yang mudah diingat.</h2>
            <p>Materi visual sedang disiapkan.</p>
          </div>
          <h2>E-poster belum tersedia</h2>
          <p>
            Anda dapat mempelajari modul dan video sambil menunggu materi visual dari peneliti. Status e-poster belum
            dapat diselesaikan.
          </p>
          <RouterLink to="/app/materials" class="v3-button primary">Kembali ke materi</RouterLink>
        </section></template
      >
    </template>
  </PageFrame>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { IonIcon, onIonViewWillEnter, alertController } from '@ionic/vue';
import {
  lockClosedOutline,
  checkmarkOutline,
  playCircleOutline,
  informationCircleOutline,
  imageOutline,
} from 'ionicons/icons';
import PageFrame from '@/components/v3/PageFrame.vue';
import { useLearningStore } from '@/stores/learning';
import type { MediaKind } from '@/services/learning';
const props = defineProps<{ kind: MediaKind }>();
const learning = useLearningStore();
const media = computed(() => learning.content.media.find((m) => m.id === props.kind));
const units = learning.content.units;
const unit = ref(0);
const read = ref(new Set([0]));
const videoOpen = ref(false);
const watched = ref(false);
function openUnit(i: number): void {
  unit.value = i;
  read.value.add(i);
}
async function complete(): Promise<void> {
  if (
    props.kind === 'poster' ||
    (props.kind === 'module' && read.value.size < units.length) ||
    (props.kind === 'video' && !watched.value)
  )
    return;
  const alert = await alertController.create({
    header: 'Konfirmasi selesai?',
    message: 'Anda tetap dapat mempelajari materi ini kembali.',
    buttons: [
      { text: 'Baca lagi', role: 'cancel' },
      { text: 'Selesai', role: 'confirm' },
    ],
  });
  await alert.present();
  if ((await alert.onDidDismiss()).role === 'confirm') learning.complete(props.kind);
}
onIonViewWillEnter(() => learning.load());
</script>
