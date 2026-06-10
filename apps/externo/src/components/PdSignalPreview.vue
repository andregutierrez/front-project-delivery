<script setup lang="ts">
import {
  CoreStack,
  CoreCluster,
  CoreText,
  CoreBadge,
  CoreDivider,
} from '@andregutierrez/core-ui'
import PdPanel from '@/components/PdPanel.vue'
import type { SinalColetado } from '@/types/domain'

defineProps<{
  sinal: SinalColetado
}>()
</script>

<template>
  <CorePanel icon="FileText" title="Sinal estruturado · preview" padding="md">
    <CoreStack gap="xs">
      <!-- Título -->
      <CoreStack gap="none">
        <CoreText variant="overline" tone="subtle">Título</CoreText>
        <CoreText v-if="sinal.title" variant="body" tone="muted">{{ sinal.title }}</CoreText>
        <CoreText v-else variant="body" tone="subtle">aguardando…</CoreText>
      </CoreStack>

      <CoreDivider spacing="sm" />

      <!-- Dor identificada -->
      <CoreStack gap="none">
        <CoreCluster gap="xs" align="center">
          <CoreText variant="overline" tone="subtle">Dor identificada</CoreText>
          <CoreBadge v-if="sinal.pain" tone="success" size="xs">preenchido</CoreBadge>
        </CoreCluster>
        <CoreText v-if="sinal.pain" variant="caption" tone="muted">{{ sinal.pain }}</CoreText>
        <CoreText v-else variant="body" tone="subtle">aguardando…</CoreText>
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
        <CoreText v-if="sinal.dimensionDescription" variant="caption" tone="muted">{{ sinal.dimensionDescription }}</CoreText>
        <CoreText v-else variant="body" tone="subtle">aguardando…</CoreText>
      </CoreStack>

      <CoreDivider spacing="sm" />

      <!-- Perguntas em aberto -->
      <CoreStack gap="none">
        <CoreCluster gap="xs" align="center">
          <CoreText variant="overline" tone="subtle">Perguntas em aberto</CoreText>
          <CoreBadge v-if="sinal.openQuestions.length" tone="warning" size="xs">{{ sinal.openQuestions.length }}</CoreBadge>
        </CoreCluster>
        <template v-if="sinal.openQuestions.length">
          <CoreText v-for="(q, i) in sinal.openQuestions" :key="i" variant="caption" tone="muted">· {{ q }}</CoreText>
        </template>
        <CoreText v-else variant="body" tone="subtle">nenhuma</CoreText>
      </CoreStack>

      <CoreDivider spacing="sm" />

      <!-- Sugestão de solução -->
      <CoreStack gap="none">
        <CoreCluster gap="xs" align="center">
          <CoreText variant="overline" tone="subtle">Sugestão de solução</CoreText>
          <CoreBadge v-if="sinal.suggestedSolution" tone="success" size="xs">preenchido</CoreBadge>
        </CoreCluster>
        <CoreText v-if="sinal.suggestedSolution" variant="caption" tone="muted">{{ sinal.suggestedSolution }}</CoreText>
        <CoreText v-else variant="body" tone="subtle">opcional</CoreText>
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

      <CoreText variant="caption" tone="subtle">Origem: espontâneo · Estado: candidato</CoreText>
    </CoreStack>
  </CorePanel>
</template>
