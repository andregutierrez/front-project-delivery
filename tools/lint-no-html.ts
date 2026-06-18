/**
 * lint-no-html · valida HTML zero em pages e components da camada especializada.
 * Tags HTML nativas, atributos class/style e imports diretos de primevue são proibidos.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = process.cwd()

const SCOPES = [
  'apps/externo/src/pages',
  'apps/externo/src/components',
  'apps/product-delivery/src/pages',
]

const FORBIDDEN_TAGS = [
  'div','span','section','header','footer','main','aside','nav','article',
  'ul','ol','li','table','thead','tbody','tr','td','th','form','fieldset',
  'label','p','h1','h2','h3','h4','h5','h6','a','img','button','input',
  'select','textarea','hr','br','figure',
]

const errors: string[] = []

function walk(dir: string): string[] {
  const out: string[] = []
  let entries: string[]
  try { entries = readdirSync(dir) } catch { return out }
  for (const e of entries) {
    const p = join(dir, e)
    const st = statSync(p)
    if (st.isDirectory()) out.push(...walk(p))
    else if (e.endsWith('.vue')) out.push(p)
  }
  return out
}

for (const scope of SCOPES) {
  const dir = join(ROOT, scope)
  const files = walk(dir)
  for (const file of files) {
    const src = readFileSync(file, 'utf8')
    const tplMatch = src.match(/<template>([\s\S]*?)<\/template>/)
    if (!tplMatch) continue
    const tpl = tplMatch[1] ?? ''
    const rel = relative(ROOT, file)

    for (const tag of FORBIDDEN_TAGS) {
      const re = new RegExp(`<${tag}[\\s>/]`, 'i')
      if (re.test(tpl)) errors.push(`${rel}: tag HTML proibida <${tag}>`)
    }
    if (/\sclass\s*=/.test(tpl)) errors.push(`${rel}: atributo class proibido`)
    if (/\sstyle\s*=/.test(tpl)) errors.push(`${rel}: atributo style proibido`)
    if (/from\s+['"]primevue\//.test(src)) errors.push(`${rel}: import direto de primevue/*`)
  }
}

if (errors.length) {
  console.error('lint-no-html · violações:')
  for (const e of errors) console.error('  ✗ ' + e)
  process.exit(1)
} else {
  console.log('lint-no-html · OK')
}
