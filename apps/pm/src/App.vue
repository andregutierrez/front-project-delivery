<script setup lang="ts">
import { CoreAppShell, CoreToastViewport } from '@andregutierrez/core-ui'
import PdPmTopbar from '@/components/PdPmTopbar.vue'
import PdPmSidebar from '@/components/PdPmSidebar.vue'
</script>

<template>
  <CoreAppShell>
    <template #sidebar>
      <PdPmSidebar />
    </template>
    <template #header>
      <PdPmTopbar />
    </template>
    <RouterView />
  </CoreAppShell>

  <CoreToastViewport />
</template>
