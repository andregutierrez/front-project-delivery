<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import CoreIcon from './CoreIcon.vue'

export type CmdKItem = {
  id: string
  label: string
  description?: string
  icon?: string
  group?: string
  shortcut?: string
}

const props = defineProps<{
  modelValue: boolean
  items: CmdKItem[]
}>()

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  select: [item: CmdKItem]
}>()

const query = ref('')
const cursor = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.items
  return props.items.filter(i =>
    i.label.toLowerCase().includes(q) ||
    (i.description?.toLowerCase().includes(q) ?? false) ||
    (i.group?.toLowerCase().includes(q) ?? false)
  )
})

const grouped = computed(() => {
  const map = new Map<string, CmdKItem[]>()
  for (const it of filtered.value) {
    const g = it.group ?? 'Geral'
    if (!map.has(g)) map.set(g, [])
    map.get(g)!.push(it)
  }
  return Array.from(map.entries())
})

watch(() => props.modelValue, async (open) => {
  if (open) {
    query.value = ''
    cursor.value = 0
    await nextTick()
    inputRef.value?.focus()
  }
})

watch(query, () => { cursor.value = 0 })

function close() { emit('update:modelValue', false) }

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') { close(); return }
  if (e.key === 'ArrowDown') { e.preventDefault(); cursor.value = Math.min(cursor.value + 1, filtered.value.length - 1) }
  else if (e.key === 'ArrowUp') { e.preventDefault(); cursor.value = Math.max(cursor.value - 1, 0) }
  else if (e.key === 'Enter') {
    const it = filtered.value[cursor.value]
    if (it) { emit('select', it); close() }
  } else if (e.key === 'j' && e.ctrlKey) { cursor.value = Math.min(cursor.value + 1, filtered.value.length - 1) }
  else if (e.key === 'k' && e.ctrlKey) { cursor.value = Math.max(cursor.value - 1, 0) }
}

function isHighlighted(globalIndex: number) {
  return cursor.value === globalIndex
}

let globalIdx = 0
function nextIndex() { return globalIdx++ }
function resetIdx() { globalIdx = 0 }
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-fast"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-fast"
      leave-to-class="opacity-0"
    >
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[700] flex items-start justify-center pt-[12vh] px-4 bg-ink/40 backdrop-blur-sm"
        @click.self="close"
      >
        <div class="w-full max-w-2xl bg-surface rounded-lg shadow-2xl border border-line overflow-hidden">
          <div class="flex items-center gap-2 px-4 py-3 border-b border-line">
            <CoreIcon name="Search" :size="16" class="text-ink-3" />
            <input
              ref="inputRef"
              v-model="query"
              type="text"
              placeholder="Busque por qualquer coisa — telas, demandas, sistemas, pessoas..."
              class="flex-1 bg-transparent outline-none border-0 text-md text-ink placeholder:text-ink-4"
              @keydown="onKey"
            />
            <span class="text-2xs font-mono text-ink-4 hidden sm:inline">ESC</span>
          </div>
          <div class="max-h-[60vh] overflow-auto py-1">
            <template v-if="filtered.length === 0">
              <div class="px-4 py-12 text-center text-sm text-ink-3">Nenhum resultado para "{{ query }}"</div>
            </template>
            <template v-else>
              <template v-for="[group, items] in grouped" :key="group">
                <div class="px-4 pt-2 pb-1 text-2xs font-mono uppercase tracking-widest text-ink-4">{{ group }}</div>
                <button
                  v-for="it in items"
                  :key="it.id"
                  type="button"
                  :data-idx="(() => { const i = globalIdx; globalIdx++; return i })()"
                  :class="['w-full flex items-center gap-3 px-4 py-2 text-left transition-colors',
                    filtered.indexOf(it) === cursor ? 'bg-brand-50' : 'hover:bg-paper-2']"
                  @click="emit('select', it); close()"
                  @mouseenter="cursor = filtered.indexOf(it)"
                >
                  <span class="text-ink-3">
                    <CoreIcon :name="it.icon ?? 'ArrowRight'" :size="14" />
                  </span>
                  <span class="flex-1 min-w-0">
                    <span class="block text-sm text-ink truncate">{{ it.label }}</span>
                    <span v-if="it.description" class="block text-2xs text-ink-3 truncate">{{ it.description }}</span>
                  </span>
                  <span v-if="it.shortcut" class="text-2xs font-mono text-ink-4">{{ it.shortcut }}</span>
                </button>
              </template>
            </template>
            <span style="display:none">{{ resetIdx() }}</span>
          </div>
          <div class="flex items-center gap-3 px-4 py-2 border-t border-line bg-paper-2 text-2xs font-mono text-ink-3">
            <span class="inline-flex items-center gap-1">↑↓ navegar</span>
            <span class="inline-flex items-center gap-1">↵ selecionar</span>
            <span class="inline-flex items-center gap-1 ml-auto">esc fechar</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
