<script setup lang="ts">
import CoreChip from './CoreChip.vue'
import CoreText from './CoreText.vue'

export type ChipRowTone = 'neutral' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info'

export interface ChipRowItem {
  key: string
  label: string
  /** Lucide icon name renderizado antes do label. */
  icon?: string
  /** Valor secundário (ex.: "v2.41.0 · há 3h"). */
  value?: string
  /** Prefixo curto em uppercase (ex.: "ON-CALL", "REPO"). */
  prefix?: string
  tone?: ChipRowTone
  /** Sufixo decorativo (ex.: "↗"). */
  suffix?: string
  /** Quando definido, dispara emit('click', item) e marca o chip como interativo. */
  clickable?: boolean
}

withDefaults(defineProps<{
  items: ChipRowItem[]
  /** Espaçamento entre chips. */
  gap?: 'xs' | 'sm' | 'md'
  ariaLabel?: string
}>(), {
  gap: 'xs',
})

const emit = defineEmits<{
  click: [item: ChipRowItem, event: MouseEvent]
}>()

function onClick(item: ChipRowItem, event: MouseEvent) {
  if (item.clickable) emit('click', item, event)
}

const gapClass: Record<string, string> = {
  xs: 'gap-1.5',
  sm: 'gap-2',
  md: 'gap-3',
}
</script>

<template>
  <ul
    role="list"
    :aria-label="ariaLabel"
    :class="['flex flex-wrap items-center', gapClass[gap]]"
  >
    <li v-for="it in items" :key="it.key" role="listitem">
      <CoreChip
        :tone="it.tone ?? 'neutral'"
        size="sm"
        :icon="it.icon"
        :interactive="it.clickable"
        @click="(e) => onClick(it, e)"
      >
        <span v-if="it.prefix" class="font-mono uppercase tracking-wider text-2xs text-ink-3 mr-1">{{ it.prefix }}</span>
        <CoreText variant="caption" weight="medium" as="span">{{ it.label }}</CoreText>
        <span v-if="it.value" class="text-ink-3 ml-1 font-mono text-2xs">{{ it.value }}</span>
        <span v-if="it.suffix" class="text-ink-3 ml-1">{{ it.suffix }}</span>
      </CoreChip>
    </li>
  </ul>
</template>
