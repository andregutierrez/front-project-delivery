<script setup lang="ts">
import { useRouter } from 'vue-router'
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
  CoreEmpty,
} from '@andregutierrez/core-ui'

const router = useRouter()

interface Baseline {
  key: string
  code: string
  title: string
  version: string
  status: 'Active' | 'Draft' | 'Deprecated'
  updatedAt: string
}

const baselines: Baseline[] = [
  { key: 'arq-001', code: 'ARQ-001', title: 'Frontend – SPA Vue 3 + Vite', version: 'v3.1', status: 'Active', updatedAt: '2026-05-20' },
  { key: 'arq-002', code: 'ARQ-002', title: 'Backend – .NET 9 Minimal API', version: 'v2.0', status: 'Active', updatedAt: '2026-05-15' },
  { key: 'arq-003', code: 'ARQ-003', title: 'Infra – Container + GitHub Actions', version: 'v1.4', status: 'Draft', updatedAt: '2026-06-01' },
  { key: 'arq-004', code: 'ARQ-004', title: 'Design System – core-ui tokens', version: 'v0.19', status: 'Active', updatedAt: '2026-06-10' },
]

const STATUS_LABEL: Record<Baseline['status'], string> = { Active: 'Ativo', Draft: 'Rascunho', Deprecated: 'Depreciado' }
const STATUS_TONE: Record<Baseline['status'], 'success' | 'neutral' | 'danger'> = { Active: 'success', Draft: 'neutral', Deprecated: 'danger' }
</script>

<template>
  <CorePageHeader
    eyebrow="F04 · Arquitetura"
    title="Baselines de arquitetura"
    description="Registros de decisão e snapshots da arquitetura corrente."
  >
    <template #actions>
      <CoreBadge tone="brand" size="sm">PM / PO</CoreBadge>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreStack gap="md">
        <CoreText variant="caption" tone="subtle">{{ baselines.length }} baselines</CoreText>

        <CoreEmpty v-if="baselines.length === 0" icon="Layers" title="Nenhum baseline registrado" description="Adicione o primeiro registro de arquitetura." />

        <CoreStack v-else gap="xs">
          <CoreListRow
            v-for="b in baselines"
            :key="b.key"
            clickable
            accent="accent"
            @click="router.push(`/arquitetura/${b.key}`)"
          >
            <CoreStack gap="xs">
              <CoreCluster gap="xs">
                <CoreText variant="mono" tone="subtle" as="span">{{ b.code }}</CoreText>
                <CoreText variant="body" weight="semibold" as="span">{{ b.title }}</CoreText>
                <CoreBadge :tone="STATUS_TONE[b.status]" size="xs">{{ STATUS_LABEL[b.status] }}</CoreBadge>
              </CoreCluster>
              <CoreCluster gap="xs">
                <CoreText variant="caption" tone="subtle" as="span">{{ b.version }}</CoreText>
                <CoreText variant="caption" tone="subtle" as="span">· atualizado {{ b.updatedAt }}</CoreText>
              </CoreCluster>
            </CoreStack>
            <template #end>
              <CoreIcon name="ChevronRight" :size="14" class="text-ink-4" />
            </template>
          </CoreListRow>
        </CoreStack>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
