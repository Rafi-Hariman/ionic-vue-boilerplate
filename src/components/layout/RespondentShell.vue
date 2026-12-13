<template>
  <IonPage class="app-shell app-shell-respondent">
    <IonRouterOutlet :animation="participantTransition" />
  </IonPage>
</template>
<script setup lang="ts">
import { IonPage, IonRouterOutlet } from '@ionic/vue';
import { participantTransition } from '@/utils/participantMotion';
</script>
