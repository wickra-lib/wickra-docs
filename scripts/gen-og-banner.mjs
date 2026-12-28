/*
 * Generate public/og-banner.webp from scripts/og-banner.svg, with the indicator
 * count taken from this site's own content (overview.md, which
 * sync-from-wickra.yml keeps current). Runs as a prebuild step, so the social-card banner is
 * regenerated on every deploy and can never drift from the count — no committed
 * image, no manual step. The generated file is git-ignored.
 *
 * resvg renders the SVG to an in-memory PNG buffer (deterministic font handling);
 * sharp then encodes it as WebP, which is markedly smaller than PNG at the same
 * quality. No PNG file is ever written — the only artifact is og-banner.webp.
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import sharp from 'sharp'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')

// Count from the site's own content (overview.md: its first "N indicators" is the
// core's, kept current by sync-from-wickra.yml).
const content = readFileSync(resolve(root, 'overview.md'), 'utf-8')
const m = content.match(/(\d+)\s+indicators/i)
if (!m) {
  console.error('gen-og-banner: could not find the indicator count in overview.md')
  process.exit(1)
}
const count = m[1]

let svg = readFileSync(resolve(here, 'og-banner.svg'), 'utf-8')
svg = svg.replace(/\d+ indicators/g, `${count} indicators`)

const png = new Resvg(svg, {
  fitTo: { mode: 'width', value: 3840 },
  font: { loadSystemFonts: true },
})
  .render()
  .asPng()

const webp = await sharp(png).webp({ quality: 90 }).toBuffer()

mkdirSync(resolve(root, 'public'), { recursive: true })
writeFileSync(resolve(root, 'public/og-banner.webp'), webp)

// Defense in depth: drop any stale public/og-banner.png left over from before
// the SVG -> WebP migration so it can never be picked up by a build or deploy.
// The pipeline emits WebP only; a PNG on disk is always a leftover.
rmSync(resolve(root, 'public/og-banner.png'), { force: true })

// The 1200x630 card social networks show (og:image): the same SVG rendered at
// 1200 px wide, its top and bottom edge extended to the 1.91:1 frame. The
// large og-banner.webp above stays for the READMEs that embed it by URL.
{
  const r = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 }, font: { loadSystemFonts: true } }).render()
  const pad = 630 - r.height
  let img = sharp(r.asPng())
  img = pad >= 0
    ? img.extend({ top: Math.floor(pad / 2), bottom: Math.ceil(pad / 2), extendWith: 'copy' })
    : img.resize(1200, 630, { fit: 'cover' })
  writeFileSync(resolve(root, 'public/og-card.jpg'), await img.jpeg({ quality: 86, mozjpeg: true }).toBuffer())
}

console.log(`gen-og-banner: wrote public/og-banner.webp + og-card.jpg (${count} indicators)`)
