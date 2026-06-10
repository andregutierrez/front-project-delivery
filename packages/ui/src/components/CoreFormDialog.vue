<script setup lang="ts">
import { computed, watch, onMounted, onBeforeUnmount } from 'vue'
import CoreButton from './CoreButton.vue'
import CoreText from './CoreText.vue'

const props = withDefaults(defineProps<{
  modelValue: boolean
  title: string
  saving?: boolean
  saveLabel?: string
  cancelLabel?: string
  /** Largura máxima do dialog. Default 'lg' (max-w-2xl). */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'
  /** Desabilita o botão Salvar mesmo fora do estado saving (ex.: form inválido). */
  saveDisabled?: boolean
  /** Esconde o botão Salvar (modo somente leitura). */
  hideSave?: boolean
}>(), {
  saveLabel: 'Salvar',
  cancelLabel: 'Cancelar',
  maxWidth: 'lg',
  saving: false,
  saveDisabled: false,
  hideSave: false,
})

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  submit: []
}>()

const widthClass = computed(() => {
  switch (props.maxWidth) {
    case 'sm': return 'max-w-sm'
    case 'md': return 'max-w-md'
    case 'lg': return 'max-w-2xl'
    case 'xl': return 'max-w-3xl'
    case '2xl': return 'max-w-4xl'
    case '3xl': return 'max-w-5xl'
    case '4xl': return 'max-w-6xl'
  }
})

function close() {
  if (props.saving) return
  emit('update:modelValue', false)
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.modelValue) close()
}

watch(() => props.modelValue, (open) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  if (typeof document !== 'undefined') document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>

<template>
  <div
    v-if="modelValue"
    class="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm"
    role="presentation"
    @click.self="close"
  >
    <div
      :class="['w-full rounded-lg bg-surface shadow-2xl flex flex-col max-h-[90vh]', widthClass]"
      role="dialog"
      aria-modal="true"
    >
      <header class="flex items-start justify-between gap-4 px-5 py-4 border-b border-line">
        <CoreText variant="body" weight="semibold" as="h2">{{ title }}</CoreText>
        <CoreButton variant="ghost" size="sm" icon-only="X" aria-label="Fechar" :disabled="saving" @click="close" />
      </header>

      <div class="flex-1 min-h-0 overflow-auto px-5 py-4">
        <slot />
      </div>

      <footer class="flex items-center justify-end gap-2 px-5 py-3 border-t border-line bg-paper-2 rounded-b-lg">
        <slot name="footer-left" />
        <CoreButton variant="ghost" size="md" :disabled="saving" @click="close">{{ cancelLabel }}</CoreButton>
        <CoreButton
          v-if="!hideSave"
          variant="primary"
          size="md"
          :loading="saving"
          :disabled="saving || saveDisabled"
          @click="emit('submit')"
        >{{ saveLabel }}</CoreButton>
      </footer>
    </div>
  </div>
</template>
