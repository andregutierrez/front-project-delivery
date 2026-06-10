<script setup lang="ts">
import {
  CoreListRow,
  CoreStack,
  CoreCluster,
  CoreText,
  CoreBadge,
  CoreIcon,
} from '@andregutierrez/core-ui'
import type { Dossie, DossieState } from '@/types/domain'
import { relativeTime } from '@/utils/relativeTime'

defineProps<{
  dossie: Dossie
}>()

defineEmits<{ abrir: [] }>()

const STATE_LABEL: Record<DossieState, string> = { Drafting: 'Rascunho', Validated: 'Validado' }
const STATE_TONE: Record<DossieState, 'warning' | 'success'> = { Drafting: 'warning', Validated: 'success' }
</script>

<template>
  <CoreListRow clickable flat @click="$emit('abrir')">
    <CoreStack gap="xs">
      <CoreCluster align="center" gap="xs" wrap>
        <CoreText variant="mono" tone="subtle" as="span">{{ dossie.code }}</CoreText>
        <CoreBadge :tone="STATE_TONE[dossie.state]" size="xs">{{ STATE_LABEL[dossie.state] }}</CoreBadge>
      </CoreCluster>
      <CoreText variant="body" weight="medium" as="span">{{ dossie.title }}</CoreText>
      <CoreCluster align="center" gap="xs" wrap>
        <CoreIcon name="Signal" :size="11" color="var(--core-ink-3)" />
        <CoreText variant="mono" tone="subtle" as="span">{{ dossie.signalCode }}</CoreText>
        <CoreText variant="caption" tone="subtle" as="span">· {{ relativeTime(dossie.openedAt) }}</CoreText>
      </CoreCluster>
    </CoreStack>
    <template #end>
      <CoreIcon name="ChevronRight" :size="16" color="var(--core-ink-3)" />
    </template>
  </CoreListRow>
</template>
