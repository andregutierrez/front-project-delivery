<script setup lang="ts">
import {
  CorePanel, CoreListRow, CoreStack, CoreText, CoreBadge, CoreCallout,
} from '@andregutierrez/core-ui'
import PdPage from '@/components/PdPage.vue'
import PdPageHeader from '@/components/PdPageHeader.vue'
import PdChevron from '@/components/PdChevron.vue'
import { useIniciativasStore } from '@/store/iniciativas'

const iniciativas = useIniciativasStore()

type Fase = { id: string; nome: string; st: 'done' | 'doing' | 'todo'; nota: string }
const fases: Fase[] = [
  { id: 'F01', nome: 'Descoberta', st: 'done', nota: 'DOS-007 · decidido' },
  { id: 'F02', nome: 'Requisitos', st: 'doing', nota: 'SPEC-001 · em especificação' },
  { id: 'F03', nome: 'Arquitetura', st: 'todo', nota: 'aguarda spec' },
  { id: 'F04', nome: 'Design', st: 'todo', nota: '‖ F03' },
  { id: 'F05', nome: 'Implementação', st: 'todo', nota: '—' },
  { id: 'F06', nome: 'Code Review', st: 'todo', nota: '—' },
]

function tone(st: Fase['st']) {
  return st === 'done' ? 'success' : st === 'doing' ? 'info' : 'neutral'
}
function rotulo(st: Fase['st']) {
  return st === 'done' ? 'concluída' : st === 'doing' ? 'em curso' : 'aguarda'
}
</script>

<template>
  <PdPage>
    <template v-if="!iniciativas.existe">
      <PdPageHeader title="Iniciativas" />
      <CoreCallout tone="info">
        Nenhuma iniciativa — registre uma decisão de <strong>avançar</strong> no tema.
      </CoreCallout>
    </template>

    <template v-else>
      <PdPageHeader
        eyebrow="instanciada da decisão · 1 tema → 1 iniciativa"
        title="INIT-001 · Exportação de Relatórios"
      >
        <CoreText variant="mono" tone="subtle">SIG-042 → DOS-007 → SPEC-001 → ARQ-001 → INIT-001</CoreText>
      </PdPageHeader>

      <CorePanel icon="Rocket" title="Fases da iniciativa" code="handoff por referência" padding="none">
        <CoreListRow v-for="f in fases" :key="f.id" flat>
          <template #start><CoreText variant="mono" tone="subtle" as="span">{{ f.id }}</CoreText></template>
          <CoreStack gap="none">
            <CoreText variant="body" weight="medium" as="span">{{ f.nome }}</CoreText>
            <CoreText variant="mono" tone="subtle" as="span">{{ f.nota }}</CoreText>
          </CoreStack>
          <template #end>
            <CoreBadge :tone="tone(f.st)" size="xs">{{ rotulo(f.st) }}</CoreBadge>
            <PdChevron v-if="f.st === 'doing'" />
          </template>
        </CoreListRow>
      </CorePanel>
    </template>
  </PdPage>
</template>
