<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  CoreGrid, CorePanel, CoreStack, CoreCluster, CoreText, CoreBadge, CoreButton, CoreCallout,
  CoreListRow, CoreEvidenceChip, useToast,
} from '@andregutierrez/core-ui'
import PdColecaoIA from '@/components/PdColecaoIA.vue'
import PdFrenteCard from '@/components/PdFrenteCard.vue'
import PdEspinhaMaturidade from '@/components/PdEspinhaMaturidade.vue'
import PdMesaDecisao from '@/components/PdMesaDecisao.vue'
import { useTemaStore } from '@/store/tema'
import { useColecao } from '@/composables/useColecao'

const emit = defineEmits<{ nav: [etapa: string] }>()
const router = useRouter()
const toast = useToast()
const tema = useTemaStore()
const premissasCol = useColecao('premissas')
const stkCol = useColecao('stakeholders')

const mesaOpen = ref(false)

const ETAPA_DE: Record<string, string> = {
  imersao: 'imersao', qualitativa: 'qualitativa', quantitativa: 'quantitativa',
  competitivo: 'competitivo', sintese: 'sintese', hipoteses: 'hipoteses', validacao: 'hipoteses',
}
const espinhaSteps = computed(() => tema.espinha.map(s => ({ ...s, etapa: ETAPA_DE[s.key] })))

const frentes = computed(() => [
  { label: 'Imersão', pct: tema.imersaoOk ? 100 : 80, sub: 'dossiê · material-fonte · jornada', state: 'done' as const, etapa: 'imersao' },
  { label: 'Qualitativa', pct: tema.saturacao, sub: 'roteiro · entrevistas · saturação', state: 'doing' as const, etapa: 'qualitativa' },
  { label: 'Quantitativa', pct: tema.dimConf ? 100 : 90, sub: 'perguntas · datasets · relatório', state: 'done' as const, etapa: 'quantitativa' },
  { label: 'Competitivo', pct: tema.relComp.aceito ? 70 : 10, sub: tema.relComp.aceito ? 'matriz · whitespaces' : 'relatório do agente aguarda revisão', state: '' as const, etapa: 'competitivo' },
  { label: 'Síntese', pct: tema.sinteseOk ? 100 : 70, sub: 'triangulação · problema articulado', state: 'doing' as const, etapa: 'sintese' },
  { label: 'Hipóteses · Validação', pct: tema.rotaCurta === true ? 0 : 35, sub: tema.rotaCurta === true ? 'puladas (rota curta)' : 'leque · experimentos', state: '' as const, etapa: 'hipoteses' },
])

function bTone(b: string) {
  return b === 'Sente a dor' ? 'danger' : b === 'Decide' ? 'info' : 'neutral'
}
function tornarAlvo(i: number) {
  tema.tornarAlvo(i)
  toast.info(`${tema.premissas[i]!.code} → premissa-alvo no roteiro da Qualitativa.`)
}
function aceitarRota() {
  tema.aceitarRotaCurta()
  toast.ai('Rota curta aceita — o handoff declarará o risco.')
}
</script>

<template>
  <CoreGrid :columns="'minmax(0,1fr) 300px'" gap="md">
    <!-- coluna principal -->
    <CoreStack gap="md">
      <!-- problema em articulação -->
      <CorePanel accent="brand" icon="Target" title="Problema em articulação" code="problema-articulado · draft" padding="md">
        <CoreStack gap="xs">
          <CoreText variant="body">
            Gestores precisam exportar relatórios de até 50MB para auditorias, mas
            <CoreEvidenceChip
              label="73% das exportações >5MB falham silenciosamente" code="QNT-004"
              source="Telemetria · 90 dias · 2.300 eventos" confidence="confiança alta · dado direto"
            /> —
            <CoreEvidenceChip
              label="descoberta tardia, sem aviso" code="INT-012"
              source="João Silva · Gestor de Operações · 12 mai"
              quote="…descubro quando o e-mail não chega. Aí refaço na mão." confidence="confiança alta · conduzida"
            /> — com
            <CoreEvidenceChip
              label="risco de apontamento de auditoria" code="INT-013"
              source="Maria Fernanda · Auditora · 14 mai"
              quote="Se atrasar um dia, eu seguro. Mais vira apontamento." confidence="confiança média · 1 fonte"
            />.
          </CoreText>
          <CoreText variant="mono" tone="subtle">clique num chip para ver a trilha da evidência</CoreText>
        </CoreStack>
      </CorePanel>

      <!-- premissas frágeis -->
      <PdColecaoIA
        title="Premissas frágeis" icon="TriangleAlert" :count="tema.premissas.length"
        :suggestions="premissasCol.suggestions.value" :fields="premissasCol.fields"
        :messages="premissasCol.messages.value" :sending="premissasCol.sending.value"
        :info-description="premissasCol.info"
        @accept="premissasCol.aceitar" @dismiss="premissasCol.descartar" @accept-all="premissasCol.aceitarTodas"
        @add="premissasCol.adicionar" @ask="premissasCol.perguntar"
      >
        <CoreListRow v-for="(p, i) in tema.premissas" :key="p.code" flat :accent="p.testada ? 'none' : 'warning'">
          <CoreStack gap="none">
            <CoreCluster gap="xs" align="center">
              <CoreText variant="mono" tone="subtle" as="span">{{ p.code }}</CoreText>
              <CoreText variant="body" weight="medium" as="span">{{ p.t }}</CoreText>
              <CoreBadge :tone="p.conf === 'Baixa' ? 'warning' : 'info'" size="xs">conf. {{ p.conf }}</CoreBadge>
              <CoreBadge v-if="p.alvo" tone="ai" size="xs">no roteiro</CoreBadge>
            </CoreCluster>
            <CoreText variant="mono" tone="subtle" as="span">origem: {{ p.origem }}<template v-if="p.testada"> · ✓ testada</template></CoreText>
          </CoreStack>
          <template #end>
            <CoreBadge v-if="p.testada" tone="success" size="xs">testada</CoreBadge>
            <CoreBadge v-else-if="p.alvo" tone="neutral" size="xs">aguarda campo</CoreBadge>
            <CoreButton v-else variant="ai-subtle" size="sm" @click="tornarAlvo(i)">→ premissa-alvo</CoreButton>
          </template>
        </CoreListRow>
      </PdColecaoIA>

      <!-- stakeholders -->
      <PdColecaoIA
        title="Stakeholders" icon="Users" :count="tema.stk.length"
        :suggestions="stkCol.suggestions.value" :fields="stkCol.fields"
        :messages="stkCol.messages.value" :sending="stkCol.sending.value"
        :info-description="stkCol.info"
        @accept="stkCol.aceitar" @dismiss="stkCol.descartar" @accept-all="stkCol.aceitarTodas"
        @add="stkCol.adicionar" @ask="stkCol.perguntar"
      >
        <CoreListRow v-for="s in tema.stk" :key="s.t" flat>
          <CoreStack gap="none">
            <CoreCluster gap="xs" align="center">
              <CoreText variant="body" weight="medium" as="span">{{ s.t }}</CoreText>
              <CoreBadge :tone="bTone(s.b)" size="xs">{{ s.b }}</CoreBadge>
              <CoreBadge :tone="s.via === 'humano' ? 'neutral' : 'ai'" size="xs">{{ s.via === 'humano' ? 'humano' : 'IA ✓' }}</CoreBadge>
            </CoreCluster>
            <CoreText v-if="s.ev" variant="mono" tone="subtle" as="span">{{ s.ev }}</CoreText>
          </CoreStack>
          <template #end>
            <CoreBadge :tone="s.via === 'humano' ? 'success' : 'warning'" size="xs">{{ s.via === 'humano' ? 'evidência citada' : 'a confirmar' }}</CoreBadge>
            <CoreButton variant="ghost" size="sm" icon-only="X" aria-label="Remover" @click="tema.removerStakeholder(s.t)" />
          </template>
        </CoreListRow>
      </PdColecaoIA>

      <!-- gestão por frente -->
      <CorePanel icon="Layers" title="Sub-etapas — gestão por frente" code="mesmo dossiê · mesma convergência" padding="md">
        <CoreStack gap="md">
          <CoreGrid :columns="3" gap="sm">
            <PdFrenteCard
              v-for="f in frentes" :key="f.label"
              :label="f.label" :pct="f.pct" :sub="f.sub" :state="f.state"
              @open="emit('nav', f.etapa)"
            />
          </CoreGrid>
          <CoreCallout tone="warning" icon="CornerUpLeft">
            <strong>Loop esperado:</strong> a Síntese devolveu {{ tema.lacunas.map(l => l.code).join(' e ') }} à Qualitativa — viraram perguntas no roteiro v2.
          </CoreCallout>
        </CoreStack>
      </CorePanel>
    </CoreStack>

    <!-- rail direito -->
    <CoreStack gap="md">
      <PdEspinhaMaturidade :steps="espinhaSteps" @select="(e) => emit('nav', e)" />

      <!-- rota curta -->
      <CorePanel accent="ai" icon="Sparkles" title="Rota curta · HITL" padding="md">
        <CoreStack gap="sm">
          <CoreText variant="caption" tone="default">
            O agente propõe <strong>pular Hipóteses + Validação</strong>: problema tipo-defeito, articulação ✓.
          </CoreText>
          <CoreCluster v-if="tema.rotaCurta === null" gap="sm">
            <CoreButton variant="primary" size="sm" @click="aceitarRota">Aceitar</CoreButton>
            <CoreButton variant="secondary" size="sm" @click="tema.recusarRotaCurta">Recusar</CoreButton>
          </CoreCluster>
          <CoreBadge v-else-if="tema.rotaCurta" tone="ai" size="sm">aceita — handoff declara risco assumido</CoreBadge>
          <CoreBadge v-else tone="neutral" size="sm">recusada — rota completa</CoreBadge>
        </CoreStack>
      </CorePanel>

      <!-- gate · decisão -->
      <CorePanel accent="brand" icon="Flag" title="Gate · decisão" padding="md">
        <CoreStack gap="sm">
          <template v-if="tema.decisao">
            <CoreBadge :tone="tema.decisao.tipo === 'não avançar' ? 'neutral' : 'success'" size="sm">decidido: {{ tema.decisao.tipo }}</CoreBadge>
            <CoreButton v-if="tema.decisao.tipo !== 'não avançar'" variant="primary" size="sm" block @click="router.push('/iniciativas')">Abrir INIT-001 →</CoreButton>
            <CoreButton variant="ghost" size="sm" @click="tema.desfazerDecisao">desfazer (protótipo)</CoreButton>
          </template>
          <template v-else>
            <CoreText variant="caption" tone="muted">Síntese a 70% · saturação subindo. O agente preparou o registro.</CoreText>
            <CoreButton variant="primary" size="lg" icon-left="Flag" block @click="mesaOpen = true">Registrar decisão</CoreButton>
            <CoreText variant="mono" tone="subtle" as="span">indelegável · racional + alternativas obrigatórios</CoreText>
          </template>
        </CoreStack>
      </CorePanel>

      <!-- atividade da IA -->
      <CorePanel icon="Bot" title="Atividade da IA" padding="md">
        <CoreStack gap="xs">
          <CoreText variant="caption" tone="muted"><strong>pesquisador</strong> · 2 propostas de INT-016</CoreText>
          <CoreText variant="caption" tone="muted"><strong>quantitativo</strong> · 1 lacuna de QNT-004</CoreText>
          <CoreText variant="mono" tone="subtle" as="span">nada entra sem sua curadoria</CoreText>
        </CoreStack>
      </CorePanel>
    </CoreStack>
  </CoreGrid>

  <PdMesaDecisao v-model:open="mesaOpen" />
</template>
