<script setup lang="ts">
import {
  CoreListRow,
  CoreStack,
  CoreCluster,
  CoreText,
  CoreBadge,
  CoreCheckbox,
  CoreIcon,
} from '@andregutierrez/core-ui'
import type { SinalPm } from '@/types/domain'
import { relativeTime } from '@/utils/relativeTime'
import { SOURCE_TONE, SOURCE_LABEL, STATE_TONE, STATE_LABEL } from '@/types/sinalLabels'

defineProps<{
  sinal: SinalPm
  selecionado: boolean
}>()

defineEmits<{ toggle: []; abrir: [] }>()
</script>

<template>
  <CoreListRow clickable flat :active="selecionado" @click="$emit('abrir')">
    <template #start>
      <CoreCheckbox
        :model-value="selecionado"
        aria-label="Selecionar sinal"
        @update:model-value="$emit('toggle')"
        @click.stop
      />
    </template>
    <CoreStack gap="xs">
      <CoreCluster align="center" gap="xs" wrap>
        <CoreText variant="mono" tone="subtle" as="span">{{ sinal.code }}</CoreText>
        <CoreBadge :tone="SOURCE_TONE[sinal.source]" size="xs">{{ SOURCE_LABEL[sinal.source] }}</CoreBadge>
        <CoreBadge :tone="STATE_TONE[sinal.state]" size="xs">{{ STATE_LABEL[sinal.state] }}</CoreBadge>
        <CoreText v-if="sinal.occurrenceCount > 0" variant="caption" tone="subtle" as="span">
          {{ sinal.occurrenceCount }} ocorrência{{ sinal.occurrenceCount !== 1 ? 's' : '' }}
        </CoreText>
      </CoreCluster>
      <CoreText variant="body" weight="medium" as="span">{{ sinal.title }}</CoreText>
      <CoreText variant="caption" tone="subtle" as="span">{{ relativeTime(sinal.createdAt) }}</CoreText>
    </CoreStack>
    <template #end>
      <CoreIcon name="ChevronRight" :size="16" color="var(--core-ink-3)" />
    </template>
  </CoreListRow>
</template>
