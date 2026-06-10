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

const spec = {
  key: route.params.key as string,
  code: 'SP-002',
  title: 'Dossiê de contexto – criação e edição',
  state: 'Review',
  owner: 'Carlos Mota',
  version: '0.4',
}

const uid = () => crypto.randomUUID()

interface UserStory { key: string; story: string; criterio: string; via: 'human' | 'ai' }

const stories = useColecaoIA<UserStory>({
  fromProposta: p => ({ key: p.id, story: p.title, criterio: p.sub ?? '', via: 'ai' }),
  fromForm: r => ({ key: uid(), story: r['story'] ?? '', criterio: r['criterio'] ?? '', via: 'human' }),
  ask: t => ({ id: uid(), title: t, sub: 'Verificar com o PM', meta: 'do chat · rascunho' }),
  initial: [
    { key: uid(), story: 'Como PM, quero criar um dossiê a partir de um sinal promovido', criterio: 'Dado um sinal Promoted, ao clicar em "Criar dossiê" o sistema gera o dossiê no estado Drafting', via: 'human' },
    { key: uid(), story: 'Como PM, quero adicionar stakeholders ao dossiê via AI ou manualmente', criterio: 'Dado um dossiê aberto, posso adicionar via formulário ou aceitar sugestão da IA', via: 'ai' },
  ],
})

const storyFields: ColecaoField[] = [
  { key: 'story', label: 'História', type: 'textarea', placeholder: 'Como [papel], quero [ação]…', required: true },
  { key: 'criterio', label: 'Critério de aceite', type: 'textarea', placeholder: 'Dado… Quando… Então…' },
]

const gateItems: ChecklistItem[] = [
  { state: 'ok', label: 'Todas as histórias têm critérios de aceite', hint: 'SP-002 · 2 histórias verificadas' },
  { state: 'ok', label: 'Escopo revisado pelo PO', hint: 'Carlos Mota · 2026-06-08' },
  { state: 'pending', label: 'Estimativa de esforço preenchida', hint: 'Aguardando planning' },
  { state: 'fail', label: 'Nenhuma dependência bloqueante sem dono', hint: 'DEP-003 sem responsável' },
]
</script>

<template>
  <CorePageHeader
    eyebrow="F03 · Especificação"
    :title="spec.title"
  >
    <template #actions>
      <CoreCluster gap="sm" align="center" :wrap="false">
        <CoreBadge tone="warning" size="sm">{{ spec.state === 'Review' ? 'Em revisão' : spec.state }}</CoreBadge>
        <CoreButton variant="secondary" icon-left="ArrowLeft" @click="router.push('/specs')">
          Especificações
        </CoreButton>
      </CoreCluster>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreStack gap="md">
        <CoreBreadcrumb :items="[{ label: 'Especificações', to: '/specs' }, { label: spec.code }]" />

        <CoreCluster gap="md" align="center">
          <CoreText variant="mono" tone="subtle" as="span">{{ spec.code }}</CoreText>
          <CoreText variant="caption" tone="subtle" as="span">v{{ spec.version }} · {{ spec.owner }}</CoreText>
        </CoreCluster>

        <CoreTwoColumns split="2/3" gap="md">
          <template #left>
            <PdColecaoIA
              title="User Stories"
              icon="BookOpen"
              code="stories_spec_v1"
              :count="stories.confirmados.value.length"
              :suggestions="stories.pendentes.value"
              :fields="storyFields"
              :messages="stories.msgs.value"
              :sending="stories.sending.value"
              @accept="stories.aceitar"
              @dismiss="stories.descartar"
              @accept-all="stories.aceitarTodas"
              @add="stories.adicionar"
              @ask="stories.perguntar"
            >
              <CoreListRow
                v-for="s in stories.confirmados.value"
                :key="s.key"
                flat
              >
                <CoreStack gap="xs">
                  <CoreCluster gap="xs" align="center">
                    <CoreBadge v-if="s.via === 'ai'" tone="ai" size="xs">IA</CoreBadge>
                    <CoreText variant="body" weight="semibold" as="span">{{ s.story }}</CoreText>
                  </CoreCluster>
                  <CoreText v-if="s.criterio" variant="caption" tone="subtle" as="span">{{ s.criterio }}</CoreText>
                </CoreStack>
              </CoreListRow>
            </PdColecaoIA>
          </template>

          <template #right>
            <CorePanel icon="ShieldCheck" title="Gate Q-07" :count="gateItems.filter(i => i.state === 'ok').length">
              <CoreStack gap="md" class="p-4">
                <CoreChecklist :items="gateItems" />
                <CoreText variant="caption" tone="subtle">
                  {{ gateItems.filter(i => i.state === 'ok').length }}/{{ gateItems.length }} critérios OK · bloqueante se ≥ 1 fail
                </CoreText>
              </CoreStack>
            </CorePanel>
          </template>
        </CoreTwoColumns>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
