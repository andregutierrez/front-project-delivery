<script setup lang="ts">
import CoreSidebarSection from './CoreSidebarSection.vue'
import CoreSidebarItem from './CoreSidebarItem.vue'

export interface SidebarMenuItem {
  to: string
  icon?: string
  label: string
  count?: number | string
  badge?: string
}

export interface SidebarMenuSection {
  label?: string
  items: SidebarMenuItem[]
}

defineProps<{
  sections: SidebarMenuSection[]
}>()
</script>

<template>
  <div>
    <CoreSidebarSection v-for="s in sections" :key="s.label ?? '_'" :label="s.label">
      <CoreSidebarItem
        v-for="i in s.items"
        :key="i.to"
        :to="i.to"
        :icon="i.icon"
        :label="i.label"
        :count="i.count"
        :badge="i.badge"
      />
    </CoreSidebarSection>
  </div>
</template>
