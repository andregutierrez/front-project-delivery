<script setup lang="ts">
import { ref } from 'vue'
import {
  CorePageHeader,
  CoreContainer,
  CoreSection,
  CoreStack,
  CoreCluster,
  CorePanel,
  CoreListRow,
  CoreText,
  CoreBadge,
  CoreViewSwitcher,
  CoreDataTable,
} from '@andregutierrez/core-ui'
import type { Column, ViewSwitcherOption } from '@andregutierrez/core-ui'

const viewOptions: ViewSwitcherOption[] = [
  { value: 'projetos', label: 'Projetos' },
  { value: 'plugins', label: 'Plugins' },
]
const view = ref<'projetos' | 'plugins'>('projetos')

interface ProjetoAdmin extends Record<string, unknown> {
  key: string
  codigo: string
  nome: string
  estado: string
  responsavel: string
}

const projetos: ProjetoAdmin[] = [
  { key: 'p1', codigo: 'INIT-001', nome: 'Setup inicial da plataforma', estado: 'Ativo', responsavel: 'André Gutierrez' },
  { key: 'p2', codigo: 'DISC-002', nome: 'Descoberta – checkout redesign', estado: 'Arquivado', responsavel: 'Ana Lima' },
  { key: 'p3', codigo: 'SPEC-003', nome: 'Especificação portal externo', estado: 'Ativo', responsavel: 'Carlos Mota' },
]

const colunas: Column<ProjetoAdmin>[] = [
  { key: 'codigo', label: 'Código', mono: true, width: '100px' },
  { key: 'nome', label: 'Nome' },
  { key: 'estado', label: 'Estado', width: '110px' },
  { key: 'responsavel', label: 'Responsável' },
]

interface Plugin {
  key: string
  nome: string
  versao: string
  status: 'Ativo' | 'Inativo' | 'Beta'
  descricao: string
}

const plugins: Plugin[] = [
  { key: 'pl1', nome: 'AI Research Agent', versao: '0.3.1', status: 'Beta', descricao: 'Propõe entrevistas e materiais via LLM' },
  { key: 'pl2', nome: 'Jira Sync', versao: '1.0.4', status: 'Ativo', descricao: 'Sincroniza tarefas bidirecionalmente com Jira' },
  { key: 'pl3', nome: 'Figma Bridge', versao: '0.8.0', status: 'Beta', descricao: 'Importa componentes do Figma para o Design Spec' },
  { key: 'pl4', nome: 'Slack Notifier', versao: '1.2.0', status: 'Inativo', descricao: 'Envia alertas de marcos no Slack' },
]

const PLUGIN_TONE: Record<Plugin['status'], 'success' | 'warning' | 'neutral'> = {
  Ativo: 'success',
  Beta: 'warning',
  Inativo: 'neutral',
}
</script>

<template>
  <CorePageHeader
    eyebrow="Administração"
    title="Admin"
    description="Gerenciamento de projetos e plugins da plataforma."
  >
    <template #actions>
      <CoreBadge tone="danger" size="sm">Admin</CoreBadge>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreStack gap="md">
        <CoreCluster gap="sm" align="center" justify="end">
          <CoreViewSwitcher v-model="view" :options="viewOptions" />
        </CoreCluster>

        <template v-if="view === 'projetos'">
          <CoreDataTable :rows="projetos" :columns="colunas" :bordered="false" row-key="key" hoverable />
        </template>

        <template v-else>
          <CorePanel icon="Puzzle" title="Plugins instalados" :count="plugins.length">
            <CoreStack gap="none">
              <CoreListRow
                v-for="p in plugins"
                :key="p.key"
                flat
              >
                <CoreStack gap="xs">
                  <CoreCluster gap="xs" align="center">
                    <CoreText variant="body" weight="semibold" as="span">{{ p.nome }}</CoreText>
                    <CoreText variant="mono" tone="subtle" as="span">{{ p.versao }}</CoreText>
                    <CoreBadge :tone="PLUGIN_TONE[p.status]" size="xs">{{ p.status }}</CoreBadge>
                  </CoreCluster>
                  <CoreText variant="caption" tone="subtle" as="span">{{ p.descricao }}</CoreText>
                </CoreStack>
              </CoreListRow>
            </CoreStack>
          </CorePanel>
        </template>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
