<script setup lang="ts">
/**
 * PdValidacaoDrawer — laudo do validador (independente do construtor) + aceite humano.
 * validar-tarefa é instrumento (reporta, não decide); o humano aceita entre os papéis.
 */
import {
  CoreDrawer, CoreStack, CoreCluster, CoreText, CoreBadge, CoreButton, CoreChecklist,
  type ChecklistItem,
} from '@andregutierrez/core-ui'
import type { Task } from '@/store/fio'

const props = defineProps<{ task: Task | null }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ aceitar: [code: string] }>()

const laudo: ChecklistItem[] = [
  { state: 'ok', label: 'Critério de pronto atendido (rastreável)' },
  { state: 'ok', label: 'Cobertura de testes ≥ 80% no escopo' },
  { state: 'ok', label: 'Conformidade com contrato e ADRs' },
]

function aceitar() {
  if (props.task) emit('aceitar', props.task.code)
  open.value = false
}
</script>

<template>
  <CoreDrawer v-model="open" mode="overlay" side="right" size="md" :title="task ? `Validação · ${task.code}` : 'Validação'">
    <CoreStack v-if="task" gap="md">
      <CoreCluster gap="xs" align="center">
        <CoreText variant="body" weight="semibold" as="span">{{ task.t }}</CoreText>
        <CoreBadge tone="neutral" size="xs">construtora {{ task.construtor }}</CoreBadge>
        <CoreBadge tone="ai" size="xs">validador {{ task.validador }}</CoreBadge>
      </CoreCluster>
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Critério de pronto</CoreText>
        <CoreText variant="caption" tone="muted">{{ task.pronto }}</CoreText>
      </CoreStack>
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Laudo · validar-tarefa (reporta, não decide)</CoreText>
        <CoreChecklist :items="laudo" />
      </CoreStack>
      <CoreText variant="mono" tone="subtle" as="span">construtor ≠ validador — o humano aceita entre os papéis</CoreText>
      <CoreCluster gap="sm" align="center">
        <CoreButton variant="primary" icon-left="Check" @click="aceitar">Aceitar (humano)</CoreButton>
        <CoreButton variant="ghost" @click="open = false">Fechar</CoreButton>
      </CoreCluster>
    </CoreStack>
  </CoreDrawer>
</template>
