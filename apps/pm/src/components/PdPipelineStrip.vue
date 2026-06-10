<script setup lang="ts">
export interface PipelineStage {
  key: string
  index?: string
  label: string
  count: number
  attention?: boolean
  attentionTone?: string
  archived?: boolean
}

defineProps<{
  stages: PipelineStage[]
  active?: string | null
  ariaLabel?: string
}>()

defineEmits<{ select: [key: string] }>()
</script>

<template>
  <div class="flex items-stretch gap-1 overflow-x-auto" :aria-label="ariaLabel">
    <button
      v-for="stage in stages"
      :key="stage.key"
      type="button"
      class="flex items-center gap-2 px-3 py-2 rounded text-sm border transition-colors whitespace-nowrap"
      :class="[
        active === stage.key
          ? 'bg-blue-50 border-blue-300 text-blue-700'
          : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50',
        stage.archived ? 'opacity-60' : '',
      ]"
      @click="$emit('select', stage.key)"
    >
      <span v-if="stage.index" class="font-mono text-xs opacity-40">{{ stage.index }}</span>
      <span>{{ stage.label }}</span>
      <span
        class="ml-1 rounded-full px-1.5 py-0.5 text-xs font-semibold"
        :class="stage.attention ? 'bg-green-100 text-green-700' : 'bg-zinc-100 text-zinc-600'"
      >{{ stage.count }}</span>
    </button>
  </div>
</template>
