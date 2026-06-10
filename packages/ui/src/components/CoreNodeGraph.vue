<script setup lang="ts" generic="N extends Record<string, unknown> = Record<string, unknown>, E extends Record<string, unknown> = Record<string, unknown>">
import { computed, onMounted, ref, watch, type Component } from 'vue'
import {
  VueFlow,
  Panel,
  type Node,
  type Edge,
  type Connection,
  type GraphNode,
  type GraphEdge,
  type NodeMouseEvent,
  type EdgeMouseEvent,
  type FitViewParams,
  type VueFlowStore,
} from '@vue-flow/core'

/**
 * Wrapper genérico do Vue Flow com a configuração canônica do CORE.
 *
 * - Encapsula `@vue-flow/core` (+ background/controls opcionais) para que páginas
 *   e componentes especializados (`Pm*`) consumam um único componente do design
 *   system em vez de importar `@vue-flow/*` diretamente.
 * - Persiste posições em `localStorage[storageKey]` quando `storageKey` é fornecido;
 *   o consumidor é responsável por chamar `persistPositions()` (via emit
 *   `nodesDragStop`) ou deixar o componente persistir automaticamente quando
 *   `autoPersist` for true.
 *
 * Custom renderers de nó/edge: passe via slots dinâmicos `#node-{type}` ou
 * `#edge-{type}` no template do consumidor — sintaxe nativa do Vue Flow.
 */

type NodeInput = Node<N>
type EdgeInput = Edge<E>

const props = withDefaults(defineProps<{
  /** Nós iniciais. Posições são sobrescritas pelas armazenadas em localStorage quando `storageKey` é fornecido. */
  nodes: NodeInput[]
  /** Edges iniciais. */
  edges: EdgeInput[]
  /** Chave de localStorage para persistir/restaurar posições. Se ausente, posições são apenas em memória. */
  storageKey?: string
  /** Se true, salva posições automaticamente após cada drag. Default true quando `storageKey` está presente. */
  autoPersist?: boolean
  defaultZoom?: number
  minZoom?: number
  maxZoom?: number
  fitViewOnInit?: boolean
  /** Habilita pan ao arrastar em área vazia (em vez de só com middle-click). Default true. */
  panOnDrag?: boolean | number[]
  /** Habilita zoom via Ctrl+scroll. Default true. */
  zoomOnScroll?: boolean
  /** Mostra background com dot grid. Default true. */
  showBackground?: boolean
  /** Tamanho do grid de fundo em px. */
  backgroundGap?: number
  /** Ajusta atributos de acessibilidade no container raiz. */
  ariaLabel?: string
}>(), {
  storageKey: undefined,
  autoPersist: undefined,
  defaultZoom: 1,
  minZoom: 0.5,
  maxZoom: 2,
  fitViewOnInit: true,
  panOnDrag: () => true,
  zoomOnScroll: true,
  showBackground: true,
  backgroundGap: 24,
  ariaLabel: 'Diagrama de fluxo',
})

const emit = defineEmits<{
  nodeClick: [event: NodeMouseEvent]
  nodeDoubleClick: [event: NodeMouseEvent]
  edgeClick: [event: EdgeMouseEvent]
  /** Emitido após `nodesDragStop`; payload = mapa `{nodeId: {x,y}}` com a foto atual. */
  nodesDragStop: [positions: Record<string, { x: number; y: number }>]
  connect: [connection: Connection]
  init: [instance: VueFlowStore]
  /** Emitido em alterações de viewport (zoom/pan). */
  viewportChange: [viewport: { x: number; y: number; zoom: number }]
}>()

const shouldPersist = computed(() => Boolean(props.storageKey) && (props.autoPersist ?? true))

function readPositions(): Record<string, { x: number; y: number }> | null {
  if (!props.storageKey || typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(props.storageKey)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

function writePositions(positions: Record<string, { x: number; y: number }>): void {
  if (!props.storageKey || typeof window === 'undefined') return
  try {
    window.localStorage.setItem(props.storageKey, JSON.stringify(positions))
  } catch {
    // ignore
  }
}

const initialNodes = computed<NodeInput[]>(() => {
  const stored = readPositions()
  if (!stored) return props.nodes
  return props.nodes.map((n) => {
    const pos = stored[n.id]
    return pos ? { ...n, position: pos } : n
  })
})

const localNodes = ref<NodeInput[]>(initialNodes.value)
const localEdges = ref<EdgeInput[]>(props.edges)

// Mantém em sincronia quando o consumidor adiciona/remove nós/edges externamente.
watch(() => props.nodes, (next) => {
  const stored = readPositions()
  if (!stored) {
    localNodes.value = next
    return
  }
  localNodes.value = next.map((n) => {
    const pos = stored[n.id]
    return pos ? { ...n, position: pos } : n
  })
}, { deep: true })

watch(() => props.edges, (next) => {
  localEdges.value = next
}, { deep: true })

const instance = ref<VueFlowStore | null>(null)

function onPaneReady(inst: VueFlowStore): void {
  instance.value = inst
  emit('init', inst)
  if (props.fitViewOnInit) {
    inst.fitView({ padding: 0.2 } satisfies FitViewParams)
  }
}

function onNodeDragStop(): void {
  const positions: Record<string, { x: number; y: number }> = {}
  for (const n of localNodes.value as GraphNode[]) {
    positions[n.id] = { x: n.position.x, y: n.position.y }
  }
  if (shouldPersist.value) writePositions(positions)
  emit('nodesDragStop', positions)
}

function onNodeClick(event: NodeMouseEvent): void { emit('nodeClick', event) }
function onNodeDoubleClick(event: NodeMouseEvent): void { emit('nodeDoubleClick', event) }
function onEdgeClick(event: EdgeMouseEvent): void { emit('edgeClick', event) }
function onConnect(connection: Connection): void { emit('connect', connection) }
function onViewportChange(vp: { x: number; y: number; zoom: number }): void { emit('viewportChange', vp) }

function clearPersistedPositions(): void {
  if (!props.storageKey || typeof window === 'undefined') return
  try { window.localStorage.removeItem(props.storageKey) } catch { /* ignore */ }
}

function fitView(): void { instance.value?.fitView({ padding: 0.2 }) }
function zoomIn(): void { instance.value?.zoomIn() }
function zoomOut(): void { instance.value?.zoomOut() }

/** API pública para o consumidor. */
defineExpose({
  fitView: (params?: FitViewParams) => instance.value?.fitView(params ?? { padding: 0.2 }),
  zoomIn: () => instance.value?.zoomIn(),
  zoomOut: () => instance.value?.zoomOut(),
  setViewport: (vp: { x: number; y: number; zoom: number }) => instance.value?.setViewport(vp),
  resetPositions: () => {
    if (props.storageKey && typeof window !== 'undefined') {
      try { window.localStorage.removeItem(props.storageKey) } catch { /* ignore */ }
    }
    localNodes.value = props.nodes
  },
  centerOnNode: (nodeId: string, opts?: { zoom?: number }) => {
    const n = (localNodes.value as GraphNode[]).find((x) => x.id === nodeId)
    if (!n || !instance.value) return
    instance.value.setCenter(n.position.x + 100, n.position.y + 40, { zoom: opts?.zoom ?? 1.2, duration: 320 })
  },
})

onMounted(() => {
  // Se o consumidor renderiza com dimensões 0 inicialmente, dispara fit-view assíncrono.
  if (props.fitViewOnInit) {
    requestAnimationFrame(() => instance.value?.fitView({ padding: 0.2 }))
  }
})
</script>

<template>
  <div class="core-node-graph" :aria-label="ariaLabel" role="region">
    <VueFlow
      v-model:nodes="localNodes as unknown as GraphNode[]"
      v-model:edges="localEdges as unknown as GraphEdge[]"
      :default-viewport="{ x: 0, y: 0, zoom: defaultZoom }"
      :min-zoom="minZoom"
      :max-zoom="maxZoom"
      :pan-on-drag="panOnDrag"
      :zoom-on-scroll="zoomOnScroll"
      :nodes-draggable="true"
      :nodes-connectable="false"
      :elements-selectable="true"
      @pane-ready="onPaneReady"
      @node-click="onNodeClick"
      @node-double-click="onNodeDoubleClick"
      @node-drag-stop="onNodeDragStop"
      @edge-click="onEdgeClick"
      @connect="onConnect"
      @viewport-change="onViewportChange"
    >
      <!-- Repassa todos os slots dinâmicos (#node-X, #edge-X) para o Vue Flow. -->
      <template v-for="(_, slotName) in $slots" :key="slotName" #[slotName]="slotData">
        <slot :name="slotName" v-bind="slotData" />
      </template>

      <Panel position="top-right" class="core-node-graph__legend-slot">
        <slot name="legend" />
      </Panel>
      <Panel position="bottom-left" class="core-node-graph__controls-slot">
        <slot
          name="controls"
          :fit-view="fitView"
          :zoom-in="zoomIn"
          :zoom-out="zoomOut"
          :reset-positions="clearPersistedPositions"
        />
      </Panel>
    </VueFlow>
  </div>
</template>

<style scoped>
.core-node-graph {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 480px;
  background-color: var(--core-surface);
  background-image: radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--core-ink) 7%, transparent) 1px, transparent 1px);
  background-size: 24px 24px;
  border: 1px solid var(--core-line);
  border-radius: var(--core-radius-lg);
  overflow: hidden;
}
.core-node-graph :deep(.vue-flow__edge-path) {
  stroke: var(--core-ink-4);
  stroke-width: 1.5;
}
.core-node-graph :deep(.vue-flow__edge.selected .vue-flow__edge-path) {
  stroke: var(--core-500);
  stroke-width: 2.5;
}
.core-node-graph :deep(.vue-flow__handle) {
  width: 6px;
  height: 6px;
  background: var(--core-ink-4);
  border: 1px solid var(--core-surface);
}
.core-node-graph__legend-slot,
.core-node-graph__controls-slot {
  pointer-events: auto;
}
</style>
