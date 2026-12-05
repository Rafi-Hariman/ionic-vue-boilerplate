<template>
  <IonPage
    ><IonContent
      ><main class="session-page admin-page">
        <PageHeader title="Ringkasan" subtitle="Pantau partisipasi dan penyelesaian tahapan penelitian." />
        <p>Halo, {{ auth.user?.name }}.</p>
        <SkeletonList v-if="loading" />
        <ErrorState v-else-if="error" :message="error" @retry="load" />
        <template v-else-if="data">
          <div class="admin-stats">
            <StatCard label="Jumlah responden" :value="data.respondents" />
            <StatCard label="Selesai pre-test" :value="data.completedPretest" />
            <StatCard label="Selesai post-test" :value="data.completedPosttest" />
          </div>
          <section class="app-card section-stack">
            <h2>Ikuti perkembangan penelitian</h2>
            <p class="muted-copy">Periksa status responden, bandingkan hasil, atau perbarui materi dan soal contoh.</p>
            <div class="admin-actions">
              <RouterLink class="admin-button" to="/admin/respondents">Lihat responden</RouterLink
              ><RouterLink class="admin-button" to="/admin/results">Lihat hasil</RouterLink>
            </div>
          </section>
          <p v-if="!data.respondents" class="muted-copy">Belum ada responden terdaftar.</p>
          <p class="example-note">Data contoh untuk demonstrasi penelitian.</p>
        </template>
        <LogoutButton class="mobile-logout" /></main></IonContent
  ></IonPage>
</template>
<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';
import { RouterLink } from 'vue-router';
import PageHeader from '@/components/app/PageHeader.vue';
import StatCard from '@/components/app/StatCard.vue';
import SkeletonList from '@/components/app/SkeletonList.vue';
import ErrorState from '@/components/app/ErrorState.vue';
import LogoutButton from '@/components/layout/LogoutButton.vue';
import { useAdminData } from '@/composables/useAdminData';
import { adminService } from '@/services/admin';
import { useAuthStore } from '@/stores/auth';
const auth = useAuthStore();
const { data, loading, error, load } = useAdminData(() => adminService.overview());
</script>
