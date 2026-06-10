<script setup lang="ts">
import { CoreAppShell, CoreToastViewport } from '@andregutierrez/core-ui'
import PdSidebar from '@/components/PdSidebar.vue'
</script>

<template>
  <CoreAppShell>
    <template #sidebar>
      <PdSidebar />
    </template>
    <RouterView />
  </CoreAppShell>

  <CoreToastViewport />
</template>
