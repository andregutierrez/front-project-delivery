<script setup lang="ts">
import { CoreAppShell, CoreToastViewport } from '@andregutierrez/core-ui'
import PdExternoTopbar from '@/components/PdExternoTopbar.vue'
import PdExternoSidebar from '@/components/PdExternoSidebar.vue'
</script>

<template>
  <CoreAppShell>
    <template #sidebar>
      <PdExternoSidebar />
    </template>
    <template #header>
      <PdExternoTopbar />
    </template>
    <RouterView />
  </CoreAppShell>

  <CoreToastViewport />
</template>
