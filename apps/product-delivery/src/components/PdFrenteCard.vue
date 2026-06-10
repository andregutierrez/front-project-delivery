<script setup lang="ts">
/** PdFrenteCard — card clicável de "gestão por frente" (gauge + resumo + gerir →). */
import { CoreCard, CoreStack, CoreCluster, CoreText, CoreBadge, CoreProgress } from '@andregutierrez/core-ui'

const props = defineProps<{
  label: string
  pct: number
  sub: string
  state: 'done' | 'doing' | ''
}>()
const emit = defineEmits<{ open: [] }>()

const tone = props.state === 'done' ? 'success' : props.state === 'doing' ? 'info' : 'neutral'
const progTone = props.state === 'done' ? 'success' : props.state === 'doing' ? 'brand' : 'neutral'
</script>

<template>
  <CoreCard variant="subtle" padding="sm" interactive @click="emit('open')">
    <CoreStack gap="xs">
      <CoreCluster gap="xs" align="center" justify="between">
        <CoreText variant="caption" weight="semibold" as="span">{{ label }}</CoreText>
        <CoreBadge :tone="tone" size="xs">{{ pct }}%</CoreBadge>
      </CoreCluster>
      <CoreProgress :value="pct" :tone="progTone" size="xs" />
      <CoreText variant="mono" tone="subtle" as="span">{{ sub }}</CoreText>
      <CoreText variant="mono" tone="brand" as="span">gerir →</CoreText>
    </CoreStack>
  </CoreCard>
</template>
