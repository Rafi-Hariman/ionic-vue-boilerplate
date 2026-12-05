<template>
  <IonPage
    ><IonContent
      ><main class="session-page admin-page">
        <PageHeader
          title="Responden"
          subtitle="Cari peserta dan periksa tahap yang telah diselesaikan."
        /><RespondentRecords :data="data" :loading="loading" :error="error" @retry="load" /></main></IonContent
  ></IonPage>
</template>
<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';
import PageHeader from '@/components/app/PageHeader.vue';
import RespondentRecords from '@/components/admin/RespondentRecords.vue';
import { useAdminData } from '@/composables/useAdminData';
import { adminService } from '@/services/admin';
const { data, loading, error, load } = useAdminData(() => adminService.results());
</script>
