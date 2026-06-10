// @andregutierrez/core-ui · barrel
export { CoreUIPlugin } from './plugin'

// Layout
export { default as CorePageShell } from './layout/CorePageShell.vue'
export { default as CoreContainer } from './layout/CoreContainer.vue'
export { default as CoreSection } from './layout/CoreSection.vue'
export { default as CoreStack } from './layout/CoreStack.vue'
export { default as CoreCluster } from './layout/CoreCluster.vue'
export { default as CoreGrid } from './layout/CoreGrid.vue'
export { default as CoreTwoColumns } from './layout/CoreTwoColumns.vue'
export { default as CoreThreeColumns } from './layout/CoreThreeColumns.vue'
export { default as CoreSplitPane } from './layout/CoreSplitPane.vue'
export { default as CoreScrollArea } from './layout/CoreScrollArea.vue'
export { default as CoreSidePanel } from './layout/CoreSidePanel.vue'
export { default as CoreAppShell } from './layout/CoreAppShell.vue'
export { default as CorePageHeader } from './layout/CorePageHeader.vue'
export { default as CorePageBody } from './layout/CorePageBody.vue'
export { default as CoreTopbar } from './layout/CoreTopbar.vue'

// Display / Typography
export { default as CoreText } from './components/CoreText.vue'
export { default as CoreIcon } from './components/CoreIcon.vue'
export { default as CoreLogo } from './components/CoreLogo.vue'
export { default as CoreAIStar } from './components/CoreAIStar.vue'
export { default as CoreKbd } from './components/CoreKbd.vue'
export { default as CoreDivider } from './components/CoreDivider.vue'
export { default as CoreEmpty } from './components/CoreEmpty.vue'
export { default as CoreSpinner } from './components/CoreSpinner.vue'
export { default as CoreSkeleton } from './components/CoreSkeleton.vue'
export { default as CoreProgress } from './components/CoreProgress.vue'
export { default as CoreNumber } from './components/CoreNumber.vue'
export { default as CoreDateLabel } from './components/CoreDateLabel.vue'
export { default as CoreCounter } from './components/CoreCounter.vue'
export { default as CoreMetric } from './components/CoreMetric.vue'
export { default as CoreKpiTile } from './components/CoreKpiTile.vue'
export { default as CoreCallout } from './components/CoreCallout.vue'
export { default as CoreChecklist } from './components/CoreChecklist.vue'
export type { ChecklistItem, ChecklistState } from './components/CoreChecklist.vue'
export { default as CoreEmptyStateActionable } from './components/CoreEmptyStateActionable.vue'
export { default as CoreSparkline } from './components/CoreSparkline.vue'
export { default as CoreChipRow } from './components/CoreChipRow.vue'
export { default as CoreTimeline } from './components/CoreTimeline.vue'
export { default as CorePipelineStrip } from './components/CorePipelineStrip.vue'
export { default as CoreLifecycleStrip } from './components/CoreLifecycleStrip.vue'
export { default as CoreEvidenceCard } from './components/CoreEvidenceCard.vue'
export { default as CoreEvidenceChip } from './components/CoreEvidenceChip.vue'
export { default as CoreToolCard } from './components/CoreToolCard.vue'
export { default as CoreToolkitDrawer } from './components/CoreToolkitDrawer.vue'

// Controls
export { default as CoreButton } from './components/CoreButton.vue'
export { default as CoreCard } from './components/CoreCard.vue'
export { default as CorePanel } from './components/CorePanel.vue'
export { default as CoreBadge } from './components/CoreBadge.vue'
export { default as CoreChip } from './components/CoreChip.vue'
export { default as CoreMaturityPill } from './components/CoreMaturityPill.vue'
export { default as CoreStaleBadge } from './components/CoreStaleBadge.vue'
export { default as CoreMetaPill } from './components/CoreMetaPill.vue'
export { default as CoreAvatar } from './components/CoreAvatar.vue'
export { default as CoreAvatarGroup } from './components/CoreAvatarGroup.vue'
export { default as CoreInput } from './components/CoreInput.vue'
export { default as CoreTextarea } from './components/CoreTextarea.vue'
export { default as CoreSelect } from './components/CoreSelect.vue'
export { default as CoreCheckbox } from './components/CoreCheckbox.vue'
export { default as CoreToggle } from './components/CoreToggle.vue'
export { default as CoreSegmented } from './components/CoreSegmented.vue'
export { default as CoreViewSwitcher } from './components/CoreViewSwitcher.vue'
export { default as CoreField } from './components/CoreField.vue'
export { default as CoreSearchInput } from './components/CoreSearchInput.vue'
export { default as CoreFilterBar } from './components/CoreFilterBar.vue'
export { default as CoreCapacityBar } from './components/CoreCapacityBar.vue'
export { default as CoreLink } from './components/CoreLink.vue'
export { default as CoreDragHandle } from './components/CoreDragHandle.vue'
export { default as CoreDropZone } from './components/CoreDropZone.vue'

// Navigation / Org
export { default as CoreTabs } from './components/CoreTabs.vue'
export { default as CoreBreadcrumb } from './components/CoreBreadcrumb.vue'
export { default as CoreStepper } from './components/CoreStepper.vue'
export { default as CoreSidebarItem } from './components/CoreSidebarItem.vue'
export { default as CoreSidebarSection } from './components/CoreSidebarSection.vue'
export { default as CoreSidebarMenu } from './components/CoreSidebarMenu.vue'
export { default as CoreSidebar } from './components/CoreSidebar.vue'
export { default as CoreTreeNav } from './components/CoreTreeNav.vue'

// Overlays
export { default as CoreDialog } from './components/CoreDialog.vue'
export { default as CoreFloatingTray } from './components/CoreFloatingTray.vue'
export { default as CoreFormDialog } from './components/CoreFormDialog.vue'
export { default as CoreDrawer } from './components/CoreDrawer.vue'
export { default as CoreTooltip } from './components/CoreTooltip.vue'
export { default as CorePopover } from './components/CorePopover.vue'
export { default as CoreMenu } from './components/CoreMenu.vue'
export { default as CoreToastViewport } from './components/CoreToastViewport.vue'
export { default as CoreCmdK } from './components/CoreCmdK.vue'

// Data
export { default as CoreDataTable } from './components/CoreDataTable.vue'
export { default as CoreListRow } from './components/CoreListRow.vue'

// Markdown
export { default as CoreMarkdownEditor } from './components/CoreMarkdownEditor.vue'
export { default as CoreMarkdownView } from './components/CoreMarkdownView.vue'

// Scoring
export { default as CoreScorePicker } from './components/CoreScorePicker.vue'
export { default as CoreConfidenceMeter } from './components/CoreConfidenceMeter.vue'
export type { ConfidenceThresholds } from './components/CoreConfidenceMeter.vue'
export type {
  RefKind,
  RefEntry,
  RefPools,
  RefClickPayload,
} from './components/CoreMarkdownView.vue'

// Graph
export { default as CoreNodeGraph } from './components/CoreNodeGraph.vue'

// Chat primitives
export { default as CoreChatMessage } from './components/CoreChatMessage.vue'
export { default as CoreChatMessageList } from './components/CoreChatMessageList.vue'
export { default as CoreChatComposer } from './components/CoreChatComposer.vue'

// Composables
export { useToast, type ToastInput } from './composables/useToast'
export { useSortable, type DropPosition, type UseSortableOptions, type UseSortableReturn } from './composables/useSortable'
export {
  useDragBetweenLists,
  type DragContainer,
  type MovePayload,
  type UseDragBetweenListsOptions,
  type UseDragBetweenListsReturn,
} from './composables/useDragBetweenLists'

// Types
export type { TabItem } from './components/CoreTabs.vue'
export type { MenuItem } from './components/CoreMenu.vue'
export type { TreeNode } from './components/CoreTreeNav.vue'
export type { Step } from './components/CoreStepper.vue'
export type { SidebarMenuItem, SidebarMenuSection } from './components/CoreSidebarMenu.vue'
export type { Column } from './components/CoreDataTable.vue'
export type {
  CoreListRowAccent,
  CoreListRowTone,
  CoreListRowDensity,
} from './components/CoreListRow.vue'
export type { CmdKItem } from './components/CoreCmdK.vue'
export type { Toast } from './components/CoreToastViewport.vue'
export type { ChatRole } from './components/CoreChatMessage.vue'
export type { ChatMessageItem } from './components/CoreChatMessageList.vue'
export type { CapacityZone } from './components/CoreCapacityBar.vue'
export type { ChipRowItem, ChipRowTone } from './components/CoreChipRow.vue'
export type { TimelineEvent, TimelineTone } from './components/CoreTimeline.vue'
export type { PipelineStage, PipelineStageTone } from './components/CorePipelineStrip.vue'
export type { LifecycleStep, LifecycleStepState } from './components/CoreLifecycleStrip.vue'
export type { EvidenceCardKind } from './components/CoreEvidenceCard.vue'
export type { ToolCardStageFit } from './components/CoreToolCard.vue'
export type { MaturityLevel } from './components/CoreMaturityPill.vue'
export type { ViewSwitcherOption } from './components/CoreViewSwitcher.vue'

// Re-export selecionados do Vue Flow para tipagem em consumidores
// (evita que páginas e Pm* importem diretamente de '@vue-flow/core').
export type {
  Node as CoreGraphNode,
  Edge as CoreGraphEdge,
  Connection as CoreGraphConnection,
  NodeMouseEvent as CoreGraphNodeMouseEvent,
  EdgeMouseEvent as CoreGraphEdgeMouseEvent,
  EdgeProps as CoreGraphEdgeProps,
  VueFlowStore as CoreGraphInstance,
} from '@vue-flow/core'
export {
  Handle as CoreGraphHandle,
  Position as CoreGraphPosition,
  BaseEdge as CoreGraphBaseEdge,
  EdgeLabelRenderer as CoreGraphEdgeLabelRenderer,
  getBezierPath as coreGraphGetBezierPath,
  getSmoothStepPath as coreGraphGetSmoothStepPath,
  MarkerType as CoreGraphMarkerType,
} from '@vue-flow/core'
