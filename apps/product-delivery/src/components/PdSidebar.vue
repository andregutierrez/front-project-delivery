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
import { resetDemo } from '@/store/state'

const router = useRouter()
const toast = useToast()
const sinais = useSinaisStore()
const rodada = useRodadaStore()
const tema = useTemaStore()
const iniciativas = useIniciativasStore()

const sections = computed<SidebarMenuSection[]>(() => [
  {
    items: [
      { to: '/radar', icon: 'Radar', label: 'Radar de sinais', badge: sinais.candidatos.length ? String(sinais.candidatos.length) : undefined },
      { to: '/triagem', icon: 'Play', label: 'Rodada de triagem', badge: rodada.rodada ? String(rodada.restantes) : undefined },
      { to: '/temas', icon: 'FolderOpen', label: 'Temas (descobertas)', badge: String(tema.temas.length) },
    ],
  },
  {
    label: 'Entrega',
    items: [
      { to: '/iniciativas', icon: 'Rocket', label: 'Iniciativas', badge: iniciativas.existe ? '1' : undefined },
    ],
  },
])

function reiniciar() {
  resetDemo()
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
          <CoreText variant="caption" tone="subtle">F01 · Descoberta</CoreText>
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
