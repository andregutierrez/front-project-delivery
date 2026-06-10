<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import CoreIcon from './CoreIcon.vue'

const props = withDefaults(defineProps<{
  to?: string
  href?: string
  external?: boolean
  iconLeft?: string
  iconRight?: string
  tone?: 'default' | 'brand' | 'ai' | 'muted'
  underline?: boolean
  size?: 'xs' | 'sm' | 'md'
}>(), {
  tone: 'brand',
  underline: false,
  size: 'sm',
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const router = useRouter()

function onClick(e: MouseEvent) {
  emit('click', e)
  if (props.external || props.href) return
  if (props.to) {
    e.preventDefault()
    router.push(props.to)
  }
}

const cls = computed(() => {
  const colorMap = {
    default: 'text-ink hover:text-brand-600',
    brand: 'text-brand-600 hover:text-brand-700',
    ai: 'text-ai-700 hover:text-ai-800',
    muted: 'text-ink-3 hover:text-ink',
  }
  const sizeMap = { xs: 'text-2xs', sm: 'text-xs', md: 'text-sm' }
  return [
    'inline-flex items-center gap-1 transition-colors duration-fast cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm',
    colorMap[props.tone],
    sizeMap[props.size],
    props.underline ? 'underline underline-offset-2 decoration-1' : '',
  ]
})

const iconSize = computed(() => props.size === 'xs' ? 11 : props.size === 'md' ? 14 : 12)
</script>

<template>
  <a
    :href="to ?? href"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener noreferrer' : undefined"
    :class="cls"
    @click="onClick"
  >
    <CoreIcon v-if="iconLeft" :name="iconLeft" :size="iconSize" />
    <slot />
    <CoreIcon v-if="iconRight" :name="iconRight" :size="iconSize" />
    <CoreIcon v-if="external && !iconRight" name="ExternalLink" :size="iconSize - 1" />
  </a>
</template>
