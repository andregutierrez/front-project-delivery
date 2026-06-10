<script setup lang="ts">
import CoreIcon from './CoreIcon.vue'

export type ChecklistState = 'ok' | 'pending' | 'fail'
export interface ChecklistItem { state: ChecklistState; label: string; hint?: string }

defineProps<{ items: ChecklistItem[] }>()

const ICON: Record<ChecklistState, string> = { ok: 'Check', pending: 'Clock', fail: 'X' }
const CLS: Record<ChecklistState, string> = {
  ok: 'bg-success-50 text-success-700',
  pending: 'bg-paper-2 text-ink-4 border border-line',
  fail: 'bg-danger-50 text-danger-700',
}
</script>

<template>
  <ul class="m-0 p-0 list-none flex flex-col gap-2">
    <li v-for="(it, i) in items" :key="i" class="flex items-start gap-2.5 text-sm leading-snug">
      <span :class="['inline-flex items-center justify-center w-[18px] h-[18px] rounded-full shrink-0 mt-px', CLS[it.state]]">
        <CoreIcon :name="ICON[it.state]" :size="11" />
      </span>
      <span class="min-w-0">
        <span class="text-ink">{{ it.label }}</span>
        <span v-if="it.hint" class="block text-2xs text-ink-3 font-mono">{{ it.hint }}</span>
      </span>
    </li>
  </ul>
</template>
