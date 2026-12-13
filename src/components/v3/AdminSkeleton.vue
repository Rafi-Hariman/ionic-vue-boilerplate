<template>
  <p class="visually-hidden" role="status">Memuat data peserta…</p>
  <template v-if="overview">
    <div class="tamara-admin-stat-grid admin-skeleton" aria-hidden="true">
      <div v-for="n in 4" :key="n" class="tamara-admin-stat"><i class="short"></i><i class="value"></i><i></i></div>
    </div>
    <div class="tamara-admin-chart-grid admin-skeleton" aria-hidden="true">
      <div v-for="n in 2" :key="n" class="tamara-admin-chart-card">
        <i class="short"></i><i></i>
        <div v-for="row in 4" :key="row" class="chart-row">
          <i :style="{ width: n === 1 ? 100 - row * 12 + '%' : '70%' }"></i><i></i>
        </div>
      </div>
    </div>
  </template>
  <div v-else class="tamara-admin-results-content admin-skeleton" aria-hidden="true">
    <div class="tamara-admin-results-toolbar"><i></i><i></i><i class="count"></i></div>
    <i class="short"></i>
    <div class="rows">
      <div v-for="n in 6" :key="n" class="row">
        <i v-for="field in 7" :key="field"></i>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
defineProps<{ overview: boolean }>();
</script>
<style scoped>
.admin-skeleton {
  pointer-events: none;
}
.tamara-admin-stat,
.rows {
  background: var(--app-surface);
  border: 1px solid var(--app-divider);
  border-radius: var(--app-radius-card);
}
i {
  display: block;
  height: 14px;
  border-radius: var(--app-radius-control);
  background: var(--app-divider);
}
.short {
  width: 56%;
  height: 18px;
  margin-bottom: 8px;
}
.value {
  width: 34%;
  height: 32px;
}
.chart-row,
.row {
  display: grid;
  align-items: center;
  gap: 16px;
  grid-template-columns: 1fr 36px;
  min-height: 60px;
}
.tamara-admin-results-toolbar i {
  height: 46px;
}
.tamara-admin-results-toolbar .count {
  width: 112px;
  height: 14px;
}
.rows {
  container-type: inline-size;
  padding-inline: 16px;
}
.row {
  grid-template-columns: 28px 2fr 1fr 1fr 1.5fr 1fr 44px;
  min-height: 84px;
}
.row + .row {
  border-top: 1px solid var(--app-divider);
}
.row i:last-child {
  height: 40px;
}
@container (max-width: 880px) {
  .row {
    grid-template-columns: 1fr 1fr;
    padding-block: 20px;
  }
  .row i:first-child {
    display: none;
  }
  .row i:nth-child(2),
  .row i:last-child {
    grid-column: 1 / -1;
  }
}
@media (prefers-reduced-motion: no-preference) {
  i {
    background-image: linear-gradient(105deg, transparent 35%, var(--app-surface) 50%, transparent 65%);
    background-size: 240% 100%;
    animation: shimmer 1.55s ease-in-out infinite;
  }
  @keyframes shimmer {
    from {
      background-position: 100% 0;
    }
    to {
      background-position: 0 0;
    }
  }
}
</style>
