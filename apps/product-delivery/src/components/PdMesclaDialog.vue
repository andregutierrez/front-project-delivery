<script setup lang="ts">
/**
 * PdMesclaDialog — fluxo de mescla do Gate A.
 * Com dedup: vai direto à comparação lado a lado (gauge de similaridade).
 * Sem dedup: abre o seletor de destino e marca "mescla manual".
 * Mostra o resumo "O que acontece" e confirma.
 */
import { computed, ref, watch } from 'vue'
import {
  CoreDrawer, CoreStack, CoreCluster, CoreText, CoreButton, CoreProgress, CoreBadge, CoreListRow,
} from '@andregutierrez/core-ui'
import { useSinaisStore } from '@/store/sinais'
import type { SinalEstado } from '@/types'

const props = defineProps<{ code: string | null }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ confirm: [code: string, alvoCode: string, motivo: string] }>()

const sinais = useSinaisStore()

const TONE: Record<SinalEstado, 'neutral' | 'info' | 'success' | 'danger'> = {
  candidato: 'neutral', triado: 'info', promovido: 'success',
  parqueado: 'neutral', descartado: 'danger', mesclado: 'neutral',
}

const x = computed(() => (props.code ? sinais.sig(props.code) : undefined))
const alvoCode = ref<string | null>(null)

// Ao (re)abrir, pré-seleciona o destino do dedup; senão, abre o seletor.
watch([open, () => props.code], ([o]) => {
  if (o && x.value) alvoCode.value = x.value.dedup ?? null
  else if (!o) alvoCode.value = null
}, { immediate: true })

const alvo = computed(() => (alvoCode.value ? sinais.sig(alvoCode.value) : undefined))
const sim = computed(() => (alvoCode.value && alvoCode.value === x.value?.dedup ? (x.value?.sim ?? 70) : null))
const total = computed(() => (alvo.value?.occ ?? 0) + (x.value?.occ ?? 0))
const motivo = computed(() =>
  alvo.value ? 'mesclado em ' + alvo.value.code + (sim.value ? ' · ' + sim.value + '% similaridade' : ' · mescla manual') : '',
)

const candidatos = computed(() =>
  sinais.sinais.filter(s => s.code !== props.code && !['descartado', 'mesclado'].includes(s.estado)),
)

const titulo = computed(() => {
  if (!x.value) return 'Mesclar'
  return alvo.value ? `Mesclar · ${x.value.code} → ${alvo.value.code}` : `Mesclar ${x.value.code} · escolher destino`
})

function confirmar() {
  if (x.value && alvo.value) emit('confirm', x.value.code, alvo.value.code, motivo.value)
  open.value = false
}
</script>

<template>
  <CoreDrawer v-model="open" mode="overlay" side="right" size="md" :title="titulo">
    <CoreStack v-if="x" gap="md">
      <!-- Seletor de destino (sem dedup) -->
      <template v-if="!alvo">
        <CoreText variant="caption" tone="subtle">
          Para onde vai a evidência? Escolha o sinal que permanece. O dedup sugere quando detecta similaridade; aqui você também pode mesclar manualmente.
        </CoreText>
        <CoreListRow
          v-for="a in candidatos" :key="a.code" flat clickable
          @click="alvoCode = a.code"
        >
          <template #start><CoreText variant="mono" tone="subtle" as="span">{{ a.code }}</CoreText></template>
          <CoreStack gap="none">
            <CoreText variant="body" weight="medium" as="span">{{ a.t }}</CoreText>
            <CoreText variant="mono" tone="subtle" as="span">{{ a.occ }} ocorrência(s) · {{ a.origem }}</CoreText>
          </CoreStack>
          <template #end><CoreBadge :tone="TONE[a.estado]" size="xs">{{ a.estado }}</CoreBadge></template>
        </CoreListRow>
      </template>

      <!-- Comparação lado a lado -->
      <template v-else>
        <CoreStack v-if="sim" gap="xs">
          <CoreText variant="overline" tone="subtle">Similaridade (dedup-de-sinais)</CoreText>
          <CoreProgress :value="sim" tone="brand" />
          <CoreText variant="mono" tone="subtle" as="span">{{ sim }}% — sugestão do curador; a mescla só se confirma no Gate A</CoreText>
        </CoreStack>
        <CoreStack v-else gap="xs">
          <CoreText variant="overline" tone="subtle">Mescla manual</CoreText>
          <CoreText variant="caption" tone="muted">Sem sugestão do dedup — você está afirmando que é a mesma dor-raiz.</CoreText>
        </CoreStack>

        <CoreStack gap="xs">
          <CoreText variant="overline" tone="subtle">{{ x.code }} (será mesclado)</CoreText>
          <CoreText variant="body" weight="semibold" as="span">{{ x.t }}</CoreText>
          <CoreText variant="caption" tone="muted">{{ x.dor }}</CoreText>
          <CoreText variant="mono" tone="subtle" as="span">{{ x.occ }} ocorrência(s) · {{ x.origem }}</CoreText>
        </CoreStack>

        <CoreStack gap="xs">
          <CoreText variant="overline" tone="subtle">{{ alvo.code }} (destino · {{ alvo.estado }})</CoreText>
          <CoreText variant="body" weight="semibold" as="span">{{ alvo.t }}</CoreText>
          <CoreText variant="caption" tone="muted">{{ alvo.dor }}</CoreText>
          <CoreText variant="mono" tone="subtle" as="span">{{ alvo.occ }} ocorrência(s) · {{ alvo.origem }}</CoreText>
        </CoreStack>

        <CoreStack gap="xs">
          <CoreText variant="overline" tone="subtle">O que acontece</CoreText>
          <CoreText variant="caption" tone="muted" as="span">• {{ x.code }} vira mesclado (preserva histórico e pedido literal)</CoreText>
          <CoreText variant="caption" tone="muted" as="span">• evidências somam no destino: {{ alvo.occ }} + {{ x.occ }} = {{ total }} ocorrências</CoreText>
          <CoreText variant="caption" tone="muted" as="span">• decisão registrada com motivo (Gate A)</CoreText>
        </CoreStack>

        <CoreCluster gap="sm" align="center">
          <CoreButton variant="ai" size="md" icon-left="ArrowLeftRight" @click="confirmar">Confirmar mescla</CoreButton>
          <CoreButton variant="ghost" size="md" @click="open = false">Manter separados</CoreButton>
        </CoreCluster>
      </template>
    </CoreStack>
  </CoreDrawer>
</template>
