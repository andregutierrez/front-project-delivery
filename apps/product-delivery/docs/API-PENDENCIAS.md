# product-delivery — Integração com a API & pendências

> Estado em 2026-06-10. App `apps/product-delivery` (F01 Descoberta).
> API alvo: **ProjectsDelivery.Api** (.NET) em `http://localhost:5100`, consumida via proxy `/api` (ver `vite.config.ts`). OpenAPI em `/openapi/v1.json` (349 endpoints).

## 0. Bloqueador atual (pendência nº 1)

**O PostgreSQL (`localhost:5432`) está fora.** Com o banco fora, **todos** os endpoints respondem `HTTP 500`:

```
GET /api/demands/signals → 500
Npgsql.NpgsqlException: Failed to connect to 127.0.0.1:5432 (connection refused)
```

Consequência: **a integração não é verificável ao vivo agora**. O `dev.ps1` da raiz sobe Externo/PM/API/Agente, mas **não sobe o Postgres** — é preciso subir o banco separadamente.

Para verificar a integração ponta a ponta: subir o Postgres (5432), garantir que a API conecta, e então recarregar o app. As partes já conectadas (abaixo) passam a usar dados reais automaticamente; as demais precisam do banco no ar para serem ligadas e testadas.

## 1. O que JÁ está conectado (API-first, com fallback ao seed)

A camada de integração vive em `src/api/` (`client.ts`, `demands.ts`). O padrão adotado: **tentar a API; em falha (banco fora), manter o seed e sinalizar modo offline** (toast "API offline — exibindo dados do seed"). Assim o demo nunca quebra com o banco fora, e passa a usar dados reais quando o banco sobe.

| Área | Ação | Endpoint | Observação |
|---|---|---|---|
| Radar | Carregar backlog | `GET /api/demands/signals` | `useSinaisStore.carregar()` no mount do Radar |
| Radar · Gate A | Triar | `POST /api/demands/signals/{key}/triage` | best-effort após mutação local |
| Radar · Gate A | Parquear | `POST /api/demands/signals/{key}/park` | best-effort |
| Radar · Gate A | Descartar | `POST /api/demands/signals/{key}/discard` | best-effort |
| Radar · Gate B | Promover | `POST /api/demands/signals/{key}/promote` | snapshot de maturidade montado a partir do sinal |
| Radar | Mesclar | `POST /api/demands/signals/{key}/merge` | `{ targetSignalKey, rationale }`; precisa das `key` de origem e destino |
| Temas | Listar temas | `GET /api/demands/context-dossiers` | `useTemaStore.carregarTemas()` no mount de Temas |

**Pendências de verificação destes itens** (porque o banco está fora):
- **Mapa `state`/`source`** (`src/api/demands.ts`): a API expõe `state`/`source` como *string livre* (sem enum no OpenAPI). Os mapas (`Captured/New→candidato`, `Triaged→triado`, `Spontaneous→Espontâneo`, …) são **best-effort** e precisam ser confirmados contra dados reais.
- **Enriquecimentos do protótipo ausentes no `SignalDto`**: `trend` (sparkline), `recom` (curador propõe), `dedup`/`sim`. O `SignalDto` traz `lastDedupRecommendation` e `dedupHits[]` — ainda **não mapeados** (precisam do banco para inspeção dos campos). Hoje só aparecem no modo seed.
- **`promote`**: o `MaturitySnapshotInput` tem vários campos; o snapshot enviado é mínimo/derivado — revisar contra a expectativa do backend.

## 2. Pendências por área (endpoints existem; falta ligar + banco no ar)

Toda a F01 está modelada na API. As áreas abaixo **têm endpoint**, mas ainda rodam no seed local — ligá-las exige (a) banco no ar para verificar e (b) orquestração de agregados/identificadores que o front ainda não cria/guarda.

### Rodada de triagem (sessão + ata)
- `POST /api/demands/triage-rounds` · `GET /api/demands/triage-rounds/{key}`
- `POST …/{key}/pending-items` · `…/gate-a-decisions` · `…/gate-b-decisions` · `…/conflicts` · `…/adjust-candidates-reviewed-count` · `…/close`
- **Pendência:** o front precisa criar a rodada (guardar a `key`), registrar cada decisão como `gate-a-decision`, e fechar gerando a ata. Hoje é tudo local (`useRodadaStore`).

### Tema · Visão geral / Imersão (context-dossier)
- `GET /api/demands/context-dossiers/{key}` já devolve `sourceMaterials`, `stakeholders`, `journeySteps`, `journeyVariations`, `contextGaps`, `fragilePremises`.
- Escритas: `…/source-materials` · `…/fragile-premises` · `…/journey-steps` · `…/journey-variations` · `…/context-gaps` · `…/stakeholders-with-evidence` · `…/stakeholders-to-confirm` · `DELETE …/stakeholders/{key}` · `…/submit-validation`.
- **Pendência:** carregar o detalhe do DOS-007 real (hoje o detalhe é 100% seed) e ligar premissa-alvo, add/remove stakeholder, gate da Imersão. Requer a `key` do dossiê (resolúvel por `GET …/current-for-signal/{signalKey}` ou `by-code/{code}`).

### Tema · Qualitativa
- Roteiro: `research/interview-scripts` (`…/questions`, `…/targeted-gaps`, `…/targeted-premises`, `…/submit-approval`, `…/move-to-field`).
- Entrevistas: `GET research/interviews/by-dossier/{dossierKey}` · `POST research/interviews/import` · `…/{key}/start-coding` · `…/{key}/coding-entries` · `…/{key}/turns`.
- Saturação/síntese qualitativa: `research/qualitative-syntheses` (`…/saturation-report`, `…/patterns`, `…/tensions`).
- **Pendência:** aprovar roteiro, codificar entrevista e confirmar saturação contra a API.

### Tema · Quantitativa
- Perguntas: `research/measurable-question-sets` (`…/measurable-questions`, `…/non-measurables`).
- Datasets: `research/quantitative-datasets` (`…/bases`, `…/quality-issues`, `…/stitchings`).
- Dimensionamento: `research/pattern-dimensionings` (`…/measurements`, `…/segment-breakdowns`, `…/assess-coverage`, `…/caveats`).
- **Pendência:** ligar marcar-coletado e confirmar-dimensionamento.

### Tema · Competitivo
- Concorrentes: `research/competitor-catalogs` (`…/competitors`, `…/exclude-competitor`, `…/profile-fields`).
- Matriz: `research/competitive-matrices` (`…/dimensions`, `…/tradeoffs`, `…/whitespaces`, `…/assess-clarity`).
- **Pendência:** aceitar relatório → matriz, e excluir concorrente, contra a API.

### Tema · Síntese
- Problema articulado: `demands/articulated-problems` (`…/articulate`, `…/statement`, `…/claims`, `…/claims/evidences`, `…/assess-articulation`, `…/what-it-is-not`, `…/remaining-premises`).
- Triangulação: `demands/evidence-triangulations` (`…/convergences`, `…/tensions`, `…/gaps`, `…/assess-verdict`).
- **Pendência:** editar/confirmar o problema e a triangulação contra a API. Os chips de evidência (`CoreEvidenceChip`) podem ser alimentados por `claims/evidences`.

### Tema · Hipóteses & Validação
- `hypotheses/alternative-fans` (`…/alternatives`, `…/assess-diversity`).
- `hypotheses/hypotheses` · `hypotheses/experiments` (`…/record-result`).
- `hypotheses/hypothesis-validation-states` (`…/evidences`, `…/loop-destination`).
- `hypotheses/hypothesis-scorecards`.
- **Pendência:** ligar o leque, o "+ resultado" (move confiança) e o scorecard.

### Mesa de Decisão / Iniciativa
- `hypotheses/discovery-decisions` (`…/draft`, `…/record-decision`, `…/assess-completeness`, `…/not-chosen-alternatives`, `…/handoff-package`, `…/not-advanced-package`, `…/signals-for-sensing`).
- **Pendência:** registrar a decisão (avançar → `handoff-package`; não avançar → `not-advanced-package` + `signals-for-sensing` que gera o SIG-046). A completude que sobe em tempo real mapeia para `assess-completeness`.
- **Iniciativa (INIT-001):** a F02+ vive em `requirements/*` (framings, specifications, frozen-specifications). A página /iniciativas é hoje ilustrativa — o handoff real liga Descoberta→Requisitos via `discovery-decisions/handoff-package`.

## 3. Itens sem mapeamento 1:1 (decisões de produto)

- **Coleção AI-first (chat → sugestão → aceitar):** as *propostas pendentes* e o *chat* não têm endpoint dedicado no OpenAVI atual — são alimentados por agentes (porta `:5090`). A aceitação de uma sugestão deve chamar o comando de domínio correspondente (ex.: aceitar premissa → `…/fragile-premises`). **Pendência:** definir o contrato com o serviço de agentes.
- **"Reiniciar demo":** é um reset local do seed; não tem equivalente na API (e não deveria ter).
- **Persistência local (`localStorage` `pd-app-v1`):** permanece como camada offline/otimista. Com a API ligada, passa a ser cache; a fonte de verdade é o backend.

## 4. Próximos passos sugeridos

1. **Subir o Postgres (5432)** e confirmar `GET /api/demands/signals` → 200. (desbloqueia tudo)
2. Confirmar os mapas `state`/`source` e mapear `dedupHits`/`lastDedupRecommendation` no `SignalDto`.
3. Ligar a **Rodada** (triage-rounds) e o **detalhe do DOS-007** (context-dossier real) — maior valor por esforço.
4. Ligar as sub-etapas do tema módulo a módulo (Qualitativa → Quantitativa → Competitivo → Síntese → Hipóteses → Mesa), cada uma com verificação ao vivo.
5. Definir o contrato da coleção AI-first com o serviço de agentes (`:5090`).
