# @andregutierrez/core-ui

## 0.22.0

### Minor Changes

- Adiciona `CorePanel` — superfície de painel com faixa de cabeçalho (ícone + título overline + contador + slot de ações + tag de endpoint) e borda de acento semântica opcional. Substitui o padrão "card branco + header band" que era montado à mão com `<div :style>` nas páginas (ex.: DossieDetalhe).

  Adiciona a variante `flat` ao `CoreListRow`: remove borda/raio/fundo de card e separa as linhas por hairline — para listas densas (stakeholders, entrevistas, feed de sinais) lerem leves dentro de um `CorePanel`.

  Adiciona a prop `bordered` (default `true`) ao `CoreDataTable`: com `:bordered="false"` a tabela fica flush (sem moldura própria) para encaixar dentro de um `CorePanel`.

## 0.18.0

### Minor Changes

- feat(ui): `CoreConfidenceMeter` — barra horizontal 0-100% com tons por threshold.

  Visual primitivo para qualquer escala 0-100% (confiança de IA, match scoring, NPS, ML probability). Auto-detect de scale: valores ≤ 1 são tratados como fração (0.85 → 85%); valores > 1 como percentual direto. Thresholds default: `success ≥ 80%`, `warning 60-79%`, `danger < 60%`. Props: `value` (number, obrigatório), `size` (`sm|md|lg` — alturas 6/8/12px), `showLabel` (default true), `thresholds` (`{ success, warning }` em %), `inverted` (raro — baixa confiança = melhor, ex.: estimativa de risco), `ariaLabel`. Acessível: `role="progressbar"` + `aria-valuemin/max/now`. Tokens consumidos: `--core-paper-2`, `--core-line`, `--core-ok`, `--core-warn`, `--core-danger`, `--core-font-mono`.

  Motivado pela Fatia 8 do rebuild Discovery v10 — `PmCaptureProposalCard` mostra confiança da detecção do listener. Reusável em Match scoring (Recruitment), NPS (CRM), Health probability (Sustainment) e qualquer fluxo com escala 0-100.

## 0.17.0

### Minor Changes

- feat(ui): `CoreFloatingTray` — drawer flutuante com FAB (botão flutuante) + badge.

  Pattern v11 do handoff Discovery — diferente de `CoreToolkitDrawer` (que tem handle vertical lateral persistente), o `CoreFloatingTray` usa FAB discreto num canto fixo (configurável via `position: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'`); click no FAB abre o painel lateral overlay. Props: `modelValue` (v-model), `position`, `width` (default 360), `triggerLabel`, `triggerIcon` (Lucide; default `Sparkles`), `triggerBadge` (numérico/string para contagem), `triggerTone` (`ai|brand|neutral|info|warning|danger|success`), `withBackdrop`, `hotkeys` (Esc fecha), `zIndex`, `ariaLabelledby`, `hideTrigger` (consumidor controla via slot `trigger`), `edgeOffset` (margin externo do FAB).

  Slots: `trigger`, `header`, default (body), `footer`. Acessível: `role="dialog"`, `aria-labelledby`, foco visível no FAB, click no `×` ou Esc fecha. Tokens consumidos: `--core-surface`, `--core-line`, `--core-paper-2`, `--core-row-hover`, `--core-ai`, `--core-ai-tint`, `--core-500`, `--core-info`, `--core-warn`, `--core-danger`, `--core-ok`, `--core-ink*`, `--core-font-*`.

  Motivado pela Fatia 7 do rebuild Discovery v10 — usado por `PmAiTray` (IaTray do handoff v11) no shell do canvas. Reusável fora: tray de notificações, quick actions, qualquer overlay flutuante com badge de contagem.

## 0.16.0

### Minor Changes

- feat(ui): `CoreScorePicker` — N botões discretos para escala 1..N (default 1..5) com semântica opcional "menor é melhor".

  Componente primitivo para escalas discretas (RICE, WSJF, NPS, priorização ad-hoc). Props: `modelValue: number | null`, `range?: number` (default 5; aceita 3/5/7/10 ou qualquer N ≥ 2), `inverted?: boolean` (paleta inverte — score 1 fica `ok`, scores médios `warn`, scores altos `danger`), `disabled?: boolean`, `size?: 'sm' | 'md'`, `ariaLabel?: string`. Emite `update:modelValue: number`. Acessível: `role="radiogroup"` com `role="radio"` por botão, `aria-checked`, navegação por foco visível, sem emit no clique do botão já ativo (evita patches desnecessários). Tokens consumidos: `--core-surface`, `--core-line`, `--core-line-2`, `--core-row-hover`, `--core-ink-2`, `--core-ok*`, `--core-warn*`, `--core-danger*`, `--core-500`, `--core-font-mono`.

  Motivado pela Fatia 5 do rebuild Discovery v10 — usado por `PmDimensionCard` nas 5 dimensões da Qualificação (Impacto/Estratégico/Esforço/Incerteza/Custo do atraso). Reusável em Backlog (priorização), Recruitment (avaliação de candidato), Sustainment (severidade) e qualquer fluxo de score discreto.

## 0.15.0

### Minor Changes

- feat(ui): `CoreMarkdownView` — renderer markdown com refs `[[E1]]/[[D1]]/[[A1]]` como pills clicáveis.

  Construído sobre `markdown-it@^14` (nova dependência direta da lib). Inline rule custom registrada antes do `escape` reconhece o padrão `\[\[([EDA])(\d+)\]\]` e produz um anchor `<a class="core-md-ref" data-kind data-id>` que é decorado em runtime conforme os pools recebidos via prop `refs: { evidence?, subdoc?, attachment? }`. Estados visuais:

  - **ok** — id existe no pool, pill colorida por tipo (lilás IA para E, azul info para D, cinza chip para A).
  - **removed** — id citado mas ausente do pool (D/A apagados), pill danger com strike-through.
  - **pending** — `E*` quando o pool de evidências está vazio (`evidencePending` ou pool sem entries) — pill outline-ai com tooltip "Disponível na Fatia 4".

  Eventos: emite `ref-click` com `{ kind, id, removed, pending }` para o consumidor decidir o que fazer. Click é delegado no contêiner — todos os anchors `.core-md-ref` são interceptados sem precisar de listeners por nó. Tokens propagam intactos por qualquer renderer markdown padrão — refs ficam preservadas mesmo se o markdown for exportado pra GitHub/Linear/Confluence.

  Motivado pela Fatia 3 do rebuild Discovery v10 (handoff). Usado por `PmStructureTab` à direita do `CoreMarkdownEditor` em modo `Both`. Reusável em qualquer fluxo de markdown com referências cruzadas (knowledge graph, ADRs com links a decisões anteriores, etc).

- feat(ui): `CoreMarkdownEditor` ganha `insert(text)` via `defineExpose` + emits `focus`/`blur`.

  Permite que o consumidor insira tokens programaticamente no cursor do editor (cobre selection — substitui se houver). Implementação delega para `editorRef.insert(generate)` do `md-editor-v3`; fallback faz append + emit `update:modelValue`. Emits `focus`/`blur` (encaminhados de `@on-focus`/`@on-blur` do md-editor) permitem ao parent saber quando interceptar atalhos (ex.: `Ctrl/⌘+K` escopado ao editor). Prop adicional `previewOnly` exclui também os toolbars de preview do md-editor quando o consumidor quer renderizar à parte.

## 0.14.0

### Minor Changes

- feat(ui): `CoreMarkdownEditor` — wrapper sobre `md-editor-v3` com tokens CORE.

  Editor markdown WYSIWYG/preview-side-by-side com toolbar reduzida (sem `github`/`save`/`image`/`pageFullscreen`/`fullscreen` por padrão — anexos têm fluxo dedicado nos consumidores). Props: `modelValue` (v-model), `placeholder`, `readonly`, `minHeight` (default 300), `language`, `theme` (`light|dark`), `excludeExtra` (toolbars adicionais a esconder). Emits: `update:modelValue` (a cada digitação — use debounce para auto-save) e `save` (Ctrl/⌘+S — disparado para o consumidor decidir o flush). Estilos sobrescrevem o tema padrão do md-editor-v3 com tokens `--core-surface`, `--core-line`, `--core-paper-2`, `--core-row-hover`, `--core-500`, `--core-ink`, `--core-ink-2`, `--core-ink-3`, `--core-font-sans`, `--core-font-mono`, `--core-act-form-bg` (focus ring).

  Motivado pela Fatia 2 do rebuild Discovery v10 (handoff) — usado pelo `PmStructureTab` para o markdown principal e sub-docs. Reusável em Knowledge (DocEditor), ADRs e qualquer fluxo de markdown rico. `md-editor-v3@^6.5.1` vira dependência direta da lib (app que já consumia perde dep direta — vem transitiva).

## 0.13.0

### Minor Changes

- feat(ui): `CoreListRow` — primitivo estrutural para listas ricas (linha-como-card).

  Grid `auto 1fr auto auto` com 4 slots (`start`, default, `end`, `actions`) — cobre o padrão de "linha de demanda / backlog / sustentação" sem precisar HTML solto em páginas (D001/D011). Props: `clickable` (cursor + role=button + foco), `active` (selecionado), `accent` (border-left semântica: `ai|accent|success|warning|danger|info`), `tone` (`default|muted|highlight` — `muted` para itens decididos/arquivados, `highlight` para foco laranja), `density` (`comfortable|compact`), `href` (renderiza `<a>` em vez de `<article>`). Acessível: navegação por teclado (Enter/Space), `aria-current` em estado ativo, propagação de click bloqueada na zona de `actions`. Tokens consumidos: `--core-surface`, `--core-line`, `--core-row-hover`, `--core-ai-500`, `--core-500`, `--core-ok`, `--core-warn`, `--core-danger`, `--core-info`.

  Motivado pela reconstrução do Discovery Workspace (handoff v10) — usado por `PmDemandRow` (lista de demandas) e `PmRecentCaptureRow` (rodapé da página de Captura). Reutilizável em qualquer página que precise listar entidades com identificador, título, meta, métricas e ações de borda.

## 0.12.0

### Minor Changes

- feat(ui): `CoreEvidenceCard` · `CoreToolCard` · `CoreToolkitDrawer` — primitivos para Discovery Workspace v9.

  **`CoreEvidenceCard`** — card anatomy (kind tag + data, título, resumo, footer com meta/tags). Variants: `todo` (dashed, sugerida pelo co-piloto). Cor por `kind` via `data-kind` + tokens `--core-act-*-bg/fg`. Suporta 8 kinds seed (interview/form/survey/data/call/proto/compete/workshop) — kinds custom caem no fallback neutral.

  **`CoreToolCard`** — card de ferramenta com badge ícone, nome, descrição, chips de `stageFit` (cada stage pode ter `match: true` para destaque). Variant `suggested` adiciona badge `✦` IA. Cor por `tone` reusa os mesmos tokens `--core-act-*`.

  **`CoreToolkitDrawer`** — drawer fixed-positioned toggleável com handle vertical sempre visível (badge opcional), inversão `right ↔ left` (botão `⇄`), backdrop opcional, atalhos globais `Ctrl/⌘+/` (toggle) e `Esc` (fecha). Anima via `transform: translateX()`. Acessível: `role="dialog"`, `aria-labelledby`, foco retorna ao handle ao fechar.

  Tokens `--core-act-*` (8 kinds + dark mode) vivem em `core-ui/src/styles/global.css` por enquanto (segue padrão D029) — promovem para `core-tokens` em release futura coordenada.

## 0.11.0

### Minor Changes

- feat(ui): `CoreLifecycleStrip` — strip de chevrons para mostrar progresso de N etapas.

  Primitivo agnóstico. Renderiza N etapas em chevron via `clip-path` (entalhe entre células), com 3 estados: `done` (verde-suave), `current` (accent sólido, branco) e `pending` (cinza). Props: `steps: LifecycleStep[]` (cada item: `key`, `label`, `state`, `hint?`), `clickable?` para permitir revisitar etapas anteriores. Emite `step-click(key, step)`. Acessível: `<ol>` semântico, `aria-current="step"` na etapa atual.

  Motivado pelo header do canvas da demanda no Discovery Workspace v9 (handoff). Reutilizável em qualquer lifecycle com N etapas (onboarding, processo de aprovação, ciclo de vida de release).

## 0.10.0

### Minor Changes

- feat(ui): `CorePipelineStrip` — strip horizontal de N estágios para fluxos com pipeline filtrante.

  Primitivo agnóstico de domínio. Renderiza N estágios em `grid-template-columns: repeat(N, 1fr)` com gap, recebe a lista via prop `stages: PipelineStage[]` (cada item: `key`, `label`, `count`, `index?`, `subLabel?`, `attention?`, `attentionTone?`, `archived?`, `disabled?`), destaca o ativo via `active?: string`, e emite `select(key, stage)` no clique. Setas (›) entre os estágios podem ser desligadas via `withArrows={false}`. Acessível: `role="tablist"`, `role="tab"` e `aria-selected` nas células.

  Motivado pelo handoff v9 (Discovery Workspace) onde os 5 itens de sidebar (Inbox / Estruturar / Qualificar / Priorizar / Intake) colapsam em pipeline horizontal único. Reutilizável em qualquer fluxo de estágios (CRM funil, recrutamento, etc.).

## 0.9.0

### Minor Changes

- feat(ui): novos componentes para o handoff v8 (Roadmap)

  - `CoreKpiTile`: tile de KPI com label uppercase, valor grande, qualificador e slot `#trend` para sparkline.
  - `CoreViewSwitcher`: toggle group acessível (ARIA `tablist`) com ícone + label por opção e suporte a opções `disabled`.
  - `CoreEmptyStateActionable`: empty state rico com slots `#candidates` e `#actions` para sugestões acionáveis.

## 0.7.0

### Minor Changes

- Adiciona três genéricos para inventários operacionais e indicadores de maturidade/frescor:

  - `CoreMaturityPill` — pill semântico L1/L2/L3 (inicial/estabelecida/otimizada) com tokens `warning`/`info`/`success`, suporte a clique e `aria-label` automático.
  - `CoreStaleBadge` — pill âmbar uppercase para sinalizar entidades que precisam de revisão, com `aria-live="polite"` opcional.
  - `CoreMetaPill` — pill com rótulo uppercase + valor mono (padrão "Fluxos: 3"), opcionalmente clicável.

  Motivados pelo handoff v5 da aba Capabilities do CORE Workspace; reutilizáveis em dashboards e demais telas que exibem maturidade/estado de objetos de produto.

## 0.6.0

### Minor Changes

- Primitivos para handoff v4 (Detalhe do Sistema): sparkline, linha de chips informativos e timeline de eventos.

  **Novos**

  - `CoreSparkline` — SVG inline com área translúcida + linha + dot final. Props `points: number[]`, `tone` (`ok`/`warn`/`danger`/`info`/`brand`/`ai`/`neutral`), `width` (default `100%`), `height` (default `28`), `area`, `dot`, `ariaLabel`. `viewBox` 0..100 com `preserveAspectRatio="none"` para esticar em qualquer largura.
  - `CoreChipRow` — lista horizontal (`<ul role="list">`) de chips informativos. Cada item aceita `label`, `icon`, `prefix` (uppercase mono — ex.: "ON-CALL"), `value` (secundário mono — ex.: "v2.41.0 · há 3h"), `suffix` (ex.: "↗"), `tone` e `clickable`. Compõe `CoreChip` internamente; emite `click(item, event)`. Tipos exportados: `ChipRowItem`, `ChipRowTone`.
  - `CoreTimeline` — `<ol role="list">` vertical de eventos com ícone semântico em badge circular tonal, título, sub e meta à direita; trilho vertical entre itens. Props `events`, `limit`, `ariaLabel`; slot `extra` por evento; emit `select(event)` quando `clickable`. Tipos exportados: `TimelineEvent`, `TimelineTone`.

## 0.5.0

### Minor Changes

- 6f583b8: Suporte a drag entre listas, drop zones e barras de capacidade com zonas semânticas.

  **Novos**

  - `CoreDropZone` — container dashed com tons (`accent`/`ai`/`info`/`warn`) e prop `active`. Use durante drag para indicar destino válido.
  - `useDragBetweenLists` — composable HTML5 nativo para arrastar itens entre múltiplas colunas/listas. Convive com `useSortable` (single-list). Aceita `containers` nomeados e emite `onMove({ from, to, movedId, insertIndex, nextIdsByContainer })`. Suporta `accepts(movedId, fromKey)` para vetar drops.

  **Mudanças retrocompatíveis**

  - `CoreCapacityBar` evoluído:
    - Largura visual proporcional real (corrige bug do `CoreProgress` que mostrava cor errada para a porcentagem).
    - Zonas semânticas customizáveis via prop `zones` (default: info 0–70%, ok 70–95%, warn 95–100%, danger >100%).
    - Marcador vertical opcional `idealAt` (default 85%) com label.
    - Modo preview via `previewValue` (overlay tracejado durante drag).
    - Legenda de zonas abaixo da barra (toggle via `showLegend`).
    - Chamadas existentes sem essas props continuam funcionando.
  - `CoreButton` ganha `variant: 'ghost-accent'` — invisível por padrão, fundo accent-soft em `group-hover`, preenchido em hover próprio. Resolve o padrão "seta `→` que só aparece no hover da linha".

  Peer dep `@andregutierrez/core-tokens` sobe para `^0.4.0` (tokens de capacidade e AI tint).

### Patch Changes

- Updated dependencies [6f583b8]
  - @andregutierrez/core-tokens@0.4.0

## 0.4.0

### Minor Changes

- 605eefa: Adiciona suporte a drag-and-drop e novas variantes em componentes existentes.

  **Novos**

  - `CoreDragHandle` — handle genérico para reordenação de linhas/listas. Ícone `GripVertical`, cursor `grab`/`grabbing`, prop `disabled`.
  - `useSortable` — composable HTML5 nativo (sem libs externas) para drag-and-drop em listas. Opera sobre IDs e emite `onReorder(nextIds)`. Sem conhecimento de domínio.

  **Extensões (retrocompatíveis)**

  - `CoreAvatar` ganha `variant: 'filled' | 'unassigned'`. Em `unassigned`, renderiza círculo com borda tracejada (1.5px) e `+`, com hover virando borda sólida na cor brand. Tooltip via `unassignedLabel` (default: "Não atribuído").
  - `CoreSegmented` ganha `tone: 'surface'` — item ativo com fundo `bg-surface`, borda `border-line` e `shadow-sm` (padrão segmented control sutil).
  - `CoreToggle` ganha slot `aboveLabel` para microcopy acima do label principal (renderizado como caption uppercase muted).
  - `CoreButton` ganha `variant: 'ai-subtle'` — fundo `bg-ai-50`, texto `text-ai-500`, hover `bg-ai-100` (botão secundário com tom IA).

### Patch Changes

- Updated dependencies [605eefa]
  - @andregutierrez/core-tokens@0.3.0

## 0.3.1

### Patch Changes

- ab48036: fix(ui): `CoreDataTable.rowKey` aceita string no runtime do Vue

  Antes, o tipo era `keyof T | ((row) => string | number)`. Com o generic `T extends Record<string, unknown>`, o `keyof T` colapsa para `string`, mas o macro `defineProps<>()` do Vue 3 inferia o prop runtime como apenas Function, causando o warning:

  ```
  [Vue warn]: Invalid prop: type check failed for prop "rowKey". Expected Function, got String with value "agentName".
  ```

  Mudamos para `string | ((row) => string | number)` — semanticamente equivalente, e o runtime agora aceita ambos sem warning.

## 0.3.0

### Minor Changes

- 179ab68: feat(ui): adiciona `CoreSidebar` — frame interno do app shell

  Padroniza o layout vertical da sidebar: brand no topo (header), trigger de busca abaixo, área scrollável no meio (slot default) e footer com info/usuário. Dividers internos aparecem automaticamente entre os blocos quando os slots adjacentes existem.

  Antes, os apps consumidores duplicavam `<span class="px-4 py-3 border-b">` / `<span class="p-3">` / `<span class="flex-1 overflow-y-auto py-2">` para reproduzir esse padrão. Agora basta:

  ```vue
  <CoreSidebar>
    <template #header>...</template>
    <template #search>...</template>
    <CoreSidebarMenu :sections="sections" />
    <template #footer>...</template>
  </CoreSidebar>
  ```

  Prop `width` (default `'15rem'`) controla a largura.

## 0.2.0

### Minor Changes

- aae8c4c: Initial release.

  - **core-tokens**: design tokens canônicos (CSS vars, Tailwind preset, constantes TS) — paleta, tipografia, spacing, motion, elevation.
  - **core-ui**: ~50 primitivas Vue 3 (Button, Card, Input, DataTable, Dialog, Drawer, Sidebar*, CmdK, Chat*, FormDialog…) + 14 layouts (`AppShell`, `PageShell`, `PageHeader`, `PageBody`, `Topbar`, `Stack`, `Cluster`, `Grid`, `TwoColumns`, `SplitPane`, `ScrollArea`, `SidePanel`, `Section`, `Container`) + `useToast` + `CoreUIPlugin`. Construída sobre PrimeVue 4 unstyled.
  - **core-api-client**: factory `createHttpClient` com refresh-token automático no 401, `ApiError` com traceId/payload parseado, helper `qs()`, e `createLocalStorageAuth` configurável para storage default.

### Patch Changes

- Updated dependencies [aae8c4c]
  - @andregutierrez/core-tokens@0.2.0
