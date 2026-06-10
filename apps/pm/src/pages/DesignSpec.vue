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
  CoreChecklist,
} from '@andregutierrez/core-ui'
import type { ChecklistItem, ViewSwitcherOption } from '@andregutierrez/core-ui'

const viewOptions: ViewSwitcherOption[] = [
  { value: 'frentes', label: '5 Frentes' },
  { value: 'checklist', label: 'Checklist' },
]
const view = ref<'frentes' | 'checklist'>('frentes')

interface FrenteItem { label: string; status: 'ok' | 'pendente' }
interface Frente { key: string; icon: string; title: string; items: FrenteItem[] }

const frentes: Frente[] = [
  {
    key: 'tipografia',
    icon: 'Type',
    title: 'Tipografia',
    items: [
      { label: 'Escala de tamanhos definida (xs → 2xl)', status: 'ok' },
      { label: 'Família de fonte documentada', status: 'ok' },
      { label: 'Line-height e tracking revisados', status: 'pendente' },
    ],
  },
  {
    key: 'cores',
    icon: 'Palette',
    title: 'Paleta de cores',
    items: [
      { label: 'Tokens semânticos mapeados (ink, paper, brand, etc.)', status: 'ok' },
      { label: 'Dark mode tokens definidos', status: 'pendente' },
    ],
  },
  {
    key: 'spacing',
    icon: 'Maximize',
    title: 'Espaçamento',
    items: [
      { label: 'Grid de 4px aplicado em todos os componentes', status: 'ok' },
      { label: 'Padding interno dos componentes documentado', status: 'ok' },
    ],
  },
  {
    key: 'componentes',
    icon: 'Puzzle',
    title: 'Componentes',
    items: [
      { label: 'Inventário de componentes atualizado', status: 'ok' },
      { label: 'Variantes documentadas no Figma', status: 'pendente' },
      { label: 'Acessibilidade (WCAG 2.1 AA) verificada', status: 'pendente' },
    ],
  },
  {
    key: 'motion',
    icon: 'Zap',
    title: 'Motion',
    items: [
      { label: 'Duração de transições definida (150ms / 250ms)', status: 'ok' },
      { label: 'Easing padrão documentado', status: 'pendente' },
    ],
  },
]

const checklistItems: ChecklistItem[] = [
  { state: 'ok', label: 'Escala tipográfica definida' },
  { state: 'ok', label: 'Tokens semânticos de cor mapeados' },
  { state: 'ok', label: 'Grid de 4px aplicado' },
  { state: 'ok', label: 'Inventário de componentes atualizado' },
  { state: 'ok', label: 'Duração de transições definida' },
  { state: 'pending', label: 'Line-height e tracking revisados' },
  { state: 'pending', label: 'Dark mode tokens definidos' },
  { state: 'pending', label: 'Variantes documentadas no Figma' },
]
</script>

<template>
  <CorePageHeader
    eyebrow="F03 · Design Spec"
    title="Design Spec – v1.2"
    description="Especificação de design do sistema — tipografia, cores, espaçamento, componentes e motion."
  >
    <template #actions>
      <CoreBadge tone="brand" size="sm">Design / PM</CoreBadge>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreStack gap="md">
        <CoreCluster gap="sm" align="center" justify="end">
          <CoreViewSwitcher v-model="view" :options="viewOptions" />
        </CoreCluster>

        <template v-if="view === 'frentes'">
          <CoreCluster gap="md" align="start" wrap>
            <CorePanel
              v-for="frente in frentes"
              :key="frente.key"
              :icon="frente.icon"
              :title="frente.title"
              :count="frente.items.filter(i => i.status === 'ok').length"
              class="flex-1 min-w-[240px]"
            >
              <CoreStack gap="none">
                <CoreListRow
                  v-for="item in frente.items"
                  :key="item.label"
                  flat
                >
                  <CoreCluster gap="xs" align="center">
                    <CoreBadge :tone="item.status === 'ok' ? 'success' : 'neutral'" size="xs">
                      {{ item.status === 'ok' ? 'OK' : 'Pendente' }}
                    </CoreBadge>
                    <CoreText variant="body" as="span">{{ item.label }}</CoreText>
                  </CoreCluster>
                </CoreListRow>
              </CoreStack>
            </CorePanel>
          </CoreCluster>
        </template>

        <template v-else>
          <CorePanel icon="CheckSquare" title="Checklist de design" :count="checklistItems.filter(i => i.state === 'ok').length">
            <CoreStack gap="md" class="p-4">
              <CoreChecklist :items="checklistItems" />
              <CoreText variant="caption" tone="subtle">
                {{ checklistItems.filter(i => i.state === 'ok').length }}/{{ checklistItems.length }} itens concluídos
              </CoreText>
            </CoreStack>
          </CorePanel>
        </template>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
