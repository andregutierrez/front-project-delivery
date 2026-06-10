<script setup lang="ts">
import { ref, computed, nextTick, watch } from 'vue'
import CoreButton from './CoreButton.vue'

const props = withDefaults(defineProps<{
  modelValue?: string
  placeholder?: string
  sending?: boolean
  disabled?: boolean
  disabledReason?: string
  submitLabel?: string
  maxRows?: number
}>(), {
  modelValue: '',
  placeholder: 'Pergunte qualquer coisa...',
  sending: false,
  disabled: false,
  submitLabel: 'Enviar',
  maxRows: 8,
})

const emit = defineEmits<{
  'update:modelValue': [v: string]
  submit: [text: string]
}>()

const inputRef = ref<HTMLTextAreaElement | null>(null)
const internal = ref(props.modelValue)

watch(() => props.modelValue, v => { internal.value = v })

const canSubmit = computed(() => {
  if (props.sending || props.disabled) return false
  return internal.value.trim().length > 0
})

function autoresize() {
  const el = inputRef.value
  if (!el) return
  el.style.height = 'auto'
  const lineHeight = 22
  const max = lineHeight * props.maxRows
  el.style.height = Math.min(el.scrollHeight, max) + 'px'
}

function onInput(e: Event) {
  const v = (e.target as HTMLTextAreaElement).value
  internal.value = v
  emit('update:modelValue', v)
  nextTick(autoresize)
}

function submit() {
  if (!canSubmit.value) return
  const text = internal.value.trim()
  emit('submit', text)
  internal.value = ''
  emit('update:modelValue', '')
  nextTick(autoresize)
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault()
    submit()
  }
}

function focus() { inputRef.value?.focus() }
defineExpose({ focus })
</script>

<template>
  <form
    class="flex-shrink-0 border-t border-line bg-surface px-3 py-2.5"
    @submit.prevent="submit"
  >
    <div
      :class="[
        'flex items-end gap-2 rounded-md border bg-paper px-2.5 py-1.5 transition-colors',
        disabled ? 'border-line opacity-60' : 'border-line focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/30',
      ]"
    >
      <textarea
        ref="inputRef"
        :value="internal"
        :placeholder="disabled ? (disabledReason ?? placeholder) : placeholder"
        :disabled="disabled"
        :aria-label="placeholder"
        rows="1"
        class="flex-1 resize-none bg-transparent text-sm text-ink placeholder:text-ink-3 outline-none leading-[22px] py-1 max-h-44"
        @input="onInput"
        @keydown="onKey"
      />
      <CoreButton
        variant="ai"
        size="sm"
        type="submit"
        :icon-only="canSubmit ? 'ArrowUp' : 'ArrowUp'"
        :disabled="!canSubmit"
        :loading="sending"
        :aria-label="submitLabel"
      />
    </div>
    <div v-if="disabled && disabledReason" class="mt-1.5 text-2xs text-ink-3 px-1">{{ disabledReason }}</div>
    <div v-else class="mt-1.5 text-2xs text-ink-3 px-1">Enter envia · Shift+Enter quebra linha</div>
  </form>
</template>
