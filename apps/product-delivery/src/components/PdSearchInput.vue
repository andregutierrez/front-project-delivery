<script setup lang="ts">
/** PdSearchInput — busca com largura contida (≈280px) para barras de filtro. */
import { CoreInput } from '@andregutierrez/core-ui'

const model = defineModel<string>({ default: '' })
defineProps<{ placeholder?: string }>()
</script>

<template>
  <div class="w-full max-w-[280px]">
    <CoreInput v-model="model" type="search" icon-left="Search" :placeholder="placeholder" />
  </div>
</template>
