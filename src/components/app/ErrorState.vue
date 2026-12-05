<template>
  <section class="feedback-state" role="alert">
    <IonIcon :icon="alertCircleOutline" aria-hidden="true" />
    <p>{{ message }}</p>
    <IonButton :disabled="retrying" @click="$emit('retry')">{{ retrying ? 'Memuat…' : 'Coba lagi' }}</IonButton>
  </section>
</template>

<script setup lang="ts">
import { IonButton, IonIcon } from '@ionic/vue';
import { alertCircleOutline } from 'ionicons/icons';
withDefaults(defineProps<{ message?: string; retrying?: boolean }>(), {
  message: 'Data belum dapat dimuat. Silakan coba lagi.',
  retrying: false,
});
defineEmits<{ retry: [] }>();
</script>
