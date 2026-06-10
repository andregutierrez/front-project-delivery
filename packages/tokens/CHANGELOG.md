# @andregutierrez/core-tokens

## 0.4.0

### Minor Changes

- 6f583b8: Adiciona tokens semânticos de capacidade e fundo AI tint para suportar barras de capacidade por zonas e blocos inline de propostas da IA.

  **Capacidade (alias semânticos sobre as paletas existentes)**

  - `--core-capacity-info` / `--core-capacity-info-soft` — zona saudável (0–70%).
  - `--core-capacity-ok` / `--core-capacity-ok-soft` — zona ideal (70–95%).
  - `--core-capacity-warn` / `--core-capacity-warn-soft` — zona limite (95–100%).
  - `--core-capacity-danger` / `--core-capacity-danger-soft` — zona de estouro (>100%).

  **AI tint**

  - `--core-ai-tint` (light `#F5F4FE`, dark `#1A1833`) — fundo de blocos inline de propostas/sugestões da IA, mais sutil que `--core-ai-50`.

  Expostos no preset Tailwind como `bg-capacity-info`, `bg-capacity-ok-soft`, `text-capacity-warn`, etc., e `bg-ai-tint`.

## 0.3.0

### Minor Changes

- 605eefa: Adiciona tokens `--core-row-hover` e `--core-shadow-row-drag` para suportar interações de drag-and-drop em listas reordenáveis.

  - `--core-row-hover` (light: `#F6F2EB`, dark: `#221E1A`) — background hover de linha de tabela/lista.
  - `--core-shadow-row-drag` — sombra elevada aplicada à linha enquanto está sendo arrastada.
  - Expostos no preset Tailwind como `bg-row-hover` e `shadow-row-drag`.

## 0.2.0

### Minor Changes

- aae8c4c: Initial release.

  - **core-tokens**: design tokens canônicos (CSS vars, Tailwind preset, constantes TS) — paleta, tipografia, spacing, motion, elevation.
  - **core-ui**: ~50 primitivas Vue 3 (Button, Card, Input, DataTable, Dialog, Drawer, Sidebar*, CmdK, Chat*, FormDialog…) + 14 layouts (`AppShell`, `PageShell`, `PageHeader`, `PageBody`, `Topbar`, `Stack`, `Cluster`, `Grid`, `TwoColumns`, `SplitPane`, `ScrollArea`, `SidePanel`, `Section`, `Container`) + `useToast` + `CoreUIPlugin`. Construída sobre PrimeVue 4 unstyled.
  - **core-api-client**: factory `createHttpClient` com refresh-token automático no 401, `ApiError` com traceId/payload parseado, helper `qs()`, e `createLocalStorageAuth` configurável para storage default.
