<script setup lang="ts">
defineProps<{
  sidebarCollapsed?: boolean
}>()
</script>

<template>
  <div class="h-screen w-screen flex bg-paper overflow-hidden">
    <aside v-if="$slots.sidebar" class="flex-shrink-0 h-full border-r border-line bg-surface">
      <slot name="sidebar" />
    </aside>
    <div class="flex-1 min-w-0 flex flex-col h-full">
      <header v-if="$slots.header" class="flex-shrink-0 h-12 border-b border-line bg-surface">
        <slot name="header" />
      </header>
      <main class="flex-1 min-h-0 overflow-auto">
        <slot />
      </main>
      <footer v-if="$slots.footer" class="flex-shrink-0 border-t border-line bg-surface">
        <slot name="footer" />
      </footer>
    </div>
    <slot name="right" />
  </div>
</template>
