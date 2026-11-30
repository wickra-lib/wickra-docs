import { defineConfig } from 'vitepress'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
// The indicator-family groups of the sidebar are generated from Indicators/*.md
// by scripts/sync-doc-counts.mjs (CI checks them); the other groups are edited
// by hand in sidebar.ts.
import { sidebar } from './sidebar'
import { INDICATOR_NAMES } from './indicator-names'
import { applySeo, derive, faqLd, sitemapItems, type SeoSite } from './seo'

const here = dirname(fileURLToPath(import.meta.url))

// The family of an indicator page (its quick-reference row) and that family's
// section of Indicators-Overview, for the page's breadcrumb trail.
const familyAnchors = new Map(
  [...readFileSync(resolve(here, '../Indicators-Overview.md'), 'utf-8').matchAll(/^\|\s*\d+\s*\|\s*\[([^\]]+)\]\((#[^)]+)\)/gm)].map(
    (m) => [m[1], m[2]],
  ),
)
const FAMILY_ALIASES: Record<string, string> = { 'Ehlers / Cycle': 'Ehlers / Cycle (DSP)' }
const familyOf = (src: string) => {
  const f = src.match(/^\|\s*Family\s*\|\s*(.+?)\s*\|/m)?.[1]
  return f ? (FAMILY_ALIASES[f] ?? f) : undefined
}

// A heading's anchor, as VitePress' own slugify writes it.
const slug = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[\u0000-\u001f]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase()

// An indicator page's full name ("Exponential Moving Average (EMA)").
const fullName = (rel: string) => INDICATOR_NAMES[rel.match(/^Indicators\/(Indicator-[^/]+)\.md$/)?.[1] ?? '']

// <title> of an indicator page: its full name plus what the page gives, cut
// back until it fits 65 characters (Google shows about 60).
function indicatorTitle(name: string) {
  for (const tail of [' — Formula & Code in Python, Rust | Wickra', ' — Formula & Code | Wickra', ' | Wickra']) {
    if (name.length + tail.length <= 65) return name + tail
  }
  return name
}

// Per-page canonical, title, description (<= 155), og/twitter tags and JSON-LD;
// see seo.ts. Indicator pages are titled and described by their full name.
const SEO: SeoSite = {
  host: 'https://docs.wickra.org',
  name: 'Wickra',
  software: 'https://wickra.org/#software',
  title: (rel, page) => {
    const name = fullName(rel)
    if (!name || page.frontmatter.title) return undefined
    return indicatorTitle(name)
  },
  description: (rel, _page, src) => {
    const name = fullName(rel)
    if (!name) return undefined
    // Every indicator page opens with a one-paragraph summary blockquote; it is
    // led by the full name unless it already opens with it.
    const summary = derive(src)
    const base = name.replace(/\s*\([^)]*\)$/, '').toLowerCase()
    const opening = summary.replace(/^(the|a|an)\s+/i, '').toLowerCase()
    return opening.startsWith(base) ? summary : `${name}: ${summary}`
  },
  crumbs: (rel, _page, title, url) => {
    const name = fullName(rel)
    if (!name) return [{ name: title, url }]
    const crumbs = [{ name: 'Indicators', url: 'https://docs.wickra.org/Indicators-Overview' }]
    const family = familyOf(readFileSync(resolve(here, '..', rel), 'utf-8'))
    const anchor = family && familyAnchors.get(family)
    if (anchor) crumbs.push({ name: family!, url: `https://docs.wickra.org/Indicators-Overview${anchor}` })
    return [...crumbs, { name, url }]
  },
  extraLd: (rel, page, src, url) => {
    if (rel === 'FAQ.md') {
      const faq = faqLd(src, 2)
      return faq ? [faq] : []
    }
    // A quickstart is a how-to: its H2 sections are the steps.
    if (/^Quickstart-\w+\.md$/.test(rel)) {
      const steps = [...src.matchAll(/^## (.+)$/gm)].map((m) => m[1].replace(/\s*\{#[\w-]+\}\s*$/, '').trim())
      if (steps.length < 2) return []
      return [
        {
          '@type': 'HowTo',
          name: page.title,
          url,
          step: steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s, url: `${url}#${slug(s)}` })),
        },
      ]
    }
    return []
  },
}

// Versioning (findings P8.5): latest-only — Git is the version history, the nav
// just surfaces the current published version. The string is read at build time
// from the single source that the release automation already maintains (the
// `wickra` row of the Published-versions table in overview.md, synced on every
// v* tag by sync-about.yml), so the nav label can never drift from the table.
const overview = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), '../overview.md'),
  'utf-8',
)
// The first cell is a markdown link (`[crates.io](…)`), so match on the cell
// containing "crates.io" rather than the bare word.
const versionMatch = overview.match(
  /^\|[^|\n]*crates\.io[^|\n]*\|\s*`wickra`\s*\|\s*([0-9]+\.[0-9]+\.[0-9]+)/m,
)
const version = versionMatch ? versionMatch[1] : 'latest'

// JSON-LD structured data (Organization + SoftwareApplication) so search
// engines and LLM crawlers can resolve the project's entity, ownership, and
// where it is published. Emitted once in the document <head> below.
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://docs.wickra.org/#organization',
      name: 'Wickra',
      url: 'https://wickra.org/',
      logo: 'https://docs.wickra.org/wickra-mark.svg',
      sameAs: [
        'https://github.com/wickra-lib/wickra',
        'https://crates.io/crates/wickra',
        'https://pypi.org/project/wickra/',
        'https://www.npmjs.com/package/wickra',
      ],
    },
    {
      '@type': 'SoftwareApplication',
      '@id': 'https://wickra.org/#software',
      name: 'Wickra',
      url: 'https://wickra.org/',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Windows, macOS, Linux, WebAssembly',
      programmingLanguage: ['Rust', 'Python', 'JavaScript', 'WebAssembly', 'C', 'C++', 'C#', 'Go', 'Java', 'R'],
      description:
        'Streaming-first technical indicators. Native Rust, Python, Node.js, WASM + C ABI hub → C, C++, C#, Go, Java, R. Same code for backtesting and live ticks.',
      license: 'https://github.com/wickra-lib/wickra#license',
      publisher: { '@id': 'https://docs.wickra.org/#organization' },
    },
  ],
}

export default defineConfig({
  title: 'Wickra',
  description:
    'Documentation for 515 streaming technical indicators: formulas, warmup, Rust, Python, Node.js, WASM, C, C#, Go, Java and R code, quickstarts per language.',
  lang: 'en-US',

  // Served at the domain root (e.g. docs.wickra.org), so the base is '/'.
  // NOTE: do NOT copy `base: '/wickra/'` from the marketing `site/` — that one
  // is served under a GitHub Pages sub-path; this docs site is not.
  base: '/',
  cleanUrls: true,

  // VitePress prefetches the page chunk of every link in view
  // (/assets/<page>.md.<hash>.js). With Cloudflare's Speed Brain on, a prefetch
  // that misses the edge cache is answered 503, and Search Console counted those
  // as server errors on 40 % of Googlebot's requests. Pages load their chunk on
  // navigation instead.
  router: { prefetchLinks: false },

  // Sitemap is emitted into the build output by VitePress' built-in generator
  // (no extra dependency); CF Pages serves dist/sitemap.xml at the domain root.
  // <lastmod> per page comes from `lastUpdated` (Git). robots.txt points here.
  sitemap: {
    hostname: 'https://docs.wickra.org',
    // Security's canonical copy lives on wickra.org/security; listing the docs
    // mirror here would contradict its cross-domain canonical.
    // Pages seo.ts marked noindex leave it too.
    transformItems: (items) => sitemapItems(items.filter((item) => !/(^|\/)Security$/.test(item.url))),
  },

  // README.md is repo documentation, not a site page — keep it out of the build
  // so it never becomes a /README route or a stray sitemap entry.
  srcExclude: ['README.md'],

  // Internal links are now tightened (findings P8.2): the build fails on any
  // dead relative link, so `npm run build` in ci.yml is the internal-link gate
  // on every PR. External http(s) URLs are checked separately on a schedule by
  // links.yml (third-party rot is non-deterministic, so it does not block PRs).
  ignoreDeadLinks: false,

  lastUpdated: true,

  // The site data (nav, the 581-entry sidebar) and the page hash map are ~73 KB
  // of JSON; inlined, every one of the 537 pages carried them. As their own
  // chunk they load once and are cached.
  metaChunk: true,

  head: [
    // SVG favicon first: modern browsers prefer the scalable mark, which fills
    // the tab edge-to-edge. The .ico/.png below are rendered from the same
    // transparent mark (not the dark-square avatar), so the hexagon is large at
    // every size instead of floating in padding. .ico is the legacy fallback.
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/wickra-mark.svg' }],
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: 'any' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16.png' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' }],
    // PWA manifest with 192/512 hexagon icons so Android / installable contexts
    // get a real icon instead of a generic placeholder.
    ['link', { rel: 'manifest', href: '/site.webmanifest' }],
    ['meta', { name: 'theme-color', content: '#0ea5e9' }],
    ['meta', { property: 'og:type', content: 'website' }],
    // og:title / og:description / twitter:* are per page (seo.ts). The social
    // card is 1200x630; the large og-banner.webp stays for READMEs that embed it.
    ['meta', { property: 'og:image', content: 'https://docs.wickra.org/og-card.jpg' }],
    ['meta', { property: 'og:image:type', content: 'image/jpeg' }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'Wickra documentation — streaming-first technical indicators.' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: 'https://docs.wickra.org/og-card.jpg' }],
    ['meta', { name: 'twitter:image:alt', content: 'Wickra documentation — streaming-first technical indicators.' }],
    ['script', { type: 'application/ld+json' }, JSON.stringify(structuredData)],
  ],

  // Per-page canonical (a page may point elsewhere with `canonical:` in its
  // frontmatter, as Security does), title, description of at most 155
  // characters, og/twitter tags and JSON-LD. Without them every indicator page
  // shipped the same description and og tags, which Search Console answered
  // with "Duplicate, Google chose a different canonical". See seo.ts.
  transformPageData(pageData, ctx) {
    applySeo(pageData, ctx, SEO)
  },

  themeConfig: {
    siteTitle: 'Wickra',
    logo: { src: '/wickra-mark.svg', alt: 'Wickra', width: 30, height: 30 },

    // The header logo + site title link to the marketing site root, not the docs
    // root. VitePress defaults logoLink to the docs home ('/'), which on
    // docs.wickra.org loops back to docs.wickra.org/ instead of going "home" to
    // the apex domain. Point it at wickra.org so the brand mark behaves as a
    // back-to-site affordance, consistent with the nav (Demo/Benchmarks/API all
    // point at wickra.org).
    logoLink: 'https://wickra.org/',

    // Shared top-level nav, kept 1:1 with the marketing site (wickra.org).
    // On-site targets are relative (SPA navigation); targets that live on the
    // marketing site are absolute. wickra.org mirrors this list with the
    // resolution flipped.
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Demo', link: 'https://wickra.org/demo' },
      { text: 'Benchmarks', link: 'https://wickra.org/benchmarks' },
      { text: 'Overview', link: '/overview' },
      {
        text: 'Quickstart',
        items: [
          { text: 'Rust quickstart', link: '/Quickstart-Rust' },
          { text: 'Python quickstart', link: '/Quickstart-Python' },
          { text: 'Node quickstart', link: '/Quickstart-Node' },
          { text: 'WASM quickstart', link: '/Quickstart-WASM' },
          { text: 'C quickstart', link: '/Quickstart-C' },
          { text: 'C# quickstart', link: '/Quickstart-CSharp' },
          { text: 'Go quickstart', link: '/Quickstart-Go' },
          { text: 'Java quickstart', link: '/Quickstart-Java' },
          { text: 'R quickstart', link: '/Quickstart-R' },
        ],
      },
      { text: 'Indicators', link: '/Indicators-Overview' },
      {
        text: 'API',
        items: [
          { text: 'Rust API', link: 'https://wickra.org/api/rust' },
          { text: 'Python API', link: 'https://wickra.org/api/python' },
          { text: 'Node API', link: 'https://wickra.org/api/node' },
          { text: 'WASM API', link: 'https://wickra.org/api/wasm' },
          { text: 'C API', link: 'https://wickra.org/api/c' },
          { text: 'C# API', link: 'https://wickra.org/api/csharp' },
          { text: 'Go API', link: 'https://wickra.org/api/go' },
          { text: 'Java API', link: 'https://wickra.org/api/java' },
          { text: 'R API', link: 'https://wickra.org/api/r' },
        ],
      },
      {
        text: 'Links',
        items: [
          { text: 'crates.io', link: 'https://crates.io/crates/wickra' },
          { text: 'PyPI', link: 'https://pypi.org/project/wickra/' },
          { text: 'npm', link: 'https://www.npmjs.com/package/wickra' },
          { text: 'NuGet', link: 'https://www.nuget.org/packages/Wickra' },
          { text: 'Maven Central', link: 'https://central.sonatype.com/artifact/org.wickra/wickra' },
          { text: 'Go module', link: 'https://pkg.go.dev/github.com/wickra-lib/wickra-go/v2' },
          { text: 'r-universe', link: 'https://wickra-lib.r-universe.dev' },
        ],
      },
      {
        text: 'Ecosystem',
        items: [
          {
            text: 'Core',
            items: [
              { text: 'Wickra', link: 'https://wickra.org' },
              { text: 'Docs', link: 'https://docs.wickra.org' },
              { text: 'Live demo', link: 'https://live.wickra.org' },
              { text: 'Backtest in the browser', link: 'https://backtest-live.wickra.org' },
              { text: 'Playground', link: 'https://playground.wickra.org' },
            ],
          },
          {
            text: 'Data',
            items: [
              { text: 'Exchange', link: 'https://exchange.wickra.org' },
              { text: 'Synth', link: 'https://synth.wickra.org' },
              { text: 'Time Machine', link: 'https://timemachine.wickra.org' },
              { text: 'Genome', link: 'https://genome.wickra.org' },
              { text: 'Feature Store', link: 'https://feature-store.wickra.org' },
            ],
          },
          {
            text: 'Research',
            items: [
              { text: 'Backtest', link: 'https://backtest.wickra.org' },
              { text: 'Screener', link: 'https://screener.wickra.org' },
              { text: 'Darwin', link: 'https://darwin.wickra.org' },
              { text: 'Gym', link: 'https://gym.wickra.org' },
              { text: 'Impact', link: 'https://impact.wickra.org' },
            ],
          },
          {
            text: 'Trust',
            items: [
              { text: 'Verify', link: 'https://verify.wickra.org' },
              { text: 'Proof', link: 'https://proof.wickra.org' },
              { text: 'ZK', link: 'https://zk.wickra.org' },
              { text: 'Strategy-CI', link: 'https://strategy-ci.wickra.org' },
              { text: 'Benchmark', link: 'https://benchmark.wickra.org' },
            ],
          },
          {
            text: 'Surface',
            items: [
              { text: 'Terminal', link: 'https://terminal.wickra.org' },
              { text: 'X-Ray', link: 'https://xray.wickra.org' },
              { text: 'Radar', link: 'https://radar.wickra.org' },
              { text: 'Copilot', link: 'https://copilot.wickra.org' },
              { text: 'Shazam', link: 'https://shazam.wickra.org' },
            ],
          },
          {
            text: 'Edge',
            items: [
              { text: 'Compile', link: 'https://compile.wickra.org' },
              { text: 'Embed', link: 'https://embed.wickra.org' },
              { text: 'Pico', link: 'https://pico.wickra.org' },
            ],
          },
        ],
      },
      {
        text: `v${version}`,
        items: [
          { text: 'Release notes', link: 'https://github.com/wickra-lib/wickra/releases' },
          { text: 'Changelog', link: 'https://github.com/wickra-lib/wickra/blob/main/CHANGELOG.md' },
          { text: 'Docs', link: 'https://docs.wickra.org/' },
          { text: 'docs.rs', link: 'https://docs.rs/wickra/latest/wickra/' },
        ],
      },
    ],

    sidebar,

    search: { provider: 'local' },

    socialLinks: [{ icon: 'github', link: 'https://github.com/wickra-lib/wickra' }],

    outline: { level: [2, 3] },

    // The footer is rendered by a custom component (theme/SiteFooter.vue via
    // the layout-bottom slot) so it can carry the badge row + the per-page
    // "Updated" date, which a static themeConfig.footer string cannot. Kept
    // visually identical to the wickra.org footer.
  },

  markdown: {
    // No permalink anchor in the H1: its zero-width-space symbol became part of
    // the heading text that search engines read.
    anchor: { level: [2, 3, 4, 5, 6] },
  },

  vite: {
    resolve: {
      // A page renders only its own indicator family in the sidebar, the
      // others as heading links (theme/SidebarGroups.vue).
      alias: [
        {
          find: /^.*\/VPSidebarGroup\.vue$/,
          replacement: fileURLToPath(new URL('./theme/SidebarGroups.vue', import.meta.url)),
        },
      ],
    },
  },
})
