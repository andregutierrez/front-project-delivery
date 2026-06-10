<script setup lang="ts">
import { computed } from 'vue'
import CoreText from './CoreText.vue'

export type PipelineStageTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'ai'

export interface PipelineStage {
  /** Identificador único do estágio (alimenta a URL `?stage=`). */
  key: string
  /** Label visível (ex.: "Capturada"). */
  label: string
  /** Numeração opcional exibida antes do label (ex.: "01", "02"). */
  index?: string
  /** Contagem no estágio. */
  count: number
  /** Subtítulo curto (ex.: "2 novas hoje", "1 parada há 4d"). */
  subLabel?: string
  /** Quando true, exibe dot de atenção no canto superior direito. */
  attention?: boolean
  /** Tone do dot de atenção. */
  attentionTone?: PipelineStageTone
  /** Stage arquivado (cinza esmaecido). */
  archived?: boolean
  /** Stage desabilitado (sem hover, cursor default). */
  disabled?: boolean
}

const props = withDefaults(defineProps<{
  /** Lista de estágios — render como grid de N colunas. */
  stages: PipelineStage[]
  /** Chave do estágio selecionado (destaque visual). */
  active?: string | null
  /** Quando true, renderiza setas (›) entre os estágios. */
  withArrows?: boolean
  /** Aria label do strip (ex.: "Pipeline de demandas"). */
  ariaLabel?: string
}>(), {
  active: null,
  withArrows: true,
})

const emit = defineEmits<{
  select: [key: string, stage: PipelineStage]
}>()

const cols = computed(() => `repeat(${props.stages.length}, minmax(0, 1fr))`)

function onSelect(stage: PipelineStage) {
  if (stage.disabled) return
  emit('select', stage.key, stage)
}

function stageClass(stage: PipelineStage): string[] {
  const classes = [
    'core-pipeline-stage',
    'relative',
    'flex',
    'flex-col',
    'gap-1.5',
    'rounded-lg',
    'border',
    'px-3',
    'py-2.5',
    'text-left',
    'transition-all',
    'duration-fast',
  ]
  const isActive = props.active === stage.key
  if (stage.disabled) {
    classes.push('cursor-default', 'opacity-50', 'border-line', 'bg-paper-2')
  } else if (isActive) {
    classes.push('cursor-pointer', 'border-brand-300', 'bg-brand-50', 'shadow-sm')
  } else if (stage.archived) {
    classes.push('cursor-pointer', 'border-line', 'bg-paper-2', 'opacity-60', 'hover:opacity-100')
  } else {
    classes.push('cursor-pointer', 'border-line', 'bg-paper-2', 'hover:border-line-2', 'hover:bg-paper')
  }
  return classes
}

function dotClass(tone: PipelineStageTone = 'warning'): string {
  switch (tone) {
    case 'danger': return 'bg-danger-500'
    case 'warning': return 'bg-warning-500'
    case 'success': return 'bg-success-500'
    case 'info': return 'bg-info-500'
    case 'ai': return 'bg-ai-500'
    case 'brand': return 'bg-brand-500'
    default: return 'bg-ink-3'
  }
}
</script>

<template>
  <div
    role="tablist"
    :aria-label="ariaLabel ?? 'Pipeline'"
    class="core-pipeline-strip grid items-stretch"
    :style="{ gridTemplateColumns: cols, gap: '6px' }"
  >
    <template v-for="(stage, idx) in stages" :key="stage.key">
      <button
        type="button"
        role="tab"
        :aria-selected="active === stage.key"
        :aria-disabled="stage.disabled || undefined"
        :class="stageClass(stage)"
        @click="onSelect(stage)"
      >
        <span
          v-if="stage.attention"
          :aria-hidden="true"
          :class="['absolute', 'top-2', 'right-2', 'h-1.5', 'w-1.5', 'rounded-full', dotClass(stage.attentionTone)]"
        />

        <div class="flex items-center gap-1.5">
          <span v-if="stage.index" class="font-mono text-2xs text-ink-3">{{ stage.index }}</span>
          <CoreText variant="caption" weight="medium" as="span" class="truncate">{{ stage.label }}</CoreText>
        </div>

        <div class="flex items-baseline gap-2">
          <span class="font-mono text-lg font-bold leading-none tracking-tight text-ink">{{ stage.count }}</span>
          <span v-if="stage.subLabel" class="truncate text-2xs text-ink-3">{{ stage.subLabel }}</span>
        </div>

        <span
          v-if="withArrows && idx < stages.length - 1"
          :aria-hidden="true"
          class="core-pipeline-arrow absolute -right-[10px] top-1/2 -translate-y-1/2 text-sm leading-none text-ink-3"
        >›</span>
      </button>
    </template>
  </div>
</template>

<style scoped>
.core-pipeline-strip {
  width: 100%;
}
.core-pipeline-stage:focus-visible {
  outline: 2px solid var(--core-500);
  outline-offset: 2px;
}
.core-pipeline-arrow {
  font-size: 14px;
  user-select: none;
}
</style>
