<template>
  <IonPage
    ><IonContent
      ><main class="session-page respondent-page">
        <PageHeader title="Profil" subtitle="Akun dan informasi penelitian Anda." />
        <section v-if="auth.user" class="app-card section-stack" aria-labelledby="account-title">
          <h2 id="account-title">Data diri</h2>
          <dl class="profile-fields">
            <div>
              <dt>Nama</dt>
              <dd>{{ auth.user.name }}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{{ auth.user.email }}</dd>
            </div>
            <div>
              <dt>Peran</dt>
              <dd>Responden</dd>
            </div>
          </dl>
        </section>
        <section class="app-card section-stack" aria-labelledby="consent-title">
          <h2 id="consent-title">Persetujuan penelitian</h2>
          <span class="status-badge">{{ auth.user?.consentAt ? 'Sudah tercatat' : 'Belum tercatat' }}</span>
          <p>
            {{
              auth.user?.consentAt
                ? `Tercatat pada ${consentDate}.`
                : 'Persetujuan penelitian belum dikumpulkan pada aplikasi demo ini.'
            }}
          </p>
        </section>
        <section class="app-card section-stack" aria-labelledby="help-title">
          <h2 id="help-title">Bantuan</h2>
          <p>
            Aplikasi ini memakai data contoh. Untuk pertanyaan tentang partisipasi atau persetujuan penelitian, hubungi
            tim penyelenggara penelitian Anda.
          </p>
          <p class="muted-copy">
            Konten contoh bukan saran medis. Jangan masukkan data kesehatan pribadi ke aplikasi demo.
          </p>
        </section>
        <LogoutButton class="mobile-logout" /></main></IonContent
  ></IonPage>
</template>
<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';
import { computed } from 'vue';
import PageHeader from '@/components/app/PageHeader.vue';
import LogoutButton from '@/components/layout/LogoutButton.vue';
import { useAuthStore } from '@/stores/auth';
const auth = useAuthStore();
const consentDate = computed(() => {
  const date = new Date(auth.user?.consentAt ?? '');
  return Number.isNaN(date.getTime())
    ? 'tanggal tidak tersedia'
    : new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(date);
});
</script>
