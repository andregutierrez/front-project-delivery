<script setup lang="ts">
/** PdPageHeader — cabeçalho de página (eyebrow mono + título + subtítulo). */
import { CoreStack, CoreText } from '@andregutierrez/core-ui'

defineProps<{ eyebrow?: string; title: string; subtitle?: string }>()
</script>

<template>
  <CoreStack gap="xs">
    <CoreText v-if="eyebrow" variant="overline" tone="subtle">{{ eyebrow }}</CoreText>
    <CoreText variant="h3" as="h1">{{ title }}</CoreText>
    <CoreText v-if="subtitle" variant="body" tone="muted">{{ subtitle }}</CoreText>
    <slot />
  </CoreStack>
</template>
