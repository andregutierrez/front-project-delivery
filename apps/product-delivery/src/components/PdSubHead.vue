<script setup lang="ts">
/** PdSubHead — cabeçalho de sub-vista do tema (eyebrow DOS-007 · título + subtítulo). */
import { CoreStack, CoreText } from '@andregutierrez/core-ui'

defineProps<{ title: string; subtitle?: string }>()
</script>

<template>
  <CoreStack gap="xs">
    <CoreText variant="overline" tone="subtle">DOS-007 · {{ title }}</CoreText>
    <CoreText v-if="subtitle" variant="caption" tone="muted">{{ subtitle }}</CoreText>
  </CoreStack>
</template>
