// Shared writing: other people's statehood pieces, shown as cards that link out
// (src/data/reading.js). Run with `npm run test:news`.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  ALL_SHARED_WRITING,
  ESSAY_CARDS,
  READING,
  RETIRED_READING,
  SHARED_WRITING,
  SHARED_WRITING_ROUTE,
  longDate,
  readingRoute,
} from '../../src/data/reading.js'
import { PENDING_WRITING } from '../../src/data/readingPending.js'
import { ROUTE_META } from '../../src/data/routeMeta.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

test('every entry has what a card needs, and a link to the original', () => {
  const slugs = new Set()
  for (const e of [...ALL_SHARED_WRITING, ...PENDING_WRITING]) {
    for (const field of ['slug', 'title', 'dek', 'author', 'sourceName']) {
      assert.ok(typeof e[field] === 'string' && e[field].trim(), `${e.slug}: ${field}`)
    }
    assert.match(e.date, /^\d{4}-\d{2}-\d{2}$/, `${e.slug}: date`)
    assert.match(e.checked, /^\d{4}-\d{2}-\d{2}$/, `${e.slug}: checked`)
    assert.ok(new URL(e.sourceUrl).protocol === 'https:', `${e.slug}: https link`)
    assert.ok(!slugs.has(e.slug), `${e.slug} listed twice`)
    slugs.add(e.slug)
  }
})

test('only pieces marked published are shown', () => {
  assert.deepEqual(
    SHARED_WRITING.map((e) => e.slug).sort(),
    ALL_SHARED_WRITING.filter((e) => e.published === true).map((e) => e.slug).sort(),
  )
})

// Reviewed by hand: add a piece only when its author has said yes, and reorder only on
// Andria's say.
test('the pieces shown are the ones whose authors have agreed', () => {
  // In the order shown: the first piece stays first.
  assert.deepEqual(SHARED_WRITING.map((e) => e.slug), [
    'republicans-supported-dc-autonomy',
    'home-rule-and-statehood',
    'taxation-without-representation-in-dc',
  ])
})

test('a piece this site publishes has its text, a page title and no outside link', () => {
  const shared = new Set(ALL_SHARED_WRITING.map((e) => e.slug))
  for (const e of READING) {
    for (const field of ['slug', 'title', 'dek', 'author']) {
      assert.ok(typeof e[field] === 'string' && e[field].trim(), `${e.slug}: ${field}`)
    }
    assert.match(e.date, /^\d{4}-\d{2}-\d{2}$/, `${e.slug}: date`)
    assert.ok(!shared.has(e.slug), `${e.slug} is both published here and linked out`)
    const body = readFileSync(join(ROOT, 'src/reading', `${e.slug}.md`), 'utf8')
    assert.ok(body.trim().length > 200, `${e.slug}: text is missing`)
    assert.equal(ROUTE_META[readingRoute(e.slug)].description, e.dek)
    assert.ok(ROUTE_META[readingRoute(e.slug)].title.startsWith(e.title), `${e.slug}: page title`)
    // Written for this site, or credited to where it first ran: never half of each.
    assert.equal(Boolean(e.sourceUrl), Boolean(e.sourceName), `${e.slug}: source`)
  }
})

// The links the author put in the piece, in order. Converting a Word file by hand keeps
// the words and silently drops the links (2026-12-19: all five of these were lost), and
// the original is a private file no test can read. So the list is written down here.
const AUTHOR_LINKS = {
  'if-you-lived-in-washington-dc': [
    'https://eventsdc.com/dc-neighborhood-heritage-trails',
    'https://www.nps.gov/nama/planyourvisit/titanic.htm',
    'https://www.dc-now.org/post/non-d-c-residents-are-especially-needed-for-d-c-statehood',
    'https://nebraskaexaminer.com/2023/05/30/nebraska-lawmakers-introduce-resolution-to-encourage-washington-d-c-statehood/',
    'https://nebraskaexaminer.com/2023/05/30/nebraska-lawmakers-introduce-resolution-to-encourage-washington-d-c-statehood/',
  ],
}

test("a piece this site publishes carries its author's links", () => {
  for (const e of READING) {
    // Every piece is listed, so a new one cannot go live before its links are counted.
    assert.ok(Array.isArray(AUTHOR_LINKS[e.slug]), `${e.slug}: list its links in AUTHOR_LINKS`)
    const body = readFileSync(join(ROOT, 'src/reading', `${e.slug}.md`), 'utf8')
    const links = [...body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1])
    assert.deepEqual(links, AUTHOR_LINKS[e.slug], `${e.slug}: links`)
  }
})

// Reviewed by hand, like the list above: reorder only on Andria's say.
test('the cards show our own pieces first, then the shared ones', () => {
  assert.deepEqual(ESSAY_CARDS.map((e) => e.slug), [
    'if-you-lived-in-washington-dc',
    'republicans-supported-dc-autonomy',
    'home-rule-and-statehood',
    'taxation-without-representation-in-dc',
  ])
  assert.equal(new Set(ESSAY_CARDS.map((e) => e.slug)).size, ESSAY_CARDS.length)
})

test('a piece waiting for its author is in no page and no file a page loads', () => {
  const shown = new Set(SHARED_WRITING.map((e) => e.slug))
  const shownUrls = new Set(SHARED_WRITING.map((e) => e.sourceUrl))
  for (const e of PENDING_WRITING) {
    assert.equal(e.published, undefined, `${e.slug}: pending entries carry no published flag`)
    assert.ok(!shown.has(e.slug) && !shownUrls.has(e.sourceUrl), `${e.slug} is shown`)
  }
  const walk = (dir) =>
    readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((f) =>
      f.isDirectory() ? walk(join(dir, f.name)) : [join(dir, f.name)],
    )
  for (const file of walk('src')) {
    if (!/\.(jsx?|mjs)$/.test(file) || file.endsWith('readingPending.js')) continue
    // An import or a dynamic import; a comment that names the file is fine.
    assert.doesNotMatch(readFileSync(join(ROOT, file), 'utf8'), /(from|import)\s*\(?\s*['"`][^'"`]*readingPending/, `${file} loads readingPending.js`)
  }
})

test('no text is copied here for a piece that links out', () => {
  const hosted = new Set(READING.map((e) => e.slug))
  const bodies = readdirSync(join(ROOT, 'src/reading')).filter((f) => f.endsWith('.md'))
  for (const file of bodies) {
    assert.ok(hosted.has(file.replace(/\.md$/, '')), `src/reading/${file} is a copied article with no READING entry`)
  }
  for (const e of ALL_SHARED_WRITING) {
    if (hosted.has(e.slug)) continue
    assert.ok(!existsSync(join(ROOT, 'public/reading-assets', e.slug)), `${e.slug}: copied images remain`)
  }
})

test('a retired article address goes to the cards and has no page of its own', () => {
  assert.equal(SHARED_WRITING_ROUTE, '/news#analysis')
  for (const slug of RETIRED_READING) {
    assert.ok(!READING.some((e) => e.slug === slug), `${slug} is both current and retired`)
    assert.equal(ROUTE_META[readingRoute(slug)], undefined)
  }
  assert.ok(ROUTE_META['/news'])
})

test('the card opens the original in a new tab and names itself', () => {
  const src = readFileSync(join(ROOT, 'src/components/SharedWriting.jsx'), 'utf8')
  assert.match(src, /target="_blank"/)
  assert.match(src, /rel="noopener"/)
  assert.match(src, /aria-label=\{`Read on \$\{piece\.sourceName\}: \$\{piece\.title\} \(opens in a new tab\)`\}/)
})

test('dates read as the source shows them', () => {
  assert.equal(longDate('2024-06-11'), 'June 11, 2024')
  assert.equal(longDate('2026-11-13'), 'November 13, 2026')
})
