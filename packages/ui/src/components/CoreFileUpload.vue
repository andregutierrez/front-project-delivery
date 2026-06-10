<script setup lang="ts">
import { ref, computed } from 'vue'
import CoreButton from './CoreButton.vue'

/**
 * Seletor de arquivo do design system.
 *
 * Compõe um CoreButton com um <input type="file"> real (oculto) — a única
 * primitiva nativa de upload. Emite `select` com os arquivos escolhidos.
 * O input fica no DOM (oculto via `hidden`), permitindo automação de testes
 * (set programático de arquivos) sem abrir o diálogo nativo.
 */
const props = withDefaults(defineProps<{
  /** Filtro de tipos (atributo accept), ex.: ".pdf,image/*". */
  accept?: string
  /** Permite múltiplos arquivos. */
  multiple?: boolean
  disabled?: boolean
  /** Texto do botão quando nenhum arquivo está selecionado. */
  label?: string
  /** Texto do botão quando já há arquivo selecionado. */
  changeLabel?: string
  icon?: string
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** Mostra o(s) nome(s) do(s) arquivo(s) ao lado do botão. */
  showFileName?: boolean
}>(), {
  multiple: false,
  disabled: false,
  label: 'Selecionar arquivo',
  changeLabel: 'Trocar arquivo',
  icon: 'Paperclip',
  variant: 'secondary',
  size: 'sm',
  showFileName: true,
})

const emit = defineEmits<{
  select: [files: File[]]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const selected = ref<File[]>([])

const hasFiles = computed(() => selected.value.length > 0)
const fileNames = computed(() => selected.value.map(f => f.name).join(', '))

function open() {
  if (props.disabled) return
  inputRef.value?.click()
}

function onChange(event: Event) {
  const input = event.target as HTMLInputElement
  const files = input.files ? Array.from(input.files) : []
  selected.value = files
  if (files.length > 0) emit('select', files)
}

function reset() {
  selected.value = []
  if (inputRef.value) inputRef.value.value = ''
}

defineExpose({ open, reset })
</script>

<template>
  <div class="flex flex-col gap-1">
    <input
      ref="inputRef"
      type="file"
      class="hidden"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      @change="onChange"
    />
    <div class="flex items-center gap-2">
      <CoreButton :variant="variant" :size="size" :icon-left="icon" :disabled="disabled" @click="open">
        {{ hasFiles ? changeLabel : label }}
      </CoreButton>
      <span v-if="showFileName && hasFiles" class="text-sm text-ink truncate">{{ fileNames }}</span>
      <span v-else-if="showFileName" class="text-xs text-ink-4"><slot name="empty">Nenhum arquivo selecionado</slot></span>
    </div>
    <slot name="hint" />
  </div>
</template>
