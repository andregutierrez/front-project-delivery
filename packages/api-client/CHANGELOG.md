# @andregutierrez/core-api-client

## 0.2.0

### Minor Changes

- aae8c4c: Initial release.

  - **core-tokens**: design tokens canônicos (CSS vars, Tailwind preset, constantes TS) — paleta, tipografia, spacing, motion, elevation.
  - **core-ui**: ~50 primitivas Vue 3 (Button, Card, Input, DataTable, Dialog, Drawer, Sidebar*, CmdK, Chat*, FormDialog…) + 14 layouts (`AppShell`, `PageShell`, `PageHeader`, `PageBody`, `Topbar`, `Stack`, `Cluster`, `Grid`, `TwoColumns`, `SplitPane`, `ScrollArea`, `SidePanel`, `Section`, `Container`) + `useToast` + `CoreUIPlugin`. Construída sobre PrimeVue 4 unstyled.
  - **core-api-client**: factory `createHttpClient` com refresh-token automático no 401, `ApiError` com traceId/payload parseado, helper `qs()`, e `createLocalStorageAuth` configurável para storage default.
