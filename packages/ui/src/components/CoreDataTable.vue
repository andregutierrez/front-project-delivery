<script setup lang="ts" generic="T extends Record<string, unknown>">
import { computed, ref } from 'vue'
import CoreIcon from './CoreIcon.vue'
import CoreEmpty from './CoreEmpty.vue'
import CoreCheckbox from './CoreCheckbox.vue'

export type Column<T> = {
  key: keyof T | string
  label: string
  width?: string
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  mono?: boolean
}

const props = withDefaults(defineProps<{
  rows: T[]
  columns: Column<T>[]
  rowKey?: string | ((row: T) => string | number)
  selectable?: boolean
  selected?: (string | number)[]
  hoverable?: boolean
  stickyHeader?: boolean
  density?: 'compact' | 'regular' | 'comfortable'
  emptyTitle?: string
  emptyDescription?: string
  emptyIcon?: string
  bordered?: boolean
}>(), {
  rowKey: 'id',
  selectable: false,
  hoverable: true,
  stickyHeader: true,
  density: 'regular',
  emptyTitle: 'Sem dados',
  emptyDescription: 'Nenhum registro encontrado.',
  emptyIcon: 'Inbox',
  bordered: true,
})

const emit = defineEmits<{
  'update:selected': [ids: (string | number)[]]
  'row-click': [row: T]
  'sort': [key: string, dir: 'asc' | 'desc' | null]
}>()

const sortKey = ref<string | null>(null)
const sortDir = ref<'asc' | 'desc' | null>(null)

function getRowKey(row: T): string | number {
  if (typeof props.rowKey === 'function') return props.rowKey(row)
  return row[props.rowKey as keyof T] as string | number
}

const isAllSelected = computed(() => {
  if (!props.selected || !props.rows.length) return false
  return props.rows.every(r => props.selected!.includes(getRowKey(r)))
})

function toggleAll() {
  if (isAllSelected.value) emit('update:selected', [])
  else emit('update:selected', props.rows.map(getRowKey))
}

function toggleRow(row: T) {
  const k = getRowKey(row)
  const cur = props.selected ?? []
  emit('update:selected', cur.includes(k) ? cur.filter(x => x !== k) : [...cur, k])
}

function onSort(col: Column<T>) {
  if (!col.sortable) return
  const k = String(col.key)
  if (sortKey.value !== k) {
    sortKey.value = k; sortDir.value = 'asc'
  } else if (sortDir.value === 'asc') sortDir.value = 'desc'
  else if (sortDir.value === 'desc') { sortDir.value = null; sortKey.value = null }
  else sortDir.value = 'asc'
  emit('sort', sortKey.value || '', sortDir.value)
}

const rowPad = computed(() => {
  switch (props.density) {
    case 'compact': return 'py-1.5 px-3 text-xs'
    case 'comfortable': return 'py-3.5 px-4 text-sm'
    default: return 'py-2.5 px-3 text-sm'
  }
})

function isSelected(row: T) {
  return (props.selected ?? []).includes(getRowKey(row))
}
</script>

<template>
  <div :class="['w-full overflow-auto bg-surface', bordered ? 'rounded-md border border-line' : '']">
    <table class="w-full border-collapse text-sm">
      <thead :class="[stickyHeader ? 'sticky top-0 z-10' : '', 'bg-paper-2']">
        <tr>
          <th v-if="selectable" class="px-3 py-2 w-8 border-b border-line">
            <CoreCheckbox :model-value="isAllSelected" @update:model-value="toggleAll" />
          </th>
          <th
            v-for="col in columns"
            :key="String(col.key)"
            :class="[
              'border-b border-line text-2xs font-mono uppercase tracking-wider text-ink-3 font-medium',
              col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left',
              col.sortable ? 'cursor-pointer hover:text-ink' : '',
              'py-2 px-3',
            ]"
            :style="col.width ? { width: col.width } : undefined"
            @click="onSort(col)"
          >
            <span class="inline-flex items-center gap-1">
              <span>{{ col.label }}</span>
              <CoreIcon
                v-if="col.sortable"
                :name="sortKey === String(col.key) ? (sortDir === 'asc' ? 'ArrowUp' : sortDir === 'desc' ? 'ArrowDown' : 'ArrowUpDown') : 'ArrowUpDown'"
                :size="11"
              />
            </span>
          </th>
          <th v-if="$slots['row-actions']" class="border-b border-line w-12" />
        </tr>
      </thead>
      <tbody>
        <tr v-if="!rows.length">
          <td :colspan="columns.length + (selectable ? 1 : 0) + ($slots['row-actions'] ? 1 : 0)">
            <CoreEmpty :icon="emptyIcon" :title="emptyTitle" :description="emptyDescription">
              <template v-if="$slots['empty-action']" #action><slot name="empty-action" /></template>
            </CoreEmpty>
          </td>
        </tr>
        <tr
          v-for="row in rows"
          :key="String(getRowKey(row))"
          :class="[
            'border-b border-line-2',
            hoverable ? 'hover:bg-paper-2 cursor-pointer transition-colors' : '',
            isSelected(row) ? 'bg-brand-50' : '',
          ]"
          @click="$emit('row-click', row)"
        >
          <td v-if="selectable" class="px-3" @click.stop>
            <CoreCheckbox :model-value="isSelected(row)" @update:model-value="toggleRow(row)" />
          </td>
          <td
            v-for="col in columns"
            :key="String(col.key)"
            :class="[
              rowPad,
              col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left',
              col.mono ? 'font-mono text-xs' : '',
            ]"
          >
            <slot :name="`cell-${String(col.key)}`" :row="row" :value="row[col.key as keyof T]">{{ row[col.key as keyof T] }}</slot>
          </td>
          <td v-if="$slots['row-actions']" :class="[rowPad, 'text-right']" @click.stop>
            <slot name="row-actions" :row="row" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
