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
  CoreIcon,
  CoreViewSwitcher,
  CoreEmpty,
} from '@andregutierrez/core-ui'
import type { ViewSwitcherOption } from '@andregutierrez/core-ui'
import { useRouter } from 'vue-router'

const router = useRouter()

type SpecState = 'Draft' | 'Review' | 'Approved'

interface Spec {
  key: string
  code: string
  title: string
  state: SpecState
  owner: string
  updatedAt: string
}

const specs: Spec[] = [
  { key: 'spec-001', code: 'SP-001', title: 'Feed de sinais – triagem manual', state: 'Approved', owner: 'Ana Lima', updatedAt: '2026-06-05' },
  { key: 'spec-002', code: 'SP-002', title: 'Dossiê de contexto – criação e edição', state: 'Review', owner: 'Carlos Mota', updatedAt: '2026-06-08' },
  { key: 'spec-003', code: 'SP-003', title: 'Coleta de pesquisa qualitativa', state: 'Draft', owner: 'Beatriz Souza', updatedAt: '2026-06-09' },
  { key: 'spec-004', code: 'SP-004', title: 'Dashboard de portfolio', state: 'Draft', owner: 'André Gutierrez', updatedAt: '2026-06-10' },
]

const STATE_LABEL: Record<SpecState, string> = { Draft: 'Rascunho', Review: 'Em revisão', Approved: 'Aprovado' }
const STATE_TONE: Record<SpecState, 'neutral' | 'warning' | 'success'> = { Draft: 'neutral', Review: 'warning', Approved: 'success' }
const STATE_ACCENT: Record<SpecState, 'accent' | 'success' | undefined> = { Draft: undefined, Review: 'accent', Approved: 'success' }

const viewOptions: ViewSwitcherOption[] = [
  { value: 'lista', label: 'Lista' },
  { value: 'funil', label: 'Funil' },
]
const view = ref<'lista' | 'funil'>('lista')

const funnelGroups: SpecState[] = ['Draft', 'Review', 'Approved']
</script>

<template>
  <CorePageHeader
    eyebrow="F03 · Especificação"
    title="Especificações"
    description="Especificações funcionais e critérios de aceitação por funcionalidade."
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

        <template v-if="view === 'lista'">
          <CoreText variant="caption" tone="subtle">{{ specs.length }} especificações</CoreText>
          <CoreStack gap="xs">
            <CoreListRow
              v-for="spec in specs"
              :key="spec.key"
              clickable
              :accent="STATE_ACCENT[spec.state]"
              @click="router.push(`/specs/${spec.key}`)"
            >
              <CoreStack gap="xs">
                <CoreCluster gap="xs">
                  <CoreText variant="mono" tone="subtle" as="span">{{ spec.code }}</CoreText>
                  <CoreText variant="body" weight="semibold" as="span">{{ spec.title }}</CoreText>
                  <CoreBadge :tone="STATE_TONE[spec.state]" size="xs">{{ STATE_LABEL[spec.state] }}</CoreBadge>
                </CoreCluster>
                <CoreCluster gap="xs">
                  <CoreText variant="caption" tone="subtle" as="span">{{ spec.owner }}</CoreText>
                  <CoreText variant="caption" tone="subtle" as="span">· {{ spec.updatedAt }}</CoreText>
                </CoreCluster>
              </CoreStack>
              <template #end>
                <CoreIcon name="ChevronRight" :size="14" class="text-ink-4" />
              </template>
            </CoreListRow>
          </CoreStack>
        </template>

        <template v-else>
          <CoreCluster gap="md" align="start" wrap>
            <CoreStack v-for="state in funnelGroups" :key="state" gap="xs" class="min-w-[220px] flex-1">
              <CoreCluster gap="xs" align="center">
                <CoreText variant="caption" weight="medium" tone="subtle">{{ STATE_LABEL[state] }}</CoreText>
                <CoreBadge :tone="STATE_TONE[state]" size="xs">{{ specs.filter(s => s.state === state).length }}</CoreBadge>
              </CoreCluster>
              <CoreEmpty v-if="specs.filter(s => s.state === state).length === 0" icon="FileText" title="Nenhum item" description="" />
              <CoreListRow
                v-for="spec in specs.filter(s => s.state === state)"
                :key="spec.key"
                clickable
                :accent="STATE_ACCENT[spec.state]"
                @click="router.push(`/specs/${spec.key}`)"
              >
                <CoreStack gap="xs">
                  <CoreText variant="mono" tone="subtle" as="span">{{ spec.code }}</CoreText>
                  <CoreText variant="body" weight="semibold" as="span">{{ spec.title }}</CoreText>
                </CoreStack>
              </CoreListRow>
            </CoreStack>
          </CoreCluster>
        </template>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
