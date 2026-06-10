<script setup lang="ts">
import { computed } from 'vue'
import CoreText from './CoreText.vue'
import CoreIcon from './CoreIcon.vue'

export interface ToolCardStageFit {
  /** Identificador do estágio (ex.: '02', 'structuring'). */
  key: string
  /** Label visível (ex.: '02 estruturar'). */
  label: string
  /** Quando true, o estágio se destaca (match com o estágio atual da demanda). */
  match?: boolean
}

const props = withDefaults(defineProps<{
  /** Ícone Lucide (badge superior). */
  icon: string
  /** Tom de cor do ícone — usa --core-act-*-bg/fg quando informado. */
  tone?: 'interview' | 'form' | 'survey' | 'data' | 'call' | 'proto' | 'compete' | 'workshop' | 'neutral'
  /** Nome da ferramenta. */
  name: string
  /** Descrição curta. */
  description: string
  /** Estágios em que esta ferramenta faz sentido. */
  stageFit?: ToolCardStageFit[]
  /** Quando true, marca como sugestão contextual da IA (badge ✦). */
  suggested?: boolean
  /** Quando true, exibe estado disabled. */
  disabled?: boolean
}>(), {
  tone: 'neutral',
  suggested: false,
  disabled: false,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

function onClick(e: MouseEvent) {
  if (!props.disabled) emit('click', e)
}

const cardClasses = computed(() => {
  const base = ['core-tool-card']
  if (props.suggested) base.push('is-suggested')
  if (props.disabled) base.push('is-disabled')
  return base
})

const toneAttr = computed(() => props.tone)
</script>

<template>
  <button
    type="button"
    :class="cardClasses"
    :data-tone="toneAttr"
    :disabled="disabled"
    @click="onClick"
  >
    <span class="core-tool-icon">
      <CoreIcon :name="icon" :size="14" />
    </span>

    <span class="core-tool-body">
      <span class="core-tool-name-row">
        <CoreText variant="caption" weight="semibold" as="span">{{ name }}</CoreText>
        <span v-if="suggested" class="core-tool-suggested-badge" aria-label="Sugerido pelo co-piloto">✦</span>
      </span>
      <CoreText variant="caption" tone="subtle" class="core-tool-desc">{{ description }}</CoreText>

      <span v-if="stageFit?.length" class="core-tool-stage-fit">
        <span
          v-for="s in stageFit"
          :key="s.key"
          :class="['core-tool-stage', { 'is-match': s.match }]"
        >{{ s.label }}</span>
      </span>
    </span>
  </button>
</template>

<style scoped>
.core-tool-card {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  background: var(--core-paper-2, #F3EFE7);
  border: 1px solid var(--core-line, #E5E0D8);
  border-radius: 9px;
  text-align: left;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.15s ease, border-color 0.15s ease, background 0.15s ease;
  width: 100%;
}
.core-tool-card:hover:not(.is-disabled) {
  border-color: var(--core-500, #EA5520);
  background: var(--core-surface, #fff);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}
.core-tool-card:focus-visible {
  outline: 2px solid var(--core-500);
  outline-offset: 2px;
}
.core-tool-card.is-suggested {
  background: var(--core-ai-tint, #F5F4FE);
  border-color: var(--core-ai-200, #C7C0FF);
}
.core-tool-card.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.core-tool-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 7px;
  flex-shrink: 0;
  background: var(--core-act-form-bg);
  color: var(--core-act-form-fg);
}
.core-tool-card[data-tone="interview"] .core-tool-icon { background: var(--core-act-interview-bg); color: var(--core-act-interview-fg); }
.core-tool-card[data-tone="form"] .core-tool-icon { background: var(--core-act-form-bg); color: var(--core-act-form-fg); }
.core-tool-card[data-tone="survey"] .core-tool-icon { background: var(--core-act-survey-bg); color: var(--core-act-survey-fg); }
.core-tool-card[data-tone="data"] .core-tool-icon { background: var(--core-act-data-bg); color: var(--core-act-data-fg); }
.core-tool-card[data-tone="call"] .core-tool-icon { background: var(--core-act-call-bg); color: var(--core-act-call-fg); }
.core-tool-card[data-tone="proto"] .core-tool-icon { background: var(--core-act-proto-bg); color: var(--core-act-proto-fg); }
.core-tool-card[data-tone="compete"] .core-tool-icon { background: var(--core-act-compete-bg); color: var(--core-act-compete-fg); }
.core-tool-card[data-tone="workshop"] .core-tool-icon { background: var(--core-act-workshop-bg); color: var(--core-act-workshop-fg); }
.core-tool-card[data-tone="neutral"] .core-tool-icon { background: var(--core-line-3, #F6F2EB); color: var(--core-ink-2, #3A332D); }

.core-tool-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
  min-width: 0;
}
.core-tool-name-row {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.core-tool-suggested-badge {
  color: var(--core-ai-500, #5B5BD6);
  font-size: 13px;
  line-height: 1;
}
.core-tool-desc {
  line-height: 1.4;
}
.core-tool-stage-fit {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
}
.core-tool-stage {
  font-family: var(--core-font-mono, ui-monospace);
  font-size: 10px;
  letter-spacing: 0.02em;
  color: var(--core-ink-3, #6B635B);
  padding: 1px 5px;
  border-radius: 3px;
  background: var(--core-line-3, #F6F2EB);
}
.core-tool-stage.is-match {
  background: var(--core-50, #FFF1E8);
  color: var(--core-500, #EA5520);
  font-weight: 500;
}
</style>
