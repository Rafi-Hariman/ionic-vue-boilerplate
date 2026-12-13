<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>{{ appConfig.name }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">{{ appConfig.name }}</ion-title>
        </ion-toolbar>
      </ion-header>

      <div id="container">
        <strong>{{ appConfig.name }}</strong>
        <p>
          Fondasi aplikasi penelitian kesehatan.
          <a target="_blank" rel="noopener noreferrer" href="https://ionicframework.com/docs/components"
            >Dokumentasi komponen Ionic</a
          >
        </p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import { appConfig } from '@/config/app';
</script>

<style scoped>
#container {
  text-align: center;

  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
}

#container strong {
  font-size: 20px;
  line-height: 26px;
}

#container p {
  font-size: 16px;
  line-height: 22px;

  color: var(--app-muted);

  margin: 0;
}

#container a {
  text-decoration: none;
}
</style>
