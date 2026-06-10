<script setup lang="ts">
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
  CoreChecklist,
} from '@andregutierrez/core-ui'
import type { ChecklistItem } from '@andregutierrez/core-ui'

interface Pass {
  key: string
  rodada: string
  revisor: string
  data: string
  status: 'Aprovado' | 'Solicita mudanças' | 'Em andamento'
  comentarios: number
}

const passes: Pass[] = [
  { key: 'pass-1', rodada: 'Rodada 1', revisor: 'Ana Lima', data: '2026-06-08', status: 'Solicita mudanças', comentarios: 4 },
  { key: 'pass-2', rodada: 'Rodada 2', revisor: 'André Gutierrez', data: '2026-06-10', status: 'Aprovado', comentarios: 1 },
]

const STATUS_TONE: Record<Pass['status'], 'success' | 'warning' | 'info'> = {
  Aprovado: 'success',
  'Solicita mudanças': 'warning',
  'Em andamento': 'info',
}

const conformidade: ChecklistItem[] = [
  { state: 'ok', label: 'Testes unitários com cobertura ≥ 80%', hint: '83% · jest coverage report' },
  { state: 'ok', label: 'Nenhuma dependência com vulnerabilidade crítica', hint: 'npm audit · 0 critical' },
  { state: 'ok', label: 'Lint e formato passando sem warnings', hint: 'ESLint + Prettier · CI verde' },
  { state: 'fail', label: 'Sem console.log ou TODO não endereçado', hint: '2 TODOs encontrados em checkout.ts:47, cart.ts:12' },
  { state: 'pending', label: 'Changelog atualizado', hint: 'Aguardando aprovação final do PR' },
]
</script>

<template>
  <CorePageHeader
    eyebrow="F05 · Code Review"
    title="PR #187 – checkout flow"
    description="Revisão de código do fluxo de checkout. Integra pagamento, carrinho e confirmação."
  >
    <template #actions>
      <CoreBadge tone="success" size="sm">Aprovado</CoreBadge>
    </template>
  </CorePageHeader>

  <CoreContainer size="xl">
    <CoreSection padding="sm">
      <CoreStack gap="md">
        <CoreCluster gap="md" align="start" wrap>
          <CorePanel icon="GitPullRequest" title="Passes de revisão" :count="passes.length" class="flex-1 min-w-[300px]">
            <CoreStack gap="none">
              <CoreListRow
                v-for="p in passes"
                :key="p.key"
                flat
              >
                <CoreStack gap="xs">
                  <CoreCluster gap="xs" align="center">
                    <CoreText variant="body" weight="semibold" as="span">{{ p.rodada }}</CoreText>
                    <CoreBadge :tone="STATUS_TONE[p.status]" size="xs">{{ p.status }}</CoreBadge>
                  </CoreCluster>
                  <CoreCluster gap="xs">
                    <CoreText variant="caption" tone="subtle" as="span">{{ p.revisor }}</CoreText>
                    <CoreText variant="caption" tone="subtle" as="span">· {{ p.data }}</CoreText>
                    <CoreText variant="caption" tone="subtle" as="span">· {{ p.comentarios }} comentário{{ p.comentarios !== 1 ? 's' : '' }}</CoreText>
                  </CoreCluster>
                </CoreStack>
              </CoreListRow>
            </CoreStack>
          </CorePanel>

          <CorePanel icon="CheckSquare" title="Conformidade" :count="conformidade.filter(i => i.state === 'ok').length" class="flex-1 min-w-[300px]">
            <CoreStack gap="md" class="p-4">
              <CoreChecklist :items="conformidade" />
              <CoreText variant="caption" tone="subtle">
                {{ conformidade.filter(i => i.state === 'ok').length }}/{{ conformidade.length }} critérios OK
              </CoreText>
            </CoreStack>
          </CorePanel>
        </CoreCluster>
      </CoreStack>
    </CoreSection>
  </CoreContainer>
</template>
