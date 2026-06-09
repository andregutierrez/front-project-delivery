<script setup lang="ts">
import {
  CoreCard,
  CoreStack,
  CoreCluster,
  CoreText,
  CoreBadge,
  CoreDivider,
  CoreEmpty,
} from '@andregutierrez/core-ui'
import type { MeuSinal, SinalStatus } from '@/types/domain'

defineProps<{
  sinais: MeuSinal[]
}>()

type Tone = 'success' | 'warning' | 'info' | 'danger' | 'neutral'

const STATUS_TONE: Record<SinalStatus, Tone> = {
  promovido: 'success',
  analise: 'warning',
  triagem: 'info',
  descartado: 'danger',
}

const STATUS_LABEL: Record<SinalStatus, string> = {
  promovido: 'Promovido',
  analise: 'Em análise',
  triagem: 'Em triagem',
  descartado: 'Descartado',
}
</script>

<template>
  <CoreCard padding="none">
    <CoreStack gap="none">
      <CoreCluster align="center" gap="sm" as="header">
        <CoreText variant="overline" tone="subtle">Meus sinais enviados</CoreText>
      </CoreCluster>
      <CoreDivider />
      <CoreEmpty
        v-if="sinais.length === 0"
        title="Nenhum sinal enviado ainda"
        description="Seus relatos aparecerão aqui após o envio."
        icon="Signal"
      />
      <CoreStack v-else gap="none">
        <CoreStack
          v-for="(s, i) in sinais"
          :key="s.code"
          gap="xs"
        >
          <CoreCluster justify="between" align="start" :wrap="false">
            <CoreStack gap="none">
              <CoreText variant="mono" tone="subtle">{{ s.code }}</CoreText>
              <CoreText variant="body" weight="medium">{{ s.titulo }}</CoreText>
              <CoreText variant="caption" tone="subtle">{{ s.time }}</CoreText>
            </CoreStack>
            <CoreBadge :tone="STATUS_TONE[s.status]" size="sm">
              {{ STATUS_LABEL[s.status] }}
            </CoreBadge>
          </CoreCluster>
          <CoreDivider v-if="i < sinais.length - 1" />
        </CoreStack>
      </CoreStack>
    </CoreStack>
  </CoreCard>
</template>
