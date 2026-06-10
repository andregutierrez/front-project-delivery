<script setup lang="ts">
import {
  CoreSidebar,
  CoreSidebarMenu,
  CoreCluster,
  CoreStack,
  CoreText,
  CoreIcon,
  type SidebarMenuSection,
} from '@andregutierrez/core-ui'

const sections: SidebarMenuSection[] = [
  {
    label: 'Descoberta',
    items: [
      { to: '/sinais', icon: 'Signal', label: 'Sinais capturados' },
      { to: '/dossies', icon: 'FolderOpen', label: 'Dossiês' },
    ],
  },
  {
    label: 'Especificação',
    items: [
      { to: '/specs', icon: 'ClipboardList', label: 'Especificações' },
      { to: '/design-spec', icon: 'PenTool', label: 'Design Spec' },
      { to: '/arquitetura', icon: 'Layers', label: 'Arquitetura' },
    ],
  },
  {
    label: 'Execução',
    items: [
      { to: '/plano', icon: 'ListChecks', label: 'Plano de dev' },
      { to: '/review', icon: 'GitPullRequest', label: 'Code Review' },
    ],
  },
  {
    label: 'Pós-Implementação',
    items: [
      { to: '/ciclo', icon: 'RefreshCw', label: 'Ciclo pós-impl' },
    ],
  },
  {
    label: 'Estratégia',
    items: [
      { to: '/portfolio', icon: 'Briefcase', label: 'Portfolio' },
    ],
  },
  {
    label: 'Administração',
    items: [
      { to: '/admin', icon: 'Settings', label: 'Admin' },
    ],
  },
]
</script>

<template>
  <CoreSidebar>
    <template #header>
      <CoreCluster gap="sm" align="center">
        <CoreIcon name="CircleDot" :size="20" />
        <CoreStack gap="none">
          <CoreText variant="body" weight="semibold">ProjectsDelivery</CoreText>
          <CoreText variant="caption" tone="subtle">Portal PM / PO</CoreText>
        </CoreStack>
      </CoreCluster>
    </template>

    <CoreSidebarMenu :sections="sections" />
  </CoreSidebar>
</template>
