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
  CoreKpiTile,
  CoreDataTable,
  CoreLifecycleStrip,
} from '@andregutierrez/core-ui'
import type { Column, ViewSwitcherOption, LifecycleStep } from '@andregutierrez/core-ui'

const viewOptions: ViewSwitcherOption[] = [
  { value: 'tabela', label: 'Tabela' },
  { value: 'fases', label: 'Fases' },
]
const view = ref<'tabela' | 'fases'>('tabela')

interface Projeto extends Record<string, unknown> {
  key: string
  codigo: string
  nome: string
  estado: string
  progresso: string
  prazo: string
}

const projetos: Projeto[] = [
  { key: 'p1', codigo: 'INIT-001', nome: 'Setup inicial da plataforma', estado: 'Em andamento', progresso: '72%', prazo: '2026-07-01' },
  { key: 'p2', codigo: 'DISC-002', nome: 'Descoberta – checkout redesign', estado: 'Concluído', progresso: '100%', prazo: '2026-05-30' },
  { key: 'p3', codigo: 'SPEC-003', nome: 'Especificação portal externo', estado: 'Em andamento', progresso: '45%', prazo: '2026-07-15' },
  { key: 'p4', codigo: 'ARQ-004', nome: 'Baseline de arquitetura v3', estado: 'Atrasado', progresso: '30%', prazo: '2026-06-01' },
]

const colunas: Column<Projeto>[] = [
  { key: 'codigo', label: 'Código', mono: true, width: '100px' },
  { key: 'nome', label: 'Projeto' },
  { key: 'estado', label: 'Estado', width: '130px' },
  { key: 'progresso', label: 'Progresso', width: '100px', align: 'right' },
  { key: 'prazo', label: 'Prazo', width: '110px', mono: true },
]

const fases: LifecycleStep[] = [
  { key: 'f1', label: 'F01 Descoberta', state: 'done', hint: '3 projetos' },
  { key: 'f2', label: 'F02 Hipóteses', state: 'done', hint: '2 projetos' },
  { key: 'f3', label: 'F03 Especificação', state: 'current', hint: 'em andamento' },
  { key: 'f4', label: 'F04 Arquitetura', state: 'pending', hint: 'aguardando' },
]
</script>

<template>
  <CorePageHeader
    eyebrow="Estratégia"
    title="Portfolio"
    description="Visão consolidada de todos os projetos ativos, concluídos e atrasados."
  >
    <template #actions>
      <CoreBadge tone="brand" size="sm">PM / PO</CoreBadge>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreStack gap="md">
        <!-- KPI Tiles -->
        <CoreCluster gap="sm" wrap>
          <CoreKpiTile
            label="Total de projetos"
            :value="projetos.length"
          />
          <CoreKpiTile
            label="Em andamento"
            :value="projetos.filter(p => p.estado === 'Em andamento').length"
            tone="brand"
          />
          <CoreKpiTile
            label="Concluídos"
            :value="projetos.filter(p => p.estado === 'Concluído').length"
            tone="success"
          />
          <CoreKpiTile
            label="Atrasados"
            :value="projetos.filter(p => p.estado === 'Atrasado').length"
            tone="warning"
          />
        </CoreCluster>

        <CoreCluster gap="sm" align="center" justify="end">
          <CoreViewSwitcher v-model="view" :options="viewOptions" />
        </CoreCluster>

        <template v-if="view === 'tabela'">
          <CoreDataTable :rows="projetos" :columns="colunas" :bordered="false" row-key="key" hoverable />
        </template>

        <template v-else>
          <CoreLifecycleStrip :steps="fases" />
          <CorePanel
            v-for="fase in fases"
            :key="fase.key"
            :icon="fase.state === 'done' ? 'CheckCircle' : fase.state === 'current' ? 'Circle' : 'Clock'"
            :title="fase.label"
            :count="projetos.length"
          >
            <CoreText variant="caption" tone="subtle" class="px-4 py-2">
              {{ fase.hint ?? '—' }}
            </CoreText>
          </CorePanel>
        </template>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
