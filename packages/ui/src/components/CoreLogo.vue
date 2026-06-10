<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 22 })
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="core-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#EA5520" />
        <stop offset="100%" stop-color="#5B5BD6" />
      </linearGradient>
    </defs>
    <circle cx="16" cy="16" r="13" stroke="url(#core-logo-grad)" stroke-width="2.5" fill="none" />
    <circle cx="16" cy="16" r="5" fill="url(#core-logo-grad)" />
  </svg>
</template>
