<script setup lang="ts">
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import {
  CoreTopbar,
  CoreBadge,
} from '@andregutierrez/core-ui'

const route = useRoute()
const title = computed(() => (route.meta.title as string) ?? 'Portal Externo')


</script>

<template>
  <CoreTopbar>
    <template #right>
      <CoreBadge tone="neutral" size="sm">Externo</CoreBadge>
    </template>
  </CoreTopbar>
</template>
