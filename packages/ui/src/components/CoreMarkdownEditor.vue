<script setup lang="ts">
/**
 * CoreMarkdownEditor — wrapper sobre md-editor-v3 com tokens CORE.
 *
 * Toolbar reduzida (sem image/fullscreen/github/save) porque anexos têm fluxo
 * próprio no domínio do consumidor. Emite `save` quando o usuário usa
 * Ctrl/⌘+S — o consumidor decide o que fazer (auto-save normalmente
 * já está ouvindo `update:modelValue` com debounce).
 *
 * Reusável fora de Discovery (Knowledge, ADRs, comentários ricos).
 *
 * v0.15.0 (Fatia 3): expõe `insert(text)` via defineExpose para permitir
 * inserção programática de tokens no cursor (refs E/D/A), e emite
 * `focus`/`blur` para o parent poder interceptar atalhos enquanto focado.
 */
import { computed, ref } from 'vue'
import { MdEditor } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'

type Theme = 'light' | 'dark'

const props = withDefaults(defineProps<{
  /** v-model do markdown. */
  modelValue: string
  /** Placeholder visível com editor vazio. */
  placeholder?: string
  /** Bloqueia edição (mantém renderização). */
  readonly?: boolean
  /** Altura mínima em px (default 300). */
  minHeight?: number
  /** Idioma da toolbar/dicionários (default 'pt-BR' → 'en-US' fallback). */
  language?: string
  /** Tema light/dark do editor. */
  theme?: Theme
  /** Toolbar items adicionais a excluir além do default. */
  excludeExtra?: string[]
  /** Quando true, esconde o toggle de preview do md-editor (consumidor controla preview por fora). */
  previewOnly?: boolean
}>(), {
  placeholder: 'Escreva em markdown…',
  readonly: false,
  minHeight: 300,
  language: 'en-US',
  theme: 'light',
  previewOnly: false,
})

const emit = defineEmits<{
  'update:modelValue': [v: string]
  /** Disparado em Ctrl/⌘+S. Conteúdo atual do editor. */
  save: [v: string]
  /** Editor recebeu foco. */
  focus: []
  /** Editor perdeu foco. */
  blur: []
}>()

// Excluímos por padrão controles que ou não fazem sentido no CORE (github),
// ou competem com fluxos externos (image — anexos têm UI dedicada;
// fullscreen — canvas já dá área).
// `ToolbarNames` é tipo interno (não-exportado) do md-editor-v3 — cast pra
// `any[]` no bind do template resolve sem trazer o tipo privado para a API.
const DEFAULT_EXCLUDE: string[] = ['github', 'save', 'image', 'pageFullscreen', 'fullscreen']

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const exclude = computed<any[]>(() => [
  ...DEFAULT_EXCLUDE,
  ...(props.excludeExtra ?? []),
  ...(props.previewOnly ? ['preview', 'previewOnly', 'htmlPreview'] : []),
])

const editorStyle = computed(() => ({
  minHeight: `${props.minHeight}px`,
}))

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const editorRef = ref<any>(null)

function onUpdate(v: string) {
  emit('update:modelValue', v)
}

function onSave(v: string) {
  emit('save', v)
}

function onFocus() { emit('focus') }
function onBlur() { emit('blur') }

/**
 * Insere `text` no cursor do editor (cobre selection: substitui se houver).
 * `editorRef.value.insert(generate)` é a API imperativa do md-editor-v3.
 * `generate(selectedText)` deve retornar `{ targetValue, select?, deSelect? }`.
 */
function insert(text: string): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inst = editorRef.value as any
  if (inst && typeof inst.insert === 'function') {
    inst.insert(() => ({ targetValue: text, select: false, deSelect: true }))
  } else {
    // Fallback: append e dispara update — sem cursor awareness.
    emit('update:modelValue', (props.modelValue ?? '') + text)
  }
}

defineExpose({ insert })
</script>

<template>
  <div class="core-md-editor" :data-readonly="readonly">
    <MdEditor
      ref="editorRef"
      :model-value="modelValue"
      :theme="theme"
      :language="language"
      :placeholder="placeholder"
      :read-only="readonly"
      :toolbars-exclude="exclude"
      preview-theme="default"
      code-theme="atom"
      :style="editorStyle"
      @update:model-value="onUpdate"
      @on-save="onSave"
      @on-focus="onFocus"
      @on-blur="onBlur"
    />
  </div>
</template>

<style scoped>
.core-md-editor {
  border: 1px solid var(--core-line, #E5E0D8);
  border-radius: 9px;
  overflow: hidden;
  background: var(--core-surface, #fff);
  transition: border-color 0.15s ease;
}
.core-md-editor:focus-within {
  border-color: var(--core-500, #E85D2F);
  box-shadow: 0 0 0 3px var(--core-act-form-bg, #FEF5EF);
}
.core-md-editor[data-readonly="true"] {
  background: var(--core-paper-2, #F3EFE7);
}

/* Override do md-editor-v3 para alinhar com tokens CORE. */
.core-md-editor :deep(.md-editor) {
  border: none;
  background: transparent;
  font-family: var(--core-font-sans, ui-sans-serif, system-ui);
}
.core-md-editor :deep(.md-editor-toolbar-wrapper) {
  background: var(--core-paper-2, #F3EFE7);
  border-bottom: 1px solid var(--core-line, #E5E0D8);
}
.core-md-editor :deep(.md-editor-toolbar-item) {
  color: var(--core-ink-2, #3A332D);
}
.core-md-editor :deep(.md-editor-toolbar-item:hover) {
  background: var(--core-row-hover, #FAF6F0);
  color: var(--core-500, #E85D2F);
}
.core-md-editor :deep(.md-editor-input-wrapper textarea),
.core-md-editor :deep(.md-editor-input) {
  font-family: var(--core-font-mono, ui-monospace, monospace);
  color: var(--core-ink, #1A1714);
  line-height: 1.6;
}
.core-md-editor :deep(.md-editor-preview-wrapper) {
  background: var(--core-surface, #fff);
}
.core-md-editor :deep(.md-editor-footer) {
  background: var(--core-paper-2, #F3EFE7);
  border-top: 1px solid var(--core-line, #E5E0D8);
  font-family: var(--core-font-mono, ui-monospace, monospace);
  color: var(--core-ink-3, #6B635B);
}
</style>
