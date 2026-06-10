<script setup lang="ts">
/** PdResultadoDrawer — registra o resultado de um experimento e move a confiança. */
import { computed } from 'vue'
import {
  CoreDrawer, CoreStack, CoreText, CoreTextarea, CoreCluster, CoreButton, useToast,
} from '@andregutierrez/core-ui'
import { useTemaStore } from '@/store/tema'

const props = defineProps<{ index: number | null }>()
const open = defineModel<boolean>('open', { default: false })
const toast = useToast()
const tema = useTemaStore()

const h = computed(() => (props.index != null ? tema.hips[props.index] : undefined))
const resultado = defineModel<string>('resultado', { default: '' })

function mover(d: number) {
  if (props.index == null) return
  tema.moverConfianca(props.index, d)
  toast.info(d < -50 ? 'Refutada — loop para Hipóteses/Síntese.' : 'Confiança atualizada.')
  resultado.value = ''
  open.value = false
}
</script>

<template>
  <CoreDrawer v-model="open" mode="overlay" side="right" size="md" :title="h ? `Resultado · ${h.h}` : 'Resultado'">
    <CoreStack v-if="h" gap="md">
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Resultado do experimento</CoreText>
        <CoreTextarea v-model="resultado" :rows="3" placeholder="O que o campo mostrou…" />
      </CoreStack>
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Efeito na confiança (atualizar-confianca-hipotese)</CoreText>
        <CoreCluster gap="sm" align="center">
          <CoreButton variant="primary" size="sm" @click="mover(12)">▲ Fortaleceu</CoreButton>
          <CoreButton variant="secondary" size="sm" @click="mover(-12)">▼ Enfraqueceu</CoreButton>
          <CoreButton variant="ghost" size="sm" @click="mover(-99)">✗ Refutou (loop)</CoreButton>
        </CoreCluster>
      </CoreStack>
    </CoreStack>
  </CoreDrawer>
</template>
