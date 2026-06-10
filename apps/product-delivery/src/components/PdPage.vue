<script setup lang="ts">
/** PdPage — área de conteúdo com padding e largura máxima (casca das páginas). */
withDefaults(defineProps<{ gap?: string; maxWidth?: string }>(), {
  gap: '14px',
  maxWidth: '1080px',
})
</script>

<template>
  <div class="pd-page" :style="{ gap, maxWidth }">
    <slot />
  </div>
</template>

<style scoped>
.pd-page {
  display: flex;
  flex-direction: column;
  padding: 22px 26px 60px;
  width: 100%;
}
</style>
