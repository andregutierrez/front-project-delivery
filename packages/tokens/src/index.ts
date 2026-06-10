/**
 * @andregutierrez/core-tokens — Design tokens canonical para CORE Workspace.
 *
 * Os tokens são distribuídos como CSS vars em `./tokens.css` (consumir via
 * import direto). Este index exporta valores chave em TS para uso
 * programático (ex.: gráficos, computed colors).
 */

export const brandColor = '#EA5520'
export const aiColor = '#5B5BD6'
export const paperColor = '#FAF7F1'
export const inkColor = '#1A1714'

export type Density = 'compact' | 'regular' | 'comfortable'
export type Theme = 'light' | 'dark'

export const FONT_SANS = '"Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
export const FONT_MONO = '"Geist Mono", ui-monospace, "SF Mono", "Menlo", monospace'
