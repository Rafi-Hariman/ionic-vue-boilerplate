<template>
  <PageFrame title="Simulasi AI" description="Ruang berlatih, ruang untuk lebih memahami.">
    <section v-if="!learning.allMedia" class="v3-card v3-empty">
      <div class="v3-icon-tile lavender"><IonIcon :icon="lockClosedOutline" /></div>
      <h2>Bekali diri sebelum berlatih.</h2>
      <p>Selesaikan modul, video, dan e-poster untuk membuka simulasi. Tahap ini opsional setelah materi selesai.</p>
      <RouterLink to="/app/materials" class="v3-button primary">Lihat materi</RouterLink>
    </section>
    <template v-else-if="d"
      ><div class="v3-callout">
        <IonIcon :icon="shieldCheckmarkOutline" />
        <p>Gunakan skenario fiktif saja. Jangan masukkan nama anak, lokasi, pelaku, atau rincian kasus nyata.</p>
      </div>
      <section v-if="d.ai !== 'pending'" class="v3-card v3-empty">
        <div class="v3-icon-tile mint"><IonIcon :icon="checkmarkCircleOutline" /></div>
        <h2>{{ d.ai === 'skipped' ? 'Pilihan Anda sudah dicatat.' : 'Terima kasih sudah berlatih.' }}</h2>
        <p>
          {{
            d.ai === 'skipped'
              ? 'Anda memilih melewati simulasi. Selanjutnya, tunggu jadwal posttest dari peneliti.'
              : 'Selanjutnya, lihat informasi jadwal posttest Anda.'
          }}
        </p>
        <RouterLink to="/app/posttest" class="v3-button primary">Lihat langkah berikutnya</RouterLink>
      </section>
      <template v-else
        ><div class="v3-grid">
          <button
            v-for="(title, i) in scenarios"
            :key="title"
            class="v3-card v3-scenario"
            :class="i === scenario ? 'lavender' : ''"
            :aria-pressed="i === scenario"
            :disabled="d.chat.length > 0"
            @click="scenario = i"
          >
            <span class="v3-kicker">Skenario {{ i + 1 }}</span>
            <h2>{{ title }}</h2>
            <p>{{ i === 0 ? 'Memberi ruang untuk bercerita.' : 'Membangun percakapan yang tenang.' }}</p>
          </button>
        </div>
        <section class="v3-card">
          <div class="v3-section-title">
            <h2>{{ scenarios[scenario] }}</h2>
            <span class="v3-badge">Latihan opsional</span>
          </div>
          <p class="v3-muted">Percakapan latihan menggunakan respons terstruktur selama sesi ini.</p>
          <div class="v3-chat" role="log" aria-label="Percakapan skenario fiktif" aria-live="polite">
            <p class="v3-bubble">
              <small>Anak · skenario fiktif</small
              >{{
                scenario === 0
                  ? 'Bu Guru, bolehkah saya bercerita? Saya merasa kurang nyaman.'
                  : 'Bu Guru, saya ingin bercerita tetapi belum tahu harus mulai dari mana.'
              }}
            </p>
            <p v-for="(message, i) in d.chat" :key="i" class="v3-bubble" :class="{ own: message.role === 'user' }">
              <small>{{ message.role === 'user' ? 'Anda · guru' : 'Anak · skenario fiktif' }}</small>{{ message.text }}
            </p>
          </div>
          <form v-if="replies < 3" class="v3-stack" @submit.prevent="send">
            <label class="v3-field"
              >Balasan Anda sebagai guru<textarea
                v-model="message"
                required
                maxlength="500"
                rows="3"
                placeholder="Tulis balasan untuk tokoh fiktif…"
              ></textarea>
            </label>
            <div class="v3-row">
              <small>{{ message.length }} / 500 karakter</small
              ><button class="v3-button primary" :disabled="!message.trim()">Kirim balasan →</button>
            </div>
          </form>
          <template v-else
            ><div class="v3-callout mint">
              <p>
                Latihan percakapan selesai. Refleksikan: apakah balasan Anda memberi ruang untuk didengar dan
                menggunakan bahasa yang tenang? Refleksi ini bukan penilaian klinis.
              </p>
            </div>
            <button class="v3-button primary" @click="finish">Selesaikan latihan</button></template
          >
        </section>
        <section class="v3-card">
          <h2>Ingin melanjutkan tanpa simulasi?</h2>
          <p>Anda tetap dapat mengikuti posttest setelah jadwal ditentukan peneliti.</p>
          <button class="v3-button" @click="skip">Lewati simulasi</button>
        </section></template
      ></template
    >
  </PageFrame>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { IonIcon, onIonViewWillEnter, alertController } from '@ionic/vue';
import { lockClosedOutline, shieldCheckmarkOutline, checkmarkCircleOutline } from 'ionicons/icons';
import PageFrame from '@/components/v3/PageFrame.vue';
import { useLearningStore } from '@/stores/learning';
const learning = useLearningStore();
const d = computed(() => learning.data);
const message = ref('');
const scenario = ref(0);
const scenarios = ['Membangun rasa aman', 'Mendengarkan dengan tenang'];
const replies = computed(() => d.value?.chat.filter((m) => m.role === 'user').length || 0);
function send(): void {
  if (!d.value || !message.value.trim() || replies.value >= 3) return;
  d.value.chat.push({ role: 'user', text: message.value.trim() });
  d.value.chat.push({
    role: 'assistant',
    text: [
      'Terima kasih sudah mendengarkan, Bu Guru.',
      'Saya ingin bercerita pelan-pelan.',
      'Saya merasa lebih tenang setelah didengarkan.',
    ][replies.value - 1]!,
  });
  message.value = '';
  learning.save();
}
function finish(): void {
  if (d.value) {
    d.value.ai = 'completed';
    learning.save();
  }
}
async function skip(): Promise<void> {
  const alert = await alertController.create({
    header: 'Lewati simulasi?',
    message: 'Simulasi bersifat opsional. Setelah melewati, Anda dapat menunggu jadwal posttest.',
    buttons: [
      { text: 'Tetap berlatih', role: 'cancel' },
      { text: 'Lewati', role: 'confirm' },
    ],
  });
  await alert.present();
  if ((await alert.onDidDismiss()).role === 'confirm' && d.value) {
    d.value.ai = 'skipped';
    learning.save();
  }
}
onIonViewWillEnter(() => {
  learning.load();
  message.value = '';
});
</script>
