<script setup lang="ts">
/**
 * PdMesaDecisao — Mesa de Decisão (ato indelegável, em drawer).
 * Instrumentos medem (completude sobe em tempo real conforme o preenchimento);
 * a decisão é humana: radical avançar/parcial/não avançar + racional e
 * alternativas obrigatórios. O botão só habilita a 100%. "Não avançar" tem o
 * mesmo peso — é entregável de 1ª classe.
 */
import { computed, ref, watch } from 'vue'
import {
  CoreDrawer, CoreStack, CoreText, CoreSegmented, CoreTextarea, CoreButton, CoreProgress,
  CoreBadge, useToast,
} from '@andregutierrez/core-ui'
import { useTemaStore } from '@/store/tema'
import type { Decisao } from '@/types'

const open = defineModel<boolean>('open', { default: false })
const toast = useToast()
const tema = useTemaStore()

const rc = computed(() => tema.rotaCurta === true)

const tipo = ref<Decisao['tipo'] | ''>('')
const racional = ref('')
const alternativas = ref('')
const premissasSol = ref('')

watch(open, o => {
  if (o) { tipo.value = ''; racional.value = ''; alternativas.value = ''; premissasSol.value = '' }
})

const tipoOpcoes = [
  { value: 'avançar', label: 'avançar' },
  { value: 'parcial', label: 'parcial' },
  { value: 'não avançar', label: 'não avançar' },
]

const checks = computed(() => [
  !!tipo.value,
  racional.value.trim().length > 19,
  alternativas.value.trim().length > 9,
  !rc.value || premissasSol.value.trim().length > 9,
])
const completude = computed(() => Math.round((checks.value.filter(Boolean).length / checks.value.length) * 100))
const pronto = computed(() => completude.value === 100)

function decidir() {
  if (!pronto.value || !tipo.value) return
  tema.decidir(tipo.value)
  if (tipo.value === 'não avançar') toast.info('registro-nao-avancado → voltou ao backlog como SIG-046.')
  else toast.success('handoff-para-requisitos empacotado → INIT-001 instanciada.')
  open.value = false
}
</script>

<template>
  <CoreDrawer v-model="open" mode="overlay" side="right" size="md" title="Mesa de Decisão · DOS-007">
    <CoreStack gap="md">
      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Instrumentos — medem, não decidem</CoreText>
        <CoreText variant="mono" tone="subtle" as="span" class="!text-2xs">
          aferir-articulacao ✓ 92% · detectar-saturacao 60% · completude ↑
        </CoreText>
        <CoreProgress :value="completude" :tone="pronto ? 'success' : 'brand'" />
      </CoreStack>

      <CoreStack v-if="rc" gap="xs">
        <CoreText variant="overline" tone="subtle">Rota curta ativa</CoreText>
        <CoreText variant="caption" tone="muted">Você prioriza o <strong>problema/iniciativa</strong>, não hipóteses.</CoreText>
      </CoreStack>
      <CoreStack v-else gap="xs">
        <CoreText variant="overline" tone="subtle">Scorecard (impacto × esforço × confiança)</CoreText>
        <CoreText variant="mono" tone="subtle" as="span" class="!text-xs">
          H1 fila assíncrona 86 · H2 particionamento 54 · H3 limite+aviso 47
        </CoreText>
      </CoreStack>

      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Decisão</CoreText>
        <CoreSegmented v-model="tipo" :options="tipoOpcoes" tone="brand" />
      </CoreStack>

      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Racional (obrigatório)</CoreText>
        <CoreTextarea v-model="racional" :rows="2" />
      </CoreStack>

      <CoreStack gap="xs">
        <CoreText variant="overline" tone="subtle">Alternativas não escolhidas (obrigatório)</CoreText>
        <CoreTextarea v-model="alternativas" :rows="2" />
      </CoreStack>

      <CoreStack v-if="rc" gap="xs">
        <CoreText variant="overline" tone="subtle">Premissas de solução assumidas (rota curta)</CoreText>
        <CoreTextarea v-model="premissasSol" :rows="2" />
      </CoreStack>

      <CoreStack gap="xs">
        <CoreButton variant="primary" size="lg" block :disabled="!pronto" @click="decidir">
          Registrar decisão
        </CoreButton>
        <CoreBadge tone="neutral" size="xs">“não avançar” tem o mesmo peso — é entregável de 1ª classe</CoreBadge>
      </CoreStack>
    </CoreStack>
  </CoreDrawer>
</template>
