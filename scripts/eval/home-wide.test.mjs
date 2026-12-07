// The wide (computer) layout of the home page: the bills that have moved, the split of
// the tracker count, the held-back rotating facts, and the rules that keep the two layouts apart.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { movedMeasures, threatSplit } from '../../src/lib/homeLatest.js'

const NOW = Date.parse('2026-12-06T15:00:00Z')
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')

const passed = [
  { id: 'hr2096', kind: 'measure', number: 'H.R. 2096', title: ' A made-up House bill ', stage: 'passed-house', provisions: 1 },
  { id: 'hr1968-a', kind: 'measure', number: 'H.R. 1968', title: 'A made-up law', stage: 'enacted', provisions: 3 },
  { id: 's900', kind: 'measure', number: 'S. 900', title: 'A made-up Senate bill', stage: 'passed-senate', provisions: 1 },
  { id: 'r1', kind: 'rider', number: 'H.R. 7148', title: 'A made-up rider', stage: 'enacted', provisions: 1 },
  { id: 'hr2096-b', kind: 'measure', number: 'H.R. 2096', title: 'The same bill, a second entry', stage: 'passed-house' },
  { id: 'hr5', kind: 'measure', number: 'H.R. 5', title: 'Passed both', stage: 'passed-both' },
  { id: 'hr6', kind: 'measure', number: 'H.R. 6', title: 'A third', stage: 'passed-house' },
]

test('the list is whole measures at a first-chamber stage, once each, in the tracker\'s order', () => {
  assert.deepEqual(movedMeasures({ passed, progress: { moving: 11 } }), [
    { number: 'H.R. 2096', title: 'A made-up House bill', stage: 'passed-house' },
    { number: 'S. 900', title: 'A made-up Senate bill', stage: 'passed-senate' },
    { number: 'H.R. 6', title: 'A third', stage: 'passed-house' },
  ])
  assert.equal(movedMeasures({ passed, progress: { moving: 11 } }, 2).length, 2)
  // Laws, riders and stages the page has no words for are left out, never mislabelled.
  assert.equal(movedMeasures({ passed, progress: { moving: 11 } }).some((m) => ['H.R. 1968', 'H.R. 7148', 'H.R. 5'].includes(m.number)), false)
})

test('a bill the tracker lists at two different stages is left out of "not law"', () => {
  const at = (number, stage, kind = 'measure') => ({ kind, number, title: `Entry for ${number}`, stage })
  // Passed in one record and law in another, in either order, and as a rider record.
  assert.deepEqual(movedMeasures({ progress: { moving: 11 }, passed: [at('H.R. 1', 'passed-house'), at('H.R. 1', 'enacted')] }), [])
  assert.deepEqual(movedMeasures({ progress: { moving: 11 }, passed: [at('H.R. 1', 'enacted'), at('H.R. 1', 'passed-house')] }), [])
  assert.deepEqual(movedMeasures({ progress: { moving: 11 }, passed: [at('H.R. 1', 'passed-house'), at('H.R. 1', 'enacted', 'rider')] }), [])
  // Two different first-chamber stages for one number: the page cannot say which.
  assert.deepEqual(movedMeasures({ progress: { moving: 11 }, passed: [at('S. 2', 'passed-senate'), at('S. 2', 'passed-house')] }), [])
  // A conflict later in the list than the cut-off still counts.
  const many = [at('H.R. 1', 'passed-house'), at('H.R. 2', 'passed-house'), at('H.R. 3', 'passed-house'), at('H.R. 4', 'passed-house'), at('H.R. 5', 'passed-house'), at('H.R. 2', 'enacted')]
  assert.deepEqual(movedMeasures({ progress: { moving: 11 }, passed: many }).map((m) => m.number), ['H.R. 1', 'H.R. 3', 'H.R. 4', 'H.R. 5'])
  // The same bill written two ways is still one bill.
  assert.deepEqual(movedMeasures({ progress: { moving: 11 }, passed: [at('H.R. 10', 'passed-house'), at('HR 10', 'enacted')] }), [])
  assert.deepEqual(movedMeasures({ progress: { moving: 11 }, passed: [at('h.r.10', 'enacted'), at('H.R. 10', 'passed-house')] }), [])
  // Never more bills than the tracker's own count of measures that cleared a chamber.
  assert.deepEqual(movedMeasures({ passed: many }), [])
  assert.deepEqual(movedMeasures({ progress: { moving: 0 }, passed: many }), [])
  assert.deepEqual(movedMeasures({ progress: { moving: '3' }, passed: many }), [])
  assert.equal(movedMeasures({ progress: { moving: 2 }, passed: many }).length, 2)
  // The same stage twice is one bill, shown once, with a spaced number matched to its twin.
  assert.deepEqual(movedMeasures({ progress: { moving: 11 }, passed: [at(' S. 9 ', 'passed-senate'), at('S. 9', 'passed-senate')] }).length, 1)
})

test('a list that is not the expected shape shows nothing', () => {
  for (const bad of [null, undefined, {}, { passed: 'x' }, { passed: [null, 3, 'x', {}, { kind: 'measure', number: 7, title: 'T', stage: 'passed-house' }, { kind: 'measure', number: 'H.R. 1', title: '', stage: 'passed-house' }, { kind: 'measure', number: ' ', title: 'T', stage: 'passed-house' }] }]) {
    assert.deepEqual(movedMeasures(bad), [])
  }
  // The page has words for exactly the stages the list can return.
  const home = read('src/Home.jsx')
  assert.match(home, /const STAGE_WORDS = \{ 'passed-house': 'Passed House', 'passed-senate': 'Passed Senate' \}/)
  // The hook hands the tracker's list through as an array, or an empty one.
  assert.match(read('src/hooks/useBillStats.js'), /passed: Array\.isArray\(data\.passed\) \? data\.passed : \[\]/)
  // The list shows only beside a count that itself shows.
  assert.match(home, /const moved = threats \? movedMeasures\(stats\) : \[\]/)
})

const stats = { loading: false, error: null, totalBills: 90, lastChecked: '2026-12-06T04:15:59.814Z', progress: { law: 4, moving: 11, movingWhere: 'mixed', notPassed: 75 } }

test('the split is the tracker\'s own three groups, as shares of the count', () => {
  const split = threatSplit(stats, NOW)
  assert.deepEqual(split.segments.map((s) => [s.key, s.count]), [['law', 4], ['moving', 11], ['not-passed', 75]])
  assert.ok(Math.abs(split.segments.reduce((sum, s) => sum + s.share, 0) - 100) < 1e-9)
  assert.deepEqual(split.parts, ['4 are law', '11 cleared at least one chamber and are not law', '75 have not passed either chamber'])
  // An empty group has no segment and no words, and the two lists stay in step.
  const none = threatSplit({ ...stats, totalBills: 86, progress: { law: 0, moving: 11, movingWhere: 'house', notPassed: 75 } }, NOW)
  assert.deepEqual(none.segments.map((s) => s.key), ['moving', 'not-passed'])
  assert.deepEqual(none.parts, ['11 passed the House and await the Senate', '75 have not passed either chamber'])
})

test('no split without a count that would itself show, or when the groups do not add up', () => {
  for (const bad of [
    null, { ...stats, loading: true }, { ...stats, error: 'x' }, { ...stats, progress: null }, { ...stats, totalBills: 0 },
    { ...stats, progress: { law: 4, moving: 11, notPassed: 74 } }, { ...stats, progress: { law: 4, moving: '11', notPassed: 75 } },
    { ...stats, lastChecked: null }, { ...stats, lastChecked: '2026-12-06' }, { ...stats, lastChecked: '2026-10-01T00:00:00Z' }, { ...stats, lastChecked: '2026-12-09T00:00:00Z' },
  ]) assert.equal(threatSplit(bad, NOW), null)
  assert.equal(threatSplit({ ...stats, lastChecked: '2027-01-02T16:00:00Z' }, Date.parse('2027-01-04T15:00:00Z')), null)
})

test('the fact row is held back: the home page does not show it', () => {
  // Andria, 2026-12-07: "hold the fact row back for now". The component is kept, unused.
  const home = read('src/Home.jsx')
  assert.equal(/FactCarousel|data\/myths|facts-slide/.test(home), false)
  const users = ['src/App.jsx', 'src/Home.jsx', 'src/Myths.jsx'].filter((f) => /FactCarousel/.test(read(f)))
  assert.deepEqual(users, [])
})

test('held back: the rotating facts are the myths page\'s own figures, each shown once', () => {
  const myths = read('src/data/myths.jsx')
  const home = read('src/components/FactCarousel.jsx')
  // Every slide comes from the myths data: no figure is typed into the home page.
  assert.match(home, /import \{ ITEMS as MYTHS \} from '\.\.\/data\/myths'/)
  assert.match(home, /const FACT_SLIDES = FACT_SLIDE_IDS\s+\.map\(\(id\) => MYTHS\.find\(\(item\) => item\.id === id\)\)\s+\.filter\(\(item\) => item && item\.fact && item\.q\)/)
  // Each slide named exists on the myths page with a fact, and none is named twice.
  const ids = home.match(/const FACT_SLIDE_IDS = \[([^\]]+)\]/)[1].match(/myth-\d+/g)
  assert.ok(ids.length >= 3 && new Set(ids).size === ids.length)
  for (const id of ids) {
    const at = myths.indexOf(`id: '${id}'`)
    assert.ok(at > 0, `${id} is on the myths page`)
    const next = myths.indexOf("id: 'myth-", at + 1)
    assert.ok(myths.slice(at, next === -1 ? undefined : next).includes('fact: {'), `${id} carries a fact`)
  }
  // The one year added here is the year the myths page gives for that figure.
  assert.match(home, /const FACT_SLIDE_YEAR = \{ 'myth-4': 'Fiscal 2025\.' \}/)
  assert.match(myths.slice(myths.indexOf("id: 'myth-4'"), myths.indexOf("id: 'myth-5'")), /in fiscal 2025/)
  assert.equal(/facts-value">\s*[\d$]/.test(home), false)
  // The myths page still carries facts to show, and each slide links to its answer there.
  assert.ok((myths.match(/fact: \{/g) || []).length >= 5)
  assert.match(home, /<Link className="facts-more" to=\{`\/myths#\$\{slide\.id\}`\}>/)
  // The objection is labelled a myth and comes before the figure, which is labelled a
  // fact: read alone, the figure cannot be taken as support for the objection.
  const band = home.slice(home.indexOf('<div className="facts-slide"'), home.indexOf('</section>', home.indexOf('<div className="facts-slide"')))
  assert.ok(band.indexOf('>Myth<') > 0 && band.indexOf('>Myth<') < band.indexOf('{slide.q}'))
  assert.ok(band.indexOf('{slide.q}') < band.indexOf('>Fact<') && band.indexOf('>Fact<') < band.indexOf('{slide.fact.value}'))
  assert.match(read('src/Myths.jsx'), /id=\{item\.id\}/)
})

test('held back: the rotation can be stopped, holds under the pointer or the keyboard, and respects reduced motion', () => {
  const home = read('src/components/FactCarousel.jsx')
  assert.match(home, /const rotating = playing && !hovered && !reduced && FACT_SLIDES\.length > 1/)
  assert.match(home, /window\.matchMedia\?\.\('\(prefers-reduced-motion: reduce\)'\)/)
  assert.match(home, /aria-label=\{playing \? 'Pause the rotation' : 'Start the rotation'\}/)
  assert.match(home, /aria-label="Previous fact"/)
  assert.match(home, /aria-label="Next fact"/)
  // Moving it by hand stops the rotation; it is announced only when not turning by itself.
  assert.match(home, /const go = \(step\) => \{\s+setPlaying\(false\)/)
  assert.match(home, /aria-live=\{rotating \? 'off' : 'polite'\}/)
  // Keyboard focus arriving on the row stops it until the play button is used.
  assert.match(home, /onFocus=\{\(e\) => \{ if \(!e\.currentTarget\.contains\(e\.relatedTarget\)\) setPlaying\(false\) \}\}/)
  // The pause control comes before the slide and its link in the page's order.
  assert.ok(home.indexOf('<div className="facts-controls">') < home.indexOf('<div className="facts-slide"'))
  // The pause control is the first of the row's controls.
  const controls = home.slice(home.indexOf('<div className="facts-controls">'))
  assert.ok(controls.indexOf('Pause the rotation') < controls.indexOf('Previous fact'))
})

test('one page, two layouts, and no width that shows both or neither', () => {
  const home = read('src/Home.jsx')
  const css = read('src/Home.css')
  assert.match(css, /@media not all and \(min-width: 900px\) \{\s+\.wide-only \{\s+display: none !important;/)
  assert.match(css, /@media \(min-width: 900px\) \{\s+\.narrow-only \{\s+display: none !important;/)
  assert.equal(/@media[^{]*max-width: 899px/.test(css), false)
  // Each thing that exists in both layouts is marked for exactly one of them.
  assert.match(home, /<Paths className="paths wide-only" anchor=\{\{ 'data-anchor': 'picker' \}\} \/>/)
  assert.match(home, /<Paths className="paths narrow-only" anchor=\{\{ id: 'picker' \}\} \/>/)
  // `/#picker` still means the paths, on both layouts, and the id is used once.
  assert.equal((home.match(/id: 'picker'|id="picker"/g) || []).length, 1)
  assert.match(read('src/components/ScrollToTop.jsx'), /found\.find\(\(node\) => node\.getClientRects\(\)\.length > 0\) \|\| found\[0\]/)
  assert.match(home, /<Link className="latest-card narrow-only" to="\/news"/)
  assert.match(home, /<Link className="map-link wide-only" to="\/news"/)
  assert.match(home, /<Link className="latest-row narrow-only" to="\/statehood-bill"/)
  assert.match(home, /<section className="latest-card wide-only" aria-labelledby="statehood-heading">/)
})

test('the wide page reprints no outlet\'s words, and credits its photo', () => {
  const home = read('src/Home.jsx')
  // News on the wide page is a count, a date and a link: no summary text, no headline.
  const link = home.slice(home.indexOf('function NewsLink('), home.indexOf('const STAGE_WORDS'))
  assert.equal(/card\.text|\.title|headline/i.test(link.replace(/\/\/.*$/gm, '').replace(/card\.kind === 'headline'/g, '')), false)
  assert.equal(/newsHeadlines/.test(home), false)
  // The photo's licence asks for its title, photographer, licence and the change made.
  for (const part of ['NEWS_PHOTO.credit.title', 'NEWS_PHOTO.credit.name', 'NEWS_PHOTO.credit.licence', 'NEWS_PHOTO.credit.licenceUrl', 'NEWS_PHOTO.credit.sourceUrl', 'NEWS_PHOTO.credit.changes', 'NEWS_PHOTO.alt']) {
    assert.ok(home.includes(part), `the banner shows ${part}`)
  }
})

test('the statehood sentence is shared with the statehood bill page', () => {
  assert.match(read('src/Home.jsx'), /\{STATEHOOD_BILL_IS\} Cosponsoring is a statement of support, not a vote\./)
  assert.match(read('src/StatehoodBill.jsx'), /const WHAT_IT_IS = STATEHOOD_BILL_IS/)
  assert.match(read('src/data/statehoodBillCopy.js'), /would admit the land outside a shrunken federal district as a state by legislation/)
})
