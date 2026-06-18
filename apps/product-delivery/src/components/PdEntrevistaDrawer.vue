<script setup lang="ts">
/** PdEntrevistaDrawer — detalhe de entrevista com trecho e codificação em temas. */
import { computed } from 'vue'
import {
  CoreDrawer, CoreStack, CoreCluster, CoreText, CoreBadge, CoreButton, useToast,
} from '@andregutierrez/core-ui'
import { useTemaStore } from '@/store/tema'

const props = defineProps<{ code: string | null }>()
const open = defineModel<boolean>('open', { default: false })
const toast = useToast()
const tema = useTemaStore()

const e = computed(() => tema.entrevistas.find(x => x.code === props.code))

function codificar() {
  if (!e.value) return
  const code = e.value.code
  tema.codificarEntrevista(code)
  toast.success(`${code} codificada — saturação recalculada.`)
  open.value = false
}
</script>

<template>
  <CoreDrawer v-model="open" mode="overlay" side="right" size="md" :title="e?.code">
    <CoreStack v-if="e" gap="md">
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Participante</CoreText>
        <CoreText variant="body" tone="muted">{{ e.p }} · {{ e.data }}</CoreText>
      </CoreStack>
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Trecho da transcrição</CoreText>
        <CoreText variant="body" tone="muted" as="em">
          “…eu descubro que falhou quando o e-mail não chega. Aí já era — refaço na mão e mando por fora.”
        </CoreText>
      </CoreStack>
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Codificação em temas</CoreText>
        <CoreCluster v-if="e.temas.length" gap="xs">
          <CoreBadge v-for="t in e.temas" :key="t" tone="info" size="xs">{{ t }}</CoreBadge>
        </CoreCluster>
        <CoreText v-else variant="caption" tone="muted">não codificada</CoreText>
      </CoreStack>
      <CoreButton v-if="e.st !== 'codificada'" variant="primary" size="sm" @click="codificar">
        Codificar (codificar-entrevista)
      </CoreButton>
    </CoreStack>
  </CoreDrawer>
</template>
