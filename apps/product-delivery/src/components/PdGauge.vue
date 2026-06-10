<script setup lang="ts">
/** PdGauge — barra de progresso de largura fixa (gauge inline das listas). */
import { CoreProgress } from '@andregutierrez/core-ui'

withDefaults(defineProps<{
  value: number
  tone?: 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'
  width?: string
}>(), { tone: 'brand', width: '90px' })
</script>

<template>
  <div :style="{ width }">
    <CoreProgress :value="value" :tone="tone" size="xs" />
  </div>
</template>
