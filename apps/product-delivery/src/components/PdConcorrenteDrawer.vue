<script setup lang="ts">
/** PdConcorrenteDrawer — perfil de um concorrente; permite removê-lo da lista. */
import { computed } from 'vue'
import { CoreDrawer, CoreStack, CoreText, CoreButton, useToast } from '@andregutierrez/core-ui'
import { useTemaStore } from '@/store/tema'

const props = defineProps<{ index: number | null }>()
const open = defineModel<boolean>('open', { default: false })
const toast = useToast()
const tema = useTemaStore()

const c = computed(() => (props.index != null ? tema.conc[props.index] : undefined))

function remover() {
  if (props.index == null) return
  tema.removerConcorrente(props.index)
  toast.info('Removido — você valida quem é concorrente real.')
  open.value = false
}
</script>

<template>
  <CoreDrawer v-model="open" mode="overlay" side="right" size="md" :title="c?.n">
    <CoreStack v-if="c" gap="md">
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Posicionamento</CoreText>
        <CoreText variant="body" tone="muted">{{ c.pos }} · {{ c.preco }}</CoreText>
      </CoreStack>
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Força</CoreText>
        <CoreText variant="body" tone="muted">{{ c.forca }}</CoreText>
      </CoreStack>
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Fraqueza</CoreText>
        <CoreText variant="body" tone="muted">{{ c.fraq }}</CoreText>
      </CoreStack>
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Fonte</CoreText>
        <CoreText variant="body" tone="muted">perfil-competitivo · web pública + intel humano</CoreText>
      </CoreStack>
      <CoreButton variant="ghost" size="sm" @click="remover">✗ Não é concorrente real</CoreButton>
    </CoreStack>
  </CoreDrawer>
</template>
