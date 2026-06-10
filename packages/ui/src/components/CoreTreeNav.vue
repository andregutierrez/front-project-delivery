<script setup lang="ts">
import { ref, watch } from 'vue'
import CoreIcon from './CoreIcon.vue'

export type TreeNode = {
  id: string
  label: string
  icon?: string
  count?: number | string
  badge?: string
  children?: TreeNode[]
  data?: unknown
}

const props = withDefaults(defineProps<{
  nodes: TreeNode[]
  activeId?: string
  initiallyExpanded?: string[]
  indent?: number
}>(), {
  indent: 14,
})

const emit = defineEmits<{
  select: [node: TreeNode]
}>()

const expanded = ref(new Set<string>(props.initiallyExpanded ?? []))

watch(() => props.initiallyExpanded, (v) => {
  if (v) expanded.value = new Set(v)
})

function toggle(id: string) {
  if (expanded.value.has(id)) expanded.value.delete(id)
  else expanded.value.add(id)
  expanded.value = new Set(expanded.value)
}

function isExpanded(id: string) {
  return expanded.value.has(id)
}

function flat(nodes: TreeNode[], level = 0): { node: TreeNode; level: number; hasChildren: boolean; visible: boolean }[] {
  const out: { node: TreeNode; level: number; hasChildren: boolean; visible: boolean }[] = []
  for (const n of nodes) {
    const hasChildren = !!(n.children && n.children.length)
    out.push({ node: n, level, hasChildren, visible: true })
    if (hasChildren && expanded.value.has(n.id)) {
      out.push(...flat(n.children!, level + 1))
    }
  }
  return out
}
</script>

<template>
  <ul class="flex flex-col" role="tree">
    <li v-for="row in flat(nodes)" :key="row.node.id" role="treeitem">
      <button
        type="button"
        :class="[
          'w-full flex items-center gap-1.5 px-2 py-1.5 text-sm text-left rounded-sm transition-colors outline-none',
          activeId === row.node.id ? 'bg-brand-50 text-brand-700 font-medium' : 'text-ink-2 hover:bg-paper-2',
          'focus-visible:ring-2 focus-visible:ring-brand-500',
        ]"
        :style="{ paddingLeft: (8 + row.level * indent) + 'px' }"
        @click="row.hasChildren ? toggle(row.node.id) : emit('select', row.node)"
      >
        <span class="w-4 h-4 inline-flex items-center justify-center text-ink-4">
          <CoreIcon v-if="row.hasChildren" :name="isExpanded(row.node.id) ? 'ChevronDown' : 'ChevronRight'" :size="12" />
        </span>
        <CoreIcon v-if="row.node.icon" :name="row.node.icon" :size="14" />
        <span class="flex-1 truncate">{{ row.node.label }}</span>
        <span v-if="row.node.count !== undefined" class="text-2xs text-ink-4 font-mono">{{ row.node.count }}</span>
        <span v-if="row.node.badge" class="text-2xs px-1.5 py-0.5 rounded-sm bg-brand-50 text-brand-700">{{ row.node.badge }}</span>
      </button>
    </li>
  </ul>
</template>
