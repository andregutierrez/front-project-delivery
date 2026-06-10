<script setup lang="ts">
import CoreIcon from './CoreIcon.vue'
import CoreText from './CoreText.vue'

export type TimelineTone = 'neutral' | 'brand' | 'ai' | 'success' | 'warning' | 'danger' | 'info'

export interface TimelineEvent {
  key: string
  /** Lucide icon name. */
  icon?: string
  tone?: TimelineTone
  title: string
  /** Linha secundária (microcopy). */
  sub?: string
  /** Texto à direita (ex.: "há 3h", "ontem 16:42"). */
  meta?: string
  /** Marca o evento como clicável (cursor + emit). */
  clickable?: boolean
}

withDefaults(defineProps<{
  events: TimelineEvent[]
  /** Limita visualmente a N (mantém o restante na slot #more se quiser). */
  limit?: number
  ariaLabel?: string
}>(), {})

const emit = defineEmits<{
  select: [event: TimelineEvent, dom: MouseEvent]
}>()

const toneIconClass: Record<TimelineTone, string> = {
  neutral: 'text-ink-3 bg-paper-2',
  brand: 'text-brand-700 bg-brand-50',
  ai: 'text-ai-700 bg-ai-50',
  success: 'text-success-700 bg-success-50',
  warning: 'text-warning-700 bg-warning-50',
  danger: 'text-danger-700 bg-danger-50',
  info: 'text-info-700 bg-info-50',
}
</script>

<template>
  <ol
    role="list"
    :aria-label="ariaLabel"
    class="relative flex flex-col"
  >
    <li
      v-for="(ev, idx) in (limit ? events.slice(0, limit) : events)"
      :key="ev.key"
      class="relative flex items-start gap-3 py-2.5"
      :class="[ev.clickable ? 'cursor-pointer hover:bg-paper-2 rounded-md -mx-2 px-2' : '']"
      @click="ev.clickable && emit('select', ev, $event)"
    >
      <span
        :class="[
          'inline-flex shrink-0 items-center justify-center w-7 h-7 rounded-full mt-0.5',
          toneIconClass[ev.tone ?? 'neutral'],
        ]"
      >
        <CoreIcon v-if="ev.icon" :name="ev.icon" :size="14" />
      </span>
      <span
        v-if="idx < (limit ? Math.min(limit, events.length) : events.length) - 1"
        class="absolute left-[14px] top-10 bottom-0 w-px bg-line"
        aria-hidden="true"
      />
      <span class="flex-1 min-w-0">
        <span class="flex items-baseline justify-between gap-2">
          <CoreText variant="body" weight="medium" as="span" truncate>{{ ev.title }}</CoreText>
          <CoreText v-if="ev.meta" variant="caption" tone="subtle" as="span" class="shrink-0 font-mono">{{ ev.meta }}</CoreText>
        </span>
        <CoreText v-if="ev.sub" variant="caption" tone="subtle" as="span" class="block mt-0.5">{{ ev.sub }}</CoreText>
        <slot name="extra" :event="ev" />
      </span>
    </li>
  </ol>
</template>
