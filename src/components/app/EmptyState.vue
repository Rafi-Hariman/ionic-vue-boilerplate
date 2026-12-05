<template>
  <section class="feedback-state" role="status">
    <IonIcon :icon="icon ?? fileTrayOutline" aria-hidden="true" />
    <p>{{ message }}</p>
    <IonButton v-if="buttonText" @click="$emit('action')">{{ buttonText }}</IonButton>
  </section>
</template>

<script setup lang="ts">
import { IonButton, IonIcon } from '@ionic/vue';
import { fileTrayOutline } from 'ionicons/icons';
defineProps<{ message: string; buttonText?: string; icon?: string }>();
defineEmits<{ action: [] }>();
</script>
