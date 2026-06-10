<script setup lang="ts">
import CoreIcon from './CoreIcon.vue'

export type Step = { value: string; label: string; description?: string }

defineProps<{
  steps: Step[]
  current: string
}>()

const emit = defineEmits<{
  select: [v: string]
}>()

function indexOf(v: string, steps: Step[]) { return steps.findIndex(s => s.value === v) }
</script>

<template>
  <ol class="flex items-center gap-0">
    <li v-for="(s, i) in steps" :key="s.value" class="flex items-center">
      <button type="button" class="flex items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm px-1" @click="emit('select', s.value)">
        <span
          :class="[
            'inline-flex items-center justify-center w-6 h-6 rounded-full text-2xs font-mono font-semibold transition-colors',
            i < indexOf(current, steps) ? 'bg-success-500 text-white' :
            s.value === current ? 'bg-brand-500 text-white' :
            'bg-paper-2 text-ink-3 border border-line'
          ]"
        >
          <CoreIcon v-if="i < indexOf(current, steps)" name="Check" :size="11" />
          <span v-else>{{ i + 1 }}</span>
        </span>
        <span class="text-xs font-medium" :class="s.value === current ? 'text-ink' : 'text-ink-3'">{{ s.label }}</span>
      </button>
      <span v-if="i < steps.length - 1" class="w-8 h-px bg-line mx-2" />
    </li>
  </ol>
</template>
