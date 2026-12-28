// Every indicator deep-dive needs a full name in .vitepress/indicator-names.ts:
// its <title> and meta description are built from it. Fails on a page without
// an entry, an entry without a page, and a name that is still an internal
// CamelCase identifier ("BodySizePct") rather than words a reader searches.
//
//   node scripts/check-indicator-names.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = fs.readFileSync(path.join(root, '.vitepress/indicator-names.ts'), 'utf8')
const names = new Map([...src.matchAll(/^\s+"(Indicator-[^"]+)": "((?:[^"\\]|\\.)*)",$/gm)].map((m) => [m[1], m[2]]))
const pages = fs
  .readdirSync(path.join(root, 'Indicators'))
  .filter((f) => /^Indicator-.+\.md$/.test(f))
  .map((f) => f.slice(0, -3))

const problems = []
for (const p of pages) {
  const n = names.get(p)
  if (!n) problems.push(`${p}: no entry`)
  else if (!/[ (]/.test(n)) problems.push(`${p}: "${n}" is not a full name`)
}
for (const k of names.keys()) if (!pages.includes(k)) problems.push(`${k}: entry without a page`)

if (problems.length) {
  console.error(`check-indicator-names: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`)
  process.exit(1)
}
console.log(`check-indicator-names: OK — ${pages.length} pages, every one named`)
