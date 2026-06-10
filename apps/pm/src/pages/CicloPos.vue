<script setup lang="ts">
import { ref } from 'vue'
import {
  CorePageHeader,
  CoreContainer,
  CoreSection,
  CoreStack,
  CoreCluster,
  CorePanel,
  CoreText,
  CoreBadge,
  CoreViewSwitcher,
  CoreLifecycleStrip,
  CoreChecklist,
} from '@andregutierrez/core-ui'
import type { ChecklistItem, ViewSwitcherOption, LifecycleStep } from '@andregutierrez/core-ui'

const viewOptions: ViewSwitcherOption[] = [
  { value: 'pipeline', label: 'Pipeline' },
  { value: 'fitness', label: 'Fitness' },
]
const view = ref<'pipeline' | 'fitness'>('pipeline')

const etapas: LifecycleStep[] = [
  { key: 'f07', label: 'F07 Entrega', state: 'done', hint: '2026-06-01' },
  { key: 'f08', label: 'F08 Monitoramento', state: 'current', hint: 'em andamento' },
  { key: 'f09', label: 'F09 Aprendizado', state: 'pending', hint: 'aguardando dados' },
  { key: 'f10', label: 'F10 Retrospectiva', state: 'pending', hint: 'aguardando F09' },
]

const fitnessItems: ChecklistItem[] = [
  { state: 'ok', label: 'Métricas de adoção coletadas', hint: 'DAU +12% vs baseline' },
  { state: 'ok', label: 'Alertas de erro configurados', hint: 'Sentry · threshold 0.1%' },
  { state: 'pending', label: 'NPS pós-entrega coletado', hint: 'Pesquisa enviada em 2026-06-10' },
  { state: 'pending', label: 'Análise de funil completa', hint: 'Aguardando 2 semanas de dados' },
  { state: 'pending', label: 'Hipóteses de melhoria documentadas', hint: 'F09 não iniciado' },
  { state: 'ok', label: 'Rollback testado e documentado', hint: 'Runbook v1.0' },
]
</script>

<template>
  <CorePageHeader
    eyebrow="F07–F10 · Pós-Implementação"
    title="Ciclo pós-impl"
    description="Monitoramento, aprendizado e retrospectiva após a entrega do ciclo."
  >
    <template #actions>
      <CoreBadge tone="brand" size="sm">PM / PO</CoreBadge>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreStack gap="md">
        <CoreLifecycleStrip :steps="etapas" />

        <CoreCluster gap="sm" align="center" justify="end">
          <CoreViewSwitcher v-model="view" :options="viewOptions" />
        </CoreCluster>

        <template v-if="view === 'pipeline'">
          <CoreCluster gap="md" align="start" wrap>
            <CorePanel
              v-for="etapa in etapas"
              :key="etapa.key"
              :icon="etapa.state === 'done' ? 'CheckCircle' : etapa.state === 'current' ? 'Activity' : 'Clock'"
              :title="etapa.label"
              class="flex-1 min-w-[200px]"
            >
              <CoreText variant="caption" tone="subtle" class="px-4 py-2">{{ etapa.hint ?? '—' }}</CoreText>
            </CorePanel>
          </CoreCluster>
        </template>

        <template v-else>
          <CorePanel icon="Activity" title="Fitness do ciclo" :count="fitnessItems.filter(i => i.state === 'ok').length">
            <CoreStack gap="md" class="p-4">
              <CoreChecklist :items="fitnessItems" />
              <CoreText variant="caption" tone="subtle">
                {{ fitnessItems.filter(i => i.state === 'ok').length }}/{{ fitnessItems.length }} critérios de fitness OK
              </CoreText>
            </CoreStack>
          </CorePanel>
        </template>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
