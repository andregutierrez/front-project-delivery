<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { usePushReservation } from '../composables/usePushReservation'

defineProps<{
  sidebarCollapsed?: boolean
}>()

// Drawers em modo "push" reservam espaço por lado; só a ÁREA PRINCIPAL
// (abaixo do header) recebe esse espaço como padding — o conteúdo encolhe e o
// drawer fixed (teleportado) ocupa a faixa liberada, sem cobrir a topbar.
// Drawers no fluxo (CoreSidePanel) não participam — empurram nativamente.
const { reserved } = usePushReservation()
const mainStyle = computed(() => ({
  paddingLeft: reserved.value.left ? `${reserved.value.left}px` : undefined,
  paddingRight: reserved.value.right ? `${reserved.value.right}px` : undefined,
}))

// Mede a altura real do header e a expõe como CSS var global (no :root), para
// que drawers teleportados ao body se alinhem exatamente abaixo da topbar.
const headerRef = ref<HTMLElement | null>(null)
let ro: ResizeObserver | null = null
function setHeaderVar(px: number) {
  document.documentElement.style.setProperty('--core-app-header-h', `${px}px`)
}
onMounted(() => {
  if (headerRef.value) {
    setHeaderVar(headerRef.value.offsetHeight)
    ro = new ResizeObserver(() => headerRef.value && setHeaderVar(headerRef.value.offsetHeight))
    ro.observe(headerRef.value)
  } else {
    setHeaderVar(0)
  }
})
onBeforeUnmount(() => {
  ro?.disconnect()
  document.documentElement.style.removeProperty('--core-app-header-h')
})
</script>

<template>
  <div class="h-screen w-screen flex bg-paper overflow-hidden">
    <aside v-if="$slots.sidebar" class="flex-shrink-0 h-full border-r border-line bg-surface">
      <slot name="sidebar" />
    </aside>
    <div class="flex-1 min-w-0 flex flex-col h-full">
      <header v-if="$slots.header" ref="headerRef" class="flex-shrink-0 h-12 border-b border-line bg-surface">
        <slot name="header" />
      </header>
      <div
        class="flex-1 min-h-0 flex transition-[padding] duration-base ease-core-out"
        :style="mainStyle"
      >
        <main class="flex-1 min-w-0 overflow-auto">
          <slot />
        </main>
        <div v-if="$slots.rightPanel" class="flex-shrink-0 h-full flex">
          <slot name="rightPanel" />
        </div>
      </div>
      <footer v-if="$slots.footer" class="flex-shrink-0 border-t border-line bg-surface">
        <slot name="footer" />
      </footer>
    </div>
  </div>
</template>
