<script setup lang="ts">
/**
 * PdGateCard — bloco de gate (checklist viva + botão travado).
 * O botão só habilita quando `ready`; a checklist é o medidor objetivo do gate.
 */
import {
  CorePanel, CoreStack, CoreChecklist, CoreButton, CoreText, type ChecklistItem,
} from '@andregutierrez/core-ui'

withDefaults(defineProps<{
  title: string
  items: ChecklistItem[]
  buttonLabel: string
  ready: boolean
  code?: string
  icon?: string
  buttonIcon?: string
}>(), { icon: 'Flag' })

const emit = defineEmits<{ act: [] }>()
</script>

<template>
  <CorePanel accent="brand" :icon="icon" :title="title" padding="md">
    <CoreStack gap="sm">
      <CoreChecklist :items="items" />
      <CoreButton
        variant="primary" size="lg" block
        :icon-left="ready ? buttonIcon : 'Lock'"
        :disabled="!ready"
        @click="emit('act')"
      >{{ buttonLabel }}</CoreButton>
      <CoreText v-if="code" variant="mono" tone="subtle" as="span">{{ code }}</CoreText>
    </CoreStack>
  </CorePanel>
</template>
