<script setup lang="ts">
import { ref } from 'vue'
import {
  CorePageHeader,
  CoreContainer,
  CoreSection,
  CoreStack,
  CoreCluster,
  CoreListRow,
  CoreText,
  CoreBadge,
  CoreViewSwitcher,
} from '@andregutierrez/core-ui'
import type { ViewSwitcherOption } from '@andregutierrez/core-ui'
import PdColecaoIA, { type ColecaoField } from '@/components/PdColecaoIA.vue'
import { useColecaoIA } from '@/composables/useColecaoIA'

const viewOptions: ViewSwitcherOption[] = [
  { value: 'componente', label: 'Por componente' },
  { value: 'board', label: 'Board' },
]
const view = ref<'componente' | 'board'>('componente')

const uid = () => crypto.randomUUID()

interface Task { key: string; componente: string; tarefa: string; estimativa: string; via: 'human' | 'ai' }

const tasks = useColecaoIA<Task>({
  fromProposta: p => ({ key: p.id, componente: p.badge ?? '—', tarefa: p.title, estimativa: p.sub ?? '—', via: 'ai' }),
  fromForm: r => ({ key: uid(), componente: r['componente'] ?? '', tarefa: r['tarefa'] ?? '', estimativa: r['estimativa'] ?? '', via: 'human' }),
  ask: t => ({ id: uid(), title: t, badge: 'Core', sub: '2 pts', meta: 'do chat', badgeTone: 'brand' }),
  initial: [
    { key: uid(), componente: 'CorePanel', tarefa: 'Implementar slot de ações no header', estimativa: '1 pt', via: 'human' },
    { key: uid(), componente: 'CoreChecklist', tarefa: 'Criar componente de lista de critérios', estimativa: '2 pts', via: 'ai' },
    { key: uid(), componente: 'Router', tarefa: 'Adicionar rotas de specs e arquitetura', estimativa: '0.5 pt', via: 'human' },
  ],
})

const taskFields: ColecaoField[] = [
  { key: 'componente', label: 'Componente / área', placeholder: 'Ex.: CorePanel, Router, API', required: true },
  { key: 'tarefa', label: 'Tarefa', type: 'textarea', placeholder: 'Descreva o que precisa ser feito', required: true },
  { key: 'estimativa', label: 'Estimativa', placeholder: 'Ex.: 1 pt, 0.5 dia' },
]

type BoardStatus = 'Backlog' | 'Em andamento' | 'Concluído'
const boardStatuses: BoardStatus[] = ['Backlog', 'Em andamento', 'Concluído']
const boardMap: Record<BoardStatus, Task[]> = {
  Backlog: tasks.confirmados.value.slice(0, 1),
  'Em andamento': tasks.confirmados.value.slice(1, 2),
  Concluído: tasks.confirmados.value.slice(2),
}
</script>

<template>
  <CorePageHeader
    eyebrow="F06 · Plano de Dev"
    title="INIT-001 – Setup inicial"
    description="Plano de desenvolvimento do sprint de inicialização do projeto."
  >
    <template #actions>
      <CoreBadge tone="brand" size="sm">PM / PO</CoreBadge>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreStack gap="md">
        <CoreCluster gap="sm" align="center" justify="end">
          <CoreViewSwitcher v-model="view" :options="viewOptions" />
        </CoreCluster>

        <template v-if="view === 'componente'">
          <PdColecaoIA
            title="Tarefas"
            icon="ListChecks"
            code="tasks_plan_v1"
            :count="tasks.confirmados.value.length"
            :suggestions="tasks.pendentes.value"
            :fields="taskFields"
            :messages="tasks.msgs.value"
            :sending="tasks.sending.value"
            @accept="tasks.aceitar"
            @dismiss="tasks.descartar"
            @accept-all="tasks.aceitarTodas"
            @add="tasks.adicionar"
            @ask="tasks.perguntar"
          >
            <CoreListRow
              v-for="t in tasks.confirmados.value"
              :key="t.key"
              flat
            >
              <CoreStack gap="xs">
                <CoreCluster gap="xs" align="center">
                  <CoreBadge v-if="t.via === 'ai'" tone="ai" size="xs">IA</CoreBadge>
                  <CoreText variant="caption" tone="brand" as="span">{{ t.componente }}</CoreText>
                  <CoreText variant="body" as="span">{{ t.tarefa }}</CoreText>
                </CoreCluster>
                <CoreText variant="mono" tone="subtle" as="span">{{ t.estimativa }}</CoreText>
              </CoreStack>
            </CoreListRow>
          </PdColecaoIA>
        </template>

        <template v-else>
          <CoreCluster gap="md" align="start" wrap>
            <CoreStack v-for="status in boardStatuses" :key="status" gap="xs" class="min-w-[220px] flex-1">
              <CoreText variant="caption" weight="medium" tone="subtle">{{ status }}</CoreText>
              <CoreListRow
                v-for="t in boardMap[status]"
                :key="t.key"
              >
                <CoreStack gap="xs">
                  <CoreText variant="body" weight="semibold" as="span">{{ t.tarefa }}</CoreText>
                  <CoreCluster gap="xs">
                    <CoreText variant="caption" tone="brand" as="span">{{ t.componente }}</CoreText>
                    <CoreText variant="mono" tone="subtle" as="span">{{ t.estimativa }}</CoreText>
                  </CoreCluster>
                </CoreStack>
              </CoreListRow>
            </CoreStack>
          </CoreCluster>
        </template>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
