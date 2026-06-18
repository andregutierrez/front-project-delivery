<script setup lang="ts">
/** PdSubnav — rail vertical das sub-etapas do tema (sticky), com badge de pendência. */
import { CorePanel, CoreIcon, CoreText } from '@andregutierrez/core-ui'

export interface SubnavItem { key: string; label: string; icon: string; badge?: string }

defineProps<{ items: SubnavItem[]; active: string }>()
const emit = defineEmits<{ select: [key: string] }>()
</script>

<template>
  <CorePanel title="Sub-etapas" padding="sm" class="sticky top-3">
    <div class="flex flex-col gap-0.5">
      <button
        v-for="n in items" :key="n.key" type="button"
        :class="[
          'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-colors',
          active === n.key ? 'bg-brand-50 text-brand-700' : 'text-ink-2 hover:bg-paper-2',
        ]"
        @click="emit('select', n.key)"
      >
        <CoreIcon :name="n.icon" :size="15" :class="active === n.key ? 'text-brand-600' : 'text-ink-3'" />
        <CoreText variant="caption" as="span" class="flex-1">{{ n.label }}</CoreText>
        <span
          v-if="n.badge"
          class="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full font-mono text-2xs bg-paper-2 text-ink-2 border border-line"
        >{{ n.badge }}</span>
      </button>
    </div>
  </CorePanel>
</template>
