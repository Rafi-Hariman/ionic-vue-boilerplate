<template>
  <form class="admin-editor" aria-label="Form materi" @submit.prevent="save">
    <h2>{{ material ? 'Ubah materi' : 'Tambah materi' }}</h2>
    <fieldset :disabled="busy">
      <label class="admin-field">Judul materi<input v-model="draft.title" required maxlength="200" /></label>
      <label class="admin-field">Kategori<input v-model="draft.category" required maxlength="100" /></label>
      <label class="admin-field"
        >Durasi (menit)<input v-model.number="draft.minutes" required type="number" min="1" step="1"
      /></label>
      <label class="admin-field">Isi materi<textarea v-model="draft.body" required rows="7" /></label>
      <label class="admin-field"
        >URL gambar (opsional)<input v-model="imageUrl" type="url" placeholder="https://…"
      /></label>
      <label class="admin-field"
        >URL video embed (opsional)<input v-model="videoUrl" type="url" placeholder="https://www.youtube.com/embed/…"
      /></label>
      <p class="admin-editor-note">
        Gunakan materi berlabel Contoh. Video mendukung URL HTTPS embed YouTube atau Vimeo.
      </p>
    </fieldset>
    <p v-if="validation || error" class="save-error" role="alert">{{ validation || error }}</p>
    <div class="admin-actions">
      <button class="admin-button admin-button-primary" type="submit" :disabled="busy">
        {{ busy ? 'Menyimpan…' : 'Simpan materi' }}</button><button
        class="admin-button"
        type="button"
        :disabled="busy"
        @click="$emit('cancel')"
      >
        Batal
      </button>
    </div>
  </form>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import type { Material } from '@/types';
import { getVideoEmbedUrl } from '@/utils/media';
const props = defineProps<{ material: Material | null; busy: boolean; error: string }>();
const emit = defineEmits<{ save: [material: Material]; cancel: [] }>();
const draft = ref<Material>(
  props.material ? { ...props.material } : { id: crypto.randomUUID(), title: '', category: '', minutes: 5, body: '' },
);
const imageUrl = ref(props.material?.imageUrl ?? '');
const videoUrl = ref(props.material?.videoUrl ?? '');
const validation = ref('');
function save(): void {
  if (props.busy) return;
  validation.value = '';
  if (
    !draft.value.title.trim() ||
    !draft.value.category.trim() ||
    !draft.value.body.trim() ||
    !Number.isInteger(draft.value.minutes) ||
    draft.value.minutes <= 0
  ) {
    validation.value = 'Lengkapi judul, kategori, isi, dan durasi dalam menit bulat positif.';
    return;
  }
  if (imageUrl.value.trim() && !/^https:\/\//i.test(imageUrl.value.trim())) {
    validation.value = 'URL gambar harus menggunakan HTTPS.';
    return;
  }
  if (videoUrl.value.trim() && !getVideoEmbedUrl(videoUrl.value.trim())) {
    validation.value = 'Gunakan URL embed HTTPS YouTube atau Vimeo yang didukung.';
    return;
  }
  emit('save', {
    id: draft.value.id,
    title: draft.value.title.trim(),
    category: draft.value.category.trim(),
    minutes: draft.value.minutes,
    body: draft.value.body.trim(),
    ...(imageUrl.value.trim() ? { imageUrl: imageUrl.value.trim() } : {}),
    ...(videoUrl.value.trim() ? { videoUrl: videoUrl.value.trim() } : {}),
  });
}
</script>
