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
