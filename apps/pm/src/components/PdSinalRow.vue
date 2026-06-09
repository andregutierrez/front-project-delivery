<script setup lang="ts">
import {
  CoreCluster,
  CoreStack,
  CoreText,
  CoreBadge,
  CoreIcon,
  CoreDivider,
} from '@andregutierrez/core-ui'
import type { SinalPm, SinalSource, SinalState } from '@/types/domain'

type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'

const SOURCE_TONE: Record<SinalSource, BadgeTone> = {
  Monitored:   'info',
  Spontaneous: 'warning',
  Combined:    'brand',
}

const SOURCE_LABEL: Record<SinalSource, string> = {
  Monitored:   'Monitorado',
  Spontaneous: 'Espontâneo',
  Combined:    'Combinado',
}

const STATE_TONE: Record<SinalState, BadgeTone> = {
  Candidate: 'neutral',
  Triaged:   'info',
  Discarded: 'danger',
  Merged:    'neutral',
  Parked:    'neutral',
  Promoted:  'success',
}

const STATE_LABEL: Record<SinalState, string> = {
  Candidate: 'Candidato',
  Triaged:   'Triado',
  Discarded: 'Descartado',
  Merged:    'Fundido',
  Parked:    'Estacionado',
  Promoted:  'Promovido',
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'agora mesmo'
  if (mins < 60) return `há ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `há ${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 30) return `há ${days} dia${days !== 1 ? 's' : ''}`
  const months = Math.floor(days / 30)
  return `há ${months} mês${months !== 1 ? 'es' : ''}`
}

defineProps<{
  sinal: SinalPm
  selecionado: boolean
  isLast?: boolean
}>()

defineEmits<{ toggle: []; abrir: [] }>()
</script>

<template>
  <CoreCluster
    align="start"
    gap="md"
    :style="{
      padding: '10px 14px',
      background: selecionado ? 'var(--core-brand-50, #eff6ff)' : 'transparent',
      transition: 'background 0.15s',
    }"
  >
    <div
      :style="{ cursor: 'pointer', flexShrink: 0, paddingTop: '2px' }"
      @click.stop="$emit('toggle')"
    >
      <CoreIcon
        :name="selecionado ? 'CheckSquare' : 'Square'"
        :size="18"
        :color="selecionado ? 'var(--core-brand-500, #2563eb)' : 'var(--core-neutral-400, #9ca3af)'"
      />
    </div>
    <CoreStack
      gap="xs"
      :style="{ flex: 1, cursor: 'pointer', minWidth: 0 }"
      @click.stop="$emit('abrir')"
    >
      <CoreCluster align="center" gap="xs" wrap>
        <CoreText variant="mono" tone="subtle">{{ sinal.code }}</CoreText>
        <CoreBadge :tone="SOURCE_TONE[sinal.source]" size="xs">
          {{ SOURCE_LABEL[sinal.source] }}
        </CoreBadge>
        <CoreBadge :tone="STATE_TONE[sinal.state]" size="xs">
          {{ STATE_LABEL[sinal.state] }}
        </CoreBadge>
        <CoreText v-if="sinal.occurrenceCount > 0" variant="caption" tone="subtle">
          {{ sinal.occurrenceCount }} ocorrência{{ sinal.occurrenceCount !== 1 ? 's' : '' }}
        </CoreText>
      </CoreCluster>
      <CoreText variant="body" weight="medium">{{ sinal.title }}</CoreText>
      <CoreText variant="caption" tone="subtle">{{ relativeTime(sinal.createdAt) }}</CoreText>
    </CoreStack>
  </CoreCluster>
  <CoreDivider v-if="!isLast" />
</template>
