#!/usr/bin/env node

/**
 * Refuses a deploy whose built pages would count no visits.
 *
 * Why: the PostHog project key comes from .env.local at build time, and a build without
 * it is a perfectly good site with tracking silently off
 * (decisions/2026-11-18-analytics-events.md). Nothing else would notice until someone
 * looked at an empty chart. scripts/deploy.mjs runs this on the folder it is about to
 * publish, so no route to a deploy goes round it; it can also be run by hand:
 *
 *   node scripts/check-built-analytics.mjs [folder]
 *
 * It reads the built HTML only. It cannot tell whether PostHog accepts the events; that
 * needs a real browser on the live site, because PostHog drops events from automated
 * browsers.
 *
 * To ship without tracking on purpose: ALLOW_NO_ANALYTICS=1 npm run deploy
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import vm from 'node:vm'

// 404.html only bounces a visitor to a real page (public/404.html) and is not counted
// itself. Every other built page must carry both trackers; a page is never skipped for
// what it does or does not contain.
const NOT_COUNTED = new Set(['404.html'])

const COMMENT = /<!--[\s\S]*?-->/g
// A <template>'s contents are inert: a browser parses them and runs none of it.
const TEMPLATE = /<template\b[\s\S]*?<\/template\s*>/gi
// The script types a browser runs as JavaScript. Anything else (application/json,
// text/plain) is data to it.
const RUNS = new Set(['', 'module', 'text/javascript', 'application/javascript'])
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi
/** One attribute's value from a tag's attribute text, or null. `data-src` is not `src`. */
function attribute(attrs, name) {
  const found = attrs.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:'([^']*)'|"([^"]*)"|([^\\s'">]+))`, 'i'))
  return found ? (found[1] ?? found[2] ?? found[3]) : null
}

const CLOUDFLARE_SRC = 'https://static.cloudflareinsights.com/beacon.min.js'
const CLOUDFLARE_TOKEN = /^[0-9a-f]{32}$/
// A PostHog project key: "phc_" and a run of letters and digits. This is its shape only;
// whether PostHog accepts it can only be seen on the live site.
const REAL_KEY = /^phc_[A-Za-z0-9]{20,}$/

/**
 * The scripts a browser would run. Comments and templates are removed first, and a tag
 * whose type is not JavaScript is left out, so a tracker that is on the page and inert
 * does not count.
 */
function scripts(html) {
  const live = html.replace(COMMENT, '').replace(TEMPLATE, '')
  return [...live.matchAll(SCRIPT)]
    .map(([, attrs, body]) => ({ attrs, body }))
    .filter(({ attrs }) => RUNS.has((attribute(attrs, 'type') ?? '').trim().toLowerCase()))
}

function cloudflareProblem(tags) {
  const beacon = tags.find(({ attrs }) => attribute(attrs, 'src') === CLOUDFLARE_SRC)
  if (!beacon) return 'the Cloudflare Web Analytics script is missing'
  let token
  try {
    token = JSON.parse(attribute(beacon.attrs, 'data-cf-beacon') ?? '').token
  } catch {
    token = undefined
  }
  return typeof token === 'string' && CLOUDFLARE_TOKEN.test(token) ? null : 'the Cloudflare Web Analytics script has no site token'
}

/**
 * Runs the page's PostHog loader the way a browser would, against a stand-in window that
 * records what the loader does, and reports what it set up. Running it, not reading it,
 * is what catches a loader that is present and switched off (no key, or a guard that
 * always returns).
 *
 * The loader is our own inline script from index.html. It runs in a separate, empty
 * context with a time limit: it is given the stand-in window and document and nothing
 * else, so it has no console to print the key to, no process, and no way to fetch. (This
 * keeps an honest mistake contained. It is not a defence against a hostile index.html;
 * whoever can edit that file can already edit this one.)
 */
function runLoader(body, key) {
  const added = []
  const document = {
    createElement: () => ({}),
    getElementsByTagName: () => [{ parentNode: { insertBefore: (el) => added.push(el) } }],
  }
  const window = { document }
  window.window = window
  try {
    // V8 gives every context a console of its own; it is taken away so nothing can be printed.
    vm.runInNewContext(body, { window, document, console: undefined }, { timeout: 2000 })
    const ph = window.posthog
    if (!ph || typeof ph.init !== 'function') return { defined: false }
    // What src/lib/analytics.js does on start: init(key, { api_host }), with the page's
    // own key. The loader then asks for PostHog's library from that host.
    ph.init(key, { api_host: 'https://us.i.posthog.com' })
    const src = added[0]?.src
    return { defined: true, library: typeof src === 'string' ? src : null }
  } catch {
    return { defined: false }
  }
}

function posthogProblem(tags) {
  const inline = tags.filter(({ attrs }) => attribute(attrs, 'src') === null)
  for (const { body } of inline) {
    const keyLine = body.match(/\b(?:var|let|const)\s+key\s*=\s*(?:'([^']*)'|"([^"]*)")/)
    if (!keyLine || !body.includes('posthog')) continue
    const key = keyLine[1] ?? keyLine[2]
    if (key === '' || key.startsWith('%')) return 'the PostHog key was not set when the site was built, so PostHog is off'
    if (!REAL_KEY.test(key)) return 'the PostHog key does not look like a project key (it should start with phc_)'
    const ran = runLoader(body, key)
    if (!ran.defined) return 'the PostHog loader is on the page and does not start'
    if (ran.library !== 'https://us.i.posthog.com/static/array.js') return 'the PostHog loader does not ask for the PostHog library'
    return null
  }
  return 'the PostHog loader is missing'
}

/**
 * What is wrong with one built page's analytics, as a list of plain sentences. Empty
 * means the page will load both trackers. Pure, so it can be tested without a build
 * (scripts/analytics.test.mjs). A message never includes the key.
 */
export function analyticsProblems(html) {
  const tags = scripts(html)
  return [cloudflareProblem(tags), posthogProblem(tags)].filter(Boolean)
}

/** Every .html file under a folder, deepest last. */
function htmlFiles(dir) {
  const found = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) found.push(...htmlFiles(path))
    else if (entry.name.endsWith('.html')) found.push(path)
  }
  return found
}

/**
 * Check every counted page in a build. Returns [{ file, problems }] for the pages with
 * something wrong, and the number of pages looked at.
 */
export function checkBuild(dist) {
  const pages = htmlFiles(dist).filter((file) => !NOT_COUNTED.has(relative(dist, file)))
  const failures = []
  for (const file of pages) {
    const problems = analyticsProblems(readFileSync(file, 'utf8'))
    if (problems.length > 0) failures.push({ file: relative(dist, file), problems })
  }
  return { checked: pages.length, failures }
}

/**
 * The verdict on a build, for scripts/deploy.mjs and the command line: { ok, message }.
 * `allowOff` is the deliberate override (ALLOW_NO_ANALYTICS=1): the problems are still
 * listed, as a warning, and the build is let through.
 */
export function analyticsVerdict(dist, { allowOff = false } = {}) {
  if (!existsSync(dist)) return { ok: false, message: 'Analytics check: no build found. Run `npm run build` first.' }
  const { checked, failures } = checkBuild(dist)
  if (checked === 0) return { ok: false, message: 'Analytics check: the build has no pages to check, which is itself wrong.' }
  if (failures.length === 0) return { ok: true, message: `Analytics check: Cloudflare and PostHog are on all ${checked} built pages.` }

  // Most failures are the same problem on every page, so say each one once.
  const byProblem = new Map()
  for (const { file, problems } of failures) {
    for (const problem of problems) byProblem.set(problem, [...(byProblem.get(problem) ?? []), file])
  }
  const detail = [...byProblem]
    .map(([problem, files]) => {
      const where = files.length === checked ? 'every page' : files.slice(0, 5).join(', ') + (files.length > 5 ? `, and ${files.length - 5} more` : '')
      return `  - ${problem} (${where})`
    })
    .join('\n')

  if (allowOff) {
    return { ok: true, warning: true, message: `\nWARNING: deploying with analytics off or broken, because ALLOW_NO_ANALYTICS=1 is set.\n${detail}\n` }
  }
  return {
    ok: false,
    message:
      `\nDeploy stopped: this build would not count visits.\n${detail}\n\n` +
      'For PostHog: put VITE_POSTHOG_KEY=phc_... in .env.local in this checkout and build again.\n' +
      'See .env.example and decisions/2026-11-18-analytics-events.md.\n' +
      'To ship without tracking on purpose: ALLOW_NO_ANALYTICS=1 npm run deploy\n',
  }
}

function main() {
  const dist = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '../dist')
  const verdict = analyticsVerdict(dist, { allowOff: process.env.ALLOW_NO_ANALYTICS === '1' })
  if (!verdict.ok) {
    console.error(verdict.message)
    process.exit(1)
  }
  ;(verdict.warning ? console.warn : console.log)(verdict.message)
}

// Run only when called as a script, not when the tests or deploy.mjs import the above.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
