<script setup lang="ts">
import {
  CoreCard,
  CoreStack,
  CoreCluster,
  CoreText,
  CoreBadge,
  CoreDivider,
  CoreIcon,
} from '@andregutierrez/core-ui'
import type { SinalColetado } from '@/types/domain'

defineProps<{
  sinal: SinalColetado
}>()
</script>

<template>
  <CoreCard padding="none">
    <CoreStack gap="none">
      <!-- cabeçalho -->
      <CoreCluster justify="between" align="center" gap="sm" :wrap="false" as="header" :style="{ background: 'var(--core-paper-2)', padding: '8px 12px', borderRadius: '7px 7px 0 0' }">
        <CoreCluster gap="xs" align="center">
          <CoreIcon name="FileText" :size="14" :color="`var(--core-ai-500, #5B5BD6)`" />
          <CoreText variant="caption" weight="medium" tone="muted">Sinal estruturado · preview</CoreText>
        </CoreCluster>
      </CoreCluster>

      <!-- campos sempre visíveis -->
      <CoreStack gap="xs" :style="{ padding: '12px' }">
        <!-- Título -->
        <CoreStack gap="none">
          <CoreText variant="overline" tone="subtle">Título</CoreText>
          <CoreText v-if="sinal.title" variant="body" tone="muted">{{ sinal.title }}</CoreText>
          <CoreText v-else variant="body" tone="muted">aguardando…</CoreText>
        </CoreStack>

        <CoreDivider spacing="sm" />

        <!-- Dor identificada -->
        <CoreStack gap="none">
          <CoreCluster gap="xs" align="center">
            <CoreText variant="overline" tone="subtle">Dor identificada</CoreText>
            <CoreBadge v-if="sinal.pain" tone="success" size="xs">preenchido</CoreBadge>
          </CoreCluster>
          <CoreText v-if="sinal.pain" variant="body" tone="muted" size="xs">{{ sinal.pain }}</CoreText>
          <CoreText v-else variant="body" tone="muted">aguardando…</CoreText>
        </CoreStack>

        <CoreDivider spacing="sm" />

        <!-- Dimensão -->
        <CoreStack gap="none">
          <CoreCluster gap="xs" align="center">
            <CoreText variant="overline" tone="subtle">Dimensão</CoreText>
            <CoreBadge v-if="sinal.dimensionDescription" tone="success" size="xs">preenchido</CoreBadge>
            <CoreBadge
              v-if="sinal.dimensionConfidence"
              :tone="sinal.dimensionConfidence === 'High' ? 'success' : sinal.dimensionConfidence === 'Medium' ? 'warning' : 'neutral'"
              size="xs"
            >{{ sinal.dimensionConfidence }}</CoreBadge>
          </CoreCluster>
          <CoreText v-if="sinal.dimensionDescription" variant="body" tone="muted">{{ sinal.dimensionDescription }}</CoreText>
          <CoreText v-else variant="body" tone="muted">aguardando…</CoreText>
        </CoreStack>

        <CoreDivider spacing="sm" />

        <!-- Perguntas em aberto -->
        <CoreStack gap="none">
          <CoreCluster gap="xs" align="center">
            <CoreText variant="overline" tone="subtle">Perguntas em aberto</CoreText>
            <CoreBadge v-if="sinal.openQuestions.length" tone="warning" size="xs">{{ sinal.openQuestions.length }}</CoreBadge>
          </CoreCluster>
          <template v-if="sinal.openQuestions.length">
            <CoreText v-for="(q, i) in sinal.openQuestions" :key="i" variant="body" tone="muted">· {{ q }}</CoreText>
          </template>
          <CoreText v-else variant="body" tone="muted">nenhuma</CoreText>
        </CoreStack>

        <CoreDivider spacing="sm" />

        <!-- Sugestão de solução -->
        <CoreStack gap="none">
          <CoreCluster gap="xs" align="center">
            <CoreText variant="overline" tone="subtle">Sugestão de solução</CoreText>
            <CoreBadge v-if="sinal.suggestedSolution" tone="success" size="xs">preenchido</CoreBadge>
          </CoreCluster>
          <CoreText v-if="sinal.suggestedSolution" variant="body" tone="muted">{{ sinal.suggestedSolution }}</CoreText>
          <CoreText v-else variant="body" tone="muted">opcional</CoreText>
        </CoreStack>

        <!-- Evidência -->
        <template v-if="sinal.evidencia">
          <CoreDivider spacing="sm" />
          <CoreStack gap="xs">
            <CoreCluster gap="xs" align="center">
              <CoreText variant="overline" tone="subtle">Evidência</CoreText>
              <CoreBadge tone="success" size="xs">anexada</CoreBadge>
            </CoreCluster>
            <CoreText variant="caption" tone="subtle">{{ sinal.evidencia.nome }}</CoreText>
          </CoreStack>
        </template>

        <CoreDivider spacing="sm" />

        <!-- rodapé de metadados -->
        <CoreText variant="caption" tone="subtle">
          Origem: espontâneo · Estado: candidato
        </CoreText>
      </CoreStack>
    </CoreStack>
  </CoreCard>
</template>
