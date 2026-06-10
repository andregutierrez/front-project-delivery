<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import {
  CorePageHeader,
  CoreContainer,
  CoreSection,
  CoreTwoColumns,
  CorePanel,
  CoreStack,
  CoreCluster,
  CoreText,
  CoreBadge,
  CoreButton,
  CoreListRow,
  CoreBreadcrumb,
  CoreChecklist,
} from '@andregutierrez/core-ui'
import type { ChecklistItem } from '@andregutierrez/core-ui'
import PdColecaoIA, { type ColecaoField } from '@/components/PdColecaoIA.vue'
import { useColecaoIA } from '@/composables/useColecaoIA'

const route = useRoute()
const router = useRouter()

const baseline = {
  key: route.params.key as string,
  code: 'ARQ-001',
  title: 'Frontend – SPA Vue 3 + Vite',
  version: 'v3.1',
  status: 'Active',
}

const uid = () => crypto.randomUUID()

interface Adr { key: string; title: string; contexto: string; decisao: string; consequencias: string; via: 'human' | 'ai' }

const adrs = useColecaoIA<Adr>({
  fromProposta: p => ({ key: p.id, title: p.title, contexto: p.sub ?? '', decisao: p.meta ?? '', consequencias: '', via: 'ai' }),
  fromForm: r => ({ key: uid(), title: r['title'] ?? '', contexto: r['contexto'] ?? '', decisao: r['decisao'] ?? '', consequencias: r['consequencias'] ?? '', via: 'human' }),
  ask: t => ({ id: uid(), title: t, sub: 'Contexto a completar', meta: 'Decisão a avaliar', badgeTone: 'ai' }),
  initial: [
    { key: uid(), title: 'Usar Vue 3 Composition API em todos os componentes', contexto: 'Times diferentes com experiências variadas em Vue 2 e 3', decisao: 'Padronizar em Composition API + script setup', consequencias: 'Menos boilerplate, melhor suporte a TypeScript', via: 'human' },
  ],
})

const adrFields: ColecaoField[] = [
  { key: 'title', label: 'Título da decisão', required: true },
  { key: 'contexto', label: 'Contexto', type: 'textarea', placeholder: 'Qual problema motivou a decisão?' },
  { key: 'decisao', label: 'Decisão', type: 'textarea', placeholder: 'O que foi decidido?' },
  { key: 'consequencias', label: 'Consequências', type: 'textarea', placeholder: 'Trade-offs e impactos' },
]

const gateItems: ChecklistItem[] = [
  { state: 'ok', label: 'Diagrama C4 Level 2 atualizado', hint: 'ARQ-001 · v3.1' },
  { state: 'ok', label: 'ADRs numerados e com status', hint: '3 registros ativos' },
  { state: 'pending', label: 'Revisão com time de infra concluída', hint: 'Agendada para 2026-06-15' },
  { state: 'ok', label: 'Dependências externas documentadas', hint: '5 serviços mapeados' },
]
</script>

<template>
  <CorePageHeader
    eyebrow="F04 · Arquitetura"
    :title="baseline.title"
  >
    <template #actions>
      <CoreCluster gap="sm" align="center" :wrap="false">
        <CoreBadge tone="success" size="sm">Ativo</CoreBadge>
        <CoreButton variant="secondary" icon-left="ArrowLeft" @click="router.push('/arquitetura')">
          Baselines
        </CoreButton>
      </CoreCluster>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreStack gap="md">
        <CoreBreadcrumb :items="[{ label: 'Arquitetura', to: '/arquitetura' }, { label: baseline.code }]" />

        <CoreCluster gap="md" align="center">
          <CoreText variant="mono" tone="subtle" as="span">{{ baseline.code }}</CoreText>
          <CoreText variant="caption" tone="subtle" as="span">{{ baseline.version }}</CoreText>
        </CoreCluster>

        <CoreTwoColumns split="2/3" gap="md">
          <template #left>
            <PdColecaoIA
              title="ADRs"
              icon="BookMarked"
              code="adr_list_v1"
              :count="adrs.confirmados.value.length"
              :suggestions="adrs.pendentes.value"
              :fields="adrFields"
              :messages="adrs.msgs.value"
              :sending="adrs.sending.value"
              @accept="adrs.aceitar"
              @dismiss="adrs.descartar"
              @accept-all="adrs.aceitarTodas"
              @add="adrs.adicionar"
              @ask="adrs.perguntar"
            >
              <CoreListRow
                v-for="adr in adrs.confirmados.value"
                :key="adr.key"
                flat
              >
                <CoreStack gap="xs">
                  <CoreCluster gap="xs" align="center">
                    <CoreBadge v-if="adr.via === 'ai'" tone="ai" size="xs">IA</CoreBadge>
                    <CoreText variant="body" weight="semibold" as="span">{{ adr.title }}</CoreText>
                  </CoreCluster>
                  <CoreText v-if="adr.decisao" variant="caption" tone="subtle" as="span">{{ adr.decisao }}</CoreText>
                </CoreStack>
              </CoreListRow>
            </PdColecaoIA>
          </template>

          <template #right>
            <CorePanel icon="ShieldCheck" title="Gate arquitetural" :count="gateItems.filter(i => i.state === 'ok').length">
              <CoreStack gap="md" class="p-4">
                <CoreChecklist :items="gateItems" />
                <CoreText variant="caption" tone="subtle">
                  {{ gateItems.filter(i => i.state === 'ok').length }}/{{ gateItems.length }} critérios OK
                </CoreText>
              </CoreStack>
            </CorePanel>
          </template>
        </CoreTwoColumns>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
