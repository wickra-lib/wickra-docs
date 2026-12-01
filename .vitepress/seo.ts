// Per-page search metadata, shared by every Wickra VitePress site (wickra.org,
// docs.wickra.org and the product sites). The copy in each site is written by
// wickra-script-helpers' sites/site_seo.py; edit it there, not here.
//
// VitePress on its own gives every page the site-wide description and the same
// og:title / og:description, and emits no canonical. Search Console then sees
// hundreds of pages that differ only in their body and reports them as
// "Crawled - currently not indexed" or "Duplicate, Google chose a different
// canonical". transformPageData below gives each page its own canonical, a
// description of at most 155 characters (Google cuts longer ones), matching
// og/twitter tags, page-level JSON-LD, and leaves thin boilerplate pages out of
// the index while their links are still followed.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { HeadConfig, PageData, SiteConfig } from 'vitepress'

/**
 * Every date a page states -- the sitemap's <lastmod>, the JSON-LD
 * dateModified, the theme's "Last updated" -- is VitePress's `lastUpdated`:
 * `git log -1` of the page's own Markdown file. Cloudflare Pages builds from a
 * shallow clone, where that last commit is the build commit for every file, so
 * every page would claim the day of the build. This module is loaded with
 * config.ts, before any page is read, so the full history is fetched here.
 * A build that cannot get it fails instead of publishing wrong dates.
 */
function ensureFullHistory(): void {
  const git = (...args: string[]): string =>
    execFileSync('git', args, { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  let shallow: string
  try {
    shallow = git('rev-parse', '--is-shallow-repository')
  } catch {
    return // not a git checkout: VitePress has no dates to give, and states none
  }
  if (shallow !== 'true') return
  for (let attempt = 1; ; attempt++) {
    try {
      git('fetch', '--unshallow', '--quiet')
      return
    } catch (err) {
      if (attempt === 3) {
        throw new Error(`seo.ts: the build checkout is shallow and \`git fetch --unshallow\` failed 3 times, `
          + `so every page would carry the build's date: ${String(err)}`)
      }
    }
  }
}
ensureFullHistory()

export interface Crumb {
  name: string
  url: string
}

export interface SeoSite {
  /** Origin without a trailing slash, e.g. 'https://terminal.wickra.org'. */
  host: string
  /** The site title, as config.ts's `title` (the `:title | <name>` suffix). */
  name: string
  /** `@id` of the site's SoftwareApplication node, for the pages' `about`. */
  software?: string
  /**
   * Pages under this pattern leave the index (`noindex, follow`) while they
   * carry fewer than THIN_WORDS words of prose: boilerplate a product site
   * shares with every other product site.
   */
  thin?: RegExp
  /** A page-specific title; `titleTemplate` is switched off for it. */
  title?: (rel: string, page: PageData, src: string) => string | undefined
  /** A page-specific description, before the 155-character clamp. */
  description?: (rel: string, page: PageData, src: string) => string | undefined
  /** The breadcrumb trail below the home page, the page itself last. */
  crumbs?: (rel: string, page: PageData, title: string, url: string) => Crumb[]
  /** Extra JSON-LD nodes for a page (FAQPage, HowTo ...). */
  extraLd?: (rel: string, page: PageData, src: string, url: string) => object[]
}

export const DESCRIPTION_MAX = 155
export const DESCRIPTION_MIN = 70
export const THIN_WORDS = 250

/** Pages that got `noindex`, as sitemap paths ('api/java'), for the sitemap filter. */
export const noindexed = new Set<string>()

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n/

/** The page body without frontmatter, code, scripts, styles and HTML comments. */
export function prose(src: string): string {
  return src
    .replace(FRONTMATTER, '')
    .replace(/<script[\s\S]*?<\/script>/g, '\n\n')
    .replace(/<style[\s\S]*?<\/style>/g, '\n\n')
    .replace(/<!--[\s\S]*?-->/g, '\n\n')
    .replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '\n\n')
}

/** Markdown inline syntax to plain text. */
export function plain(md: string): string {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\[[^\]]*\]/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\{#[\w-]+\}/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Words of prose on the page: code blocks, tables and markup excluded. */
export function proseWords(src: string): number {
  const text = prose(src)
    .split(/\n/)
    .filter((l) => !/^\s*\|/.test(l) && !/^\s*:::/.test(l))
    .join('\n')
  return plain(text).split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length
}

/** The prose paragraphs of a page, in order, as plain text. */
export function paragraphs(src: string, { quotes = true } = {}): string[] {
  return prose(src)
    .split(/\r?\n[ \t]*\r?\n/)
    .map((p) => p.trim())
    .filter((p) => p && !/^(#|\||:::|<|!\[|\[!\[|---|\*\*\*|- |\* |\+ |\d+\. |\$\$)/.test(p))
    .filter((p) => quotes || !p.startsWith('>'))
    .map((p) => plain(p.replace(/^[ \t]{0,3}>[ \t]?/gm, '')))
    .filter((p) => p.length > 0 && !/^(Part of|Note:|Tip:)/.test(p))
}

/**
 * At most `max` characters: whole sentences where one ends late enough,
 * otherwise whole words and an ellipsis.
 */
export function clamp(text: string, max = DESCRIPTION_MAX): string {
  // VitePress writes <meta name="description"> without escaping the value, so
  // a double quote in it (an install line: install.packages("x")) ends the
  // attribute early. Single quotes are safe there.
  const s = text.replace(/"/g, "'").replace(/\s+/g, ' ').trim()
  if (s.length <= max) return s
  const head = s.slice(0, max)
  const sentence = head.match(/^(.*[.!?])\s/)
  if (sentence && sentence[1].length >= DESCRIPTION_MIN + 30) return sentence[1]
  const words = s
    .slice(0, max - 1)
    .replace(/\s+\S*$/, '')
    .replace(/[\s,;:(—–-]+$/, '')
  return `${words}…`
}

/** A description from the page's opening prose, filled up to DESCRIPTION_MIN. */
export function derive(src: string): string {
  const ps = paragraphs(src)
  let d = ps[0] ?? ''
  for (let i = 1; d.length < DESCRIPTION_MIN && i < ps.length; i++) d = `${d} ${ps[i]}`
  // A paragraph that leads into a list ("... through either channel:") ends
  // the description on its last full sentence.
  if (d.endsWith(':')) {
    const cut = d.replace(/\s*[^.!?]*:$/, '')
    d = cut.length >= DESCRIPTION_MIN ? cut : `${d.slice(0, -1)}.`
  }
  return d
}

function read(siteConfig: SiteConfig, rel: string): string {
  try {
    return readFileSync(resolve(siteConfig.srcDir, rel), 'utf-8')
  } catch {
    return ''
  }
}

function isoDate(t?: number): string | undefined {
  return t ? new Date(t).toISOString() : undefined
}

export function applySeo(page: PageData, { siteConfig }: { siteConfig: SiteConfig }, site: SeoSite): void {
  const fm = page.frontmatter
  const rel = page.relativePath
  const path = rel.replace(/(?:^|\/)index\.md$/, (m) => (m.startsWith('/') ? '/' : '')).replace(/\.md$/, '')
  const isHome = path === ''
  const src = read(siteConfig, rel)
  // A page may point its canonical elsewhere (e.g. a mirror of a page whose
  // full copy lives on another host) via `canonical:` in its frontmatter.
  const url: string = fm.canonical ?? `${site.host}/${path}`
  const head: HeadConfig[] = (fm.head ??= [])
  head.push(['link', { rel: 'canonical', href: url }], ['meta', { property: 'og:url', content: url }])

  // Title: a page-specific one replaces the `:title | <site>` template.
  const own = site.title?.(rel, page, src)
  if (own) {
    page.title = own
    page.titleTemplate = false
    fm.titleTemplate = false
  }
  const template = fm.titleTemplate ?? page.titleTemplate
  const full =
    isHome && !fm.title
      ? site.name
      : template === false
        ? page.title
        : typeof template === 'string'
          ? template.replace(':title', page.title)
          : `${page.title} | ${site.name}`

  // Description: the frontmatter's, a page-specific one, or the opening prose;
  // the home page falls back to the site description. Always clamped.
  const raw =
    fm.description ??
    site.description?.(rel, page, src) ??
    (isHome ? siteConfig.site.description : derive(src) || siteConfig.site.description)
  const description = clamp(raw)
  page.description = description
  fm.description = description

  head.push(
    ['meta', { property: 'og:title', content: full }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { name: 'twitter:title', content: full }],
    ['meta', { name: 'twitter:description', content: description }],
  )

  // Thin boilerplate pages: out of the index and the sitemap, links followed.
  if (site.thin?.test(rel) && proseWords(src) < THIN_WORDS && !fm.index) {
    head.push(['meta', { name: 'robots', content: 'noindex, follow' }])
    noindexed.add(path)
  }

  // Page-level JSON-LD. The home page keeps the site's Organization +
  // SoftwareApplication graph from config.ts and adds its own WebPage node,
  // which carries the home page's dateModified, plus any extra node the site
  // adds for it, such as a FAQPage.
  if (isHome) {
    const home: Record<string, unknown> = {
      '@type': 'WebPage',
      '@id': `${url}#page`,
      url,
      name: full,
      description,
      inLanguage: 'en-US',
      isPartOf: { '@type': 'WebSite', name: site.name, url: `${site.host}/` },
    }
    const modified = isoDate(page.lastUpdated)
    if (modified) home.dateModified = modified
    if (site.software) home.about = { '@id': site.software }
    const graph = [home, ...(site.extraLd?.(rel, page, src, url) ?? [])]
    head.push(['script', { type: 'application/ld+json' }, JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })])
  } else {
    const name = page.title || full
    const crumbs = site.crumbs?.(rel, page, name, url) ?? [{ name, url }]
    const trail = [{ name: site.name, url: `${site.host}/` }, ...crumbs]
    // Reference pages and the benchmark write-ups are articles; the rest is a page.
    const article = /^(api\/|Indicators\/|Quickstart|Indicator-|benchmarks\.md$|Wickra-vs-)/.test(rel)
    const node: Record<string, unknown> = {
      '@type': article ? 'TechArticle' : 'WebPage',
      '@id': `${url}#page`,
      url,
      name: full,
      headline: full.length > 110 ? name : full,
      description,
      inLanguage: 'en-US',
      isPartOf: { '@type': 'WebSite', name: site.name, url: `${site.host}/` },
    }
    const modified = isoDate(page.lastUpdated)
    if (modified) node.dateModified = modified
    if (site.software) node.about = { '@id': site.software }
    const graph: object[] = [
      node,
      {
        '@type': 'BreadcrumbList',
        itemListElement: trail.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
      },
      ...(site.extraLd?.(rel, page, src, url) ?? []),
    ]
    head.push(['script', { type: 'application/ld+json' }, JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })])
  }
}

/**
 * A FAQPage node from a page's question headings: every heading at `level`
 * that ends in "?", answered by the prose below it up to the next heading.
 */
export function faqLd(src: string, level = 2): object | undefined {
  const hashes = '#'.repeat(level)
  const re = new RegExp(`^${hashes} (.+\\?)[ \\t]*(?:\\{#[\\w-]+\\})?[ \\t]*$`, 'gm')
  const body = prose(src)
  const heads = [...body.matchAll(re)]
  const qa = heads
    .map((m, i) => {
      const start = (m.index ?? 0) + m[0].length
      const rest = body.slice(start)
      const next = rest.search(/^#{1,6} /m)
      const answer = paragraphs(next >= 0 ? rest.slice(0, next) : rest).join(' ')
      return { q: plain(m[1]), a: answer }
    })
    .filter((x) => x.a)
  if (!qa.length) return undefined
  return {
    '@type': 'FAQPage',
    mainEntity: qa.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
  }
}

/** The binding languages of the /api/<lang> pages, as a reader searches for them. */
export const LANGUAGES: Record<string, string> = {
  rust: 'Rust',
  python: 'Python',
  node: 'Node.js',
  wasm: 'WebAssembly',
  c: 'C and C++',
  csharp: 'C#',
  go: 'Go',
  java: 'Java',
  r: 'R',
}

/**
 * A product site: /api/<lang> pages titled for the language they serve, their
 * description saying what the page gives, and the API, security and privacy
 * pages every product site shares leaving the index while they stay thin.
 */
export function productSite(host: string, name: string): SeoSite {
  const lang = (rel: string) => {
    const l = rel.match(/^api\/([\w-]+)\.md$/)?.[1]
    return l && LANGUAGES[l] ? LANGUAGES[l] : undefined
  }
  return {
    host,
    name,
    software: `${host}/#software`,
    thin: /^(api\/[\w-]+|security|privacy)\.md$/,
    title: (rel) => {
      const l = lang(rel)
      if (l) return `${name} for ${l} — install and quick start`
      // The pages every product site shares get a title that says what is on
      // them; "Privacy | <name>" alone is too short for a search result.
      return {
        'about.md': `About ${name} — what it is and how it works`,
        'benchmarks.md': `${name} benchmarks — measured and reproducible`,
        'security.md': `${name} security policy — report a vulnerability`,
        'privacy.md': `${name} privacy policy — no cookies, no tracking`,
      }[rel]
    },
    description: (rel, _page, src) => {
      const l = lang(rel)
      if (!l) return undefined
      // The binding READMEs open with "**<name> — for <lang>. `<install>` — <what>.**";
      // the language and the install line are said already, keep the rest.
      let intro = derive(src)
      const lead = `${name} — for `
      if (intro.startsWith(lead)) {
        intro = intro.slice(lead.length)
        const dash = intro.indexOf(' — ')
        if (dash >= 0) intro = intro.slice(dash + 3)
        intro = intro.charAt(0).toUpperCase() + intro.slice(1)
      }
      return `${name} for ${l}: the install line and a first example. ${intro}`
    },
    crumbs: (rel, _page, title, url) => {
      const l = lang(rel)
      return l ? [{ name: 'API', url: `${host}/api/rust` }, { name: l, url }] : [{ name: title, url }]
    },
  }
}

/** sitemap.transformItems: drop the pages applySeo marked `noindex`. */
export function sitemapItems<T extends { url: string }>(items: T[]): T[] {
  return items.filter((item) => !noindexed.has(item.url.replace(/^\/+|\/+$/g, '')))
}
