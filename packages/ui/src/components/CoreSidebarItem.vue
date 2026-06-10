<script setup lang="ts">
import CoreIcon from './CoreIcon.vue'
import { useRoute, useRouter } from 'vue-router'
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  to?: string
  icon?: string
  label: string
  count?: number | string
  badge?: string
  active?: boolean
  exact?: boolean
}>(), { exact: false })

const emit = defineEmits<{ click: [event: MouseEvent] }>()

const route = useRoute()
const router = useRouter()

const isActive = computed(() => {
  if (props.active !== undefined) return props.active
  if (!props.to) return false
  if (props.exact) return route.path === props.to
  return route.path === props.to || route.path.startsWith(props.to + '/')
})

function go(e: MouseEvent) {
  emit('click', e)
  if (!e.defaultPrevented && props.to) router.push(props.to)
}
</script>

<template>
  <button
    type="button"
    :class="[
      'w-full flex items-center gap-2 px-2 py-1.5 rounded-sm text-sm text-left transition-colors outline-none',
      isActive ? 'bg-brand-50 text-brand-700 font-medium' : 'text-ink-2 hover:bg-paper-2',
      'focus-visible:ring-2 focus-visible:ring-brand-500',
    ]"
    @click="go"
  >
    <CoreIcon v-if="icon" :name="icon" :size="15" :class="isActive ? 'text-brand-600' : 'text-ink-3'" />
    <span class="flex-1 truncate">{{ label }}</span>
    <span v-if="count !== undefined" class="text-2xs text-ink-4 font-mono">{{ count }}</span>
    <span v-if="badge" :class="['text-2xs px-1.5 rounded-sm h-4 inline-flex items-center', isActive ? 'bg-brand-100 text-brand-700' : 'bg-paper-2 text-ink-3']">{{ badge }}</span>
  </button>
</template>
