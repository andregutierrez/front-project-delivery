<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  CoreSidebar, CoreSidebarMenu, CoreCluster, CoreStack, CoreText, CoreIcon, CoreButton,
  useToast, type SidebarMenuSection,
} from '@andregutierrez/core-ui'
import { useSinaisStore } from '@/store/sinais'
import { useRodadaStore } from '@/store/rodada'
import { useTemaStore } from '@/store/tema'
import { useIniciativasStore } from '@/store/iniciativas'
import { useFioStore } from '@/store/fio'
import { resetDemo } from '@/store/state'
import { resetFases } from '@/store/fio'

const router = useRouter()
const toast = useToast()
const sinais = useSinaisStore()
const rodada = useRodadaStore()
const tema = useTemaStore()
const iniciativas = useIniciativasStore()
const fioStore = useFioStore()

const sections = computed<SidebarMenuSection[]>(() => [
  {
    label: 'Descoberta',
    items: [
      { to: '/radar', icon: 'Radar', label: 'Radar de sinais', badge: sinais.candidatos.length ? String(sinais.candidatos.length) : undefined },
      { to: '/triagem', icon: 'Play', label: 'Rodada de triagem', badge: rodada.rodada ? String(rodada.restantes) : undefined },
      { to: '/temas', icon: 'FolderOpen', label: 'Temas', badge: String(tema.temas.length) },
    ],
  },
  {
    label: 'Especificação',
    items: [
      { to: '/specs', icon: 'FileText', label: 'Specs & Ledger', badge: fioStore.fio.specCongelada ? undefined : 'Q-07' },
      { to: '/arquitetura', icon: 'Landmark', label: 'Arquitetura', badge: fioStore.adr007Decidido ? undefined : 'ADR-007' },
      { to: '/design-spec', icon: 'Palette', label: 'Design Spec', badge: fioStore.fio.conciliacao0304 ? '1' : undefined },
    ],
  },
  {
    label: 'Execução',
    items: [
      { to: '/plano', icon: 'ListChecks', label: 'Plano', badge: fioStore.fio.tasks.some(t => t.estado === 'bloqueada') ? '1' : undefined },
      { to: '/review', icon: 'GitPullRequest', label: 'Code Review', badge: fioStore.fio.prAberto && fioStore.achadosBloqueantesAbertos ? String(fioStore.achadosBloqueantesAbertos) : undefined },
    ],
  },
  {
    label: 'Pós-implementação',
    items: [
      { to: '/ciclo', icon: 'RefreshCw', label: 'Ciclo F07–F10' },
    ],
  },
  {
    label: 'Governança',
    items: [
      { to: '/iniciativas', icon: 'Rocket', label: 'Iniciativas', badge: iniciativas.existe ? '1' : undefined },
      { to: '/portfolio', icon: 'LayoutGrid', label: 'Portfolio', badge: fioStore.bloqueantes.length ? String(fioStore.bloqueantes.length) : undefined },
      { to: '/admin', icon: 'Settings', label: 'Admin' },
    ],
  },
])

function reiniciar() {
  resetDemo()
  resetFases()
  router.push('/radar')
  toast.info('Protótipo reiniciado.')
}
</script>

<template>
  <CoreSidebar>
    <template #header>
      <CoreCluster gap="sm" align="center">
        <CoreIcon name="Radar" :size="22" class="text-brand-500" />
        <CoreStack gap="none">
          <CoreText variant="body" weight="semibold">ProjectsDelivery</CoreText>
          <CoreText variant="caption" tone="subtle">F01–F10 · fluxo vivo</CoreText>
        </CoreStack>
      </CoreCluster>
    </template>

    <CoreSidebarMenu :sections="sections" />

    <template #footer>
      <CoreButton variant="ghost" size="sm" icon-left="RotateCcw" block @click="reiniciar">
        Reiniciar demo
      </CoreButton>
    </template>
  </CoreSidebar>
</template>
