<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import CoreIcon from './CoreIcon.vue'

export type MenuItem = {
  value: string
  label: string
  icon?: string
  shortcut?: string
  danger?: boolean
  disabled?: boolean
  separator?: boolean
}

const props = withDefaults(defineProps<{
  items: MenuItem[]
  side?: 'left' | 'right'
}>(), { side: 'left' })

const emit = defineEmits<{
  select: [value: string]
}>()

const open = ref(false)
const wrapRef = ref<HTMLElement | null>(null)

function toggle() { open.value = !open.value }

function onSelect(item: MenuItem) {
  if (item.disabled || item.separator) return
  emit('select', item.value)
  open.value = false
}

function onDocClick(e: MouseEvent) {
  if (wrapRef.value && !wrapRef.value.contains(e.target as Node)) open.value = false
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})
onUnmounted(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <span ref="wrapRef" class="relative inline-flex">
    <span @click="toggle">
      <slot :open="open" :toggle="toggle" />
    </span>
    <Transition
      enter-active-class="transition-all duration-fast ease-core-out"
      enter-from-class="opacity-0 -translate-y-1 scale-95"
      leave-active-class="transition-all duration-fast"
      leave-to-class="opacity-0 -translate-y-1 scale-95"
    >
      <ul
        v-if="open"
        :class="['absolute z-[400] top-full mt-1 min-w-[180px] rounded-md bg-surface border border-line shadow-lg py-1', side === 'right' ? 'right-0' : 'left-0']"
        role="menu"
      >
        <template v-for="(item, i) in items" :key="i">
          <li v-if="item.separator" class="my-1 h-px bg-line-2" role="separator" />
          <li v-else role="none">
            <button
              type="button"
              role="menuitem"
              :disabled="item.disabled"
              :class="[
                'w-full text-left px-3 py-1.5 text-sm flex items-center gap-2 transition-colors',
                item.disabled ? 'text-ink-4 cursor-not-allowed' : (item.danger ? 'text-danger-700 hover:bg-danger-50' : 'text-ink hover:bg-paper-2'),
              ]"
              @click="onSelect(item)"
            >
              <CoreIcon v-if="item.icon" :name="item.icon" :size="14" />
              <span class="flex-1">{{ item.label }}</span>
              <span v-if="item.shortcut" class="text-2xs font-mono text-ink-4">{{ item.shortcut }}</span>
            </button>
          </li>
        </template>
      </ul>
    </Transition>
  </span>
</template>
