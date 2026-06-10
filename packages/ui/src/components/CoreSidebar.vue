<script setup lang="ts">
import { computed, useSlots } from 'vue'
import CoreDivider from './CoreDivider.vue'

/**
 * Frame interno padrão para a sidebar do app shell.
 *
 * Slots (todos opcionais exceto o default):
 *   - header  : brand/logo (padding 16×12, divider abaixo)
 *   - search  : busca / command palette trigger (padding 12, divider abaixo)
 *   - default : área principal scrollável (flex-grow, padding vertical 8)
 *   - footer  : info de versão, usuário etc. (divider acima, padding 12)
 *
 * Dividers internos aparecem só quando os slots adjacentes existem.
 */
withDefaults(defineProps<{
  /** Largura da sidebar. Default '15rem' (240px). */
  width?: string
}>(), {
  width: '15rem',
})

const slots = useSlots()
const hasHeader = computed(() => !!slots.header)
const hasSearch = computed(() => !!slots.search)
const hasFooter = computed(() => !!slots.footer)
</script>

<template>
  <div class="h-full flex flex-col" :style="{ width }">
    <div v-if="hasHeader" class="flex-shrink-0 px-4 py-3">
      <slot name="header" />
    </div>
    <CoreDivider v-if="hasHeader" />

    <div v-if="hasSearch" class="flex-shrink-0 p-3">
      <slot name="search" />
    </div>
    <CoreDivider v-if="hasSearch" />

    <div class="flex-1 min-h-0 overflow-y-auto py-2">
      <slot />
    </div>

    <CoreDivider v-if="hasFooter" />
    <div v-if="hasFooter" class="flex-shrink-0 p-3">
      <slot name="footer" />
    </div>
  </div>
</template>
