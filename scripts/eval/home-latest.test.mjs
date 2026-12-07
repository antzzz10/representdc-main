// The rules behind the home page's two "Latest" cards (src/lib/homeLatest.js): what each
// shows, and that neither shows a number or a date the files behind it do not support.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { shortDateET, oldestInstant, newsCard, congressCard, statehoodLine, congressStart, FIGURE_MAX_AGE_MS } from '../../src/lib/homeLatest.js'

const NOW = Date.parse('2026-12-06T15:00:00Z')
const article = (title, pubDate, source = 'Example Gazette') => ({
  title, link: `https://example.org/${encodeURIComponent(title)}`, source, pubDate,
})

test('short dates are Eastern Time and AP style', () => {
  assert.equal(shortDateET('2026-12-06T00:14:52.391Z', NOW), 'Dec. 5') // 7:14 PM ET the day before
  assert.equal(shortDateET('2026-05-01T16:00:00Z', NOW), 'May 1')
  assert.equal(shortDateET('2026-09-30T16:00:00Z', NOW), 'Sept. 30')
  // Another year is named, judged in Eastern Time: 03:00Z on Jan. 1 is still Dec. 31 there.
  assert.equal(shortDateET('2025-12-03T16:00:00Z', NOW), 'Dec. 3, 2025')
  assert.equal(shortDateET('2027-01-01T03:00:00Z', NOW), 'Dec. 31')
  // Only a full instant with an offset: a date-only string would print the day before,
  // an impossible date would roll over, and an object could throw inside Date.
  for (const bad of [null, undefined, '', 'yesterday', 3, {}, '2026-12-06', '2026-12-06T10:00:00', '2026-02-30T10:00:00Z', 'December 6, 2026', { toString: null, valueOf: null }, ['2026-12-06T10:00:00Z']]) {
    assert.equal(shortDateET(bad, NOW), '')
  }
})

test('a malformed scan stamp or summary never throws and never shows a summary', () => {
  const articles = [article('A made-up headline', '2026-12-05T11:00:00Z')]
  for (const lastUpdated of [{ toString: null, valueOf: null }, '2026-12-06', 20261206, null, ['2026-12-06T00:14:52Z'], '2026-02-30T10:00:00Z']) {
    const card = newsCard({ summary: 'A made-up summary.', lastUpdated, articles }, NOW)
    assert.equal(card.kind, 'headline')
    assert.equal('date' in card, false)
  }
  for (const summary of [{ trim: null }, 7, ['text'], null]) {
    assert.equal(newsCard({ summary, lastUpdated: '2026-12-06T00:14:52Z', articles }, NOW).kind, 'headline')
  }
})

test('a summary drops off when the page is read 72 hours after the scan', () => {
  const feed = { summary: 'A made-up summary.', lastUpdated: '2026-12-06T00:14:52Z', articles: [article('One', '2026-12-05T11:00:00Z')] }
  assert.equal(newsCard(feed, Date.parse('2026-12-08T23:00:00Z')).kind, 'summary')
  assert.equal(newsCard(feed, Date.parse('2026-12-09T00:14:53Z')).kind, 'headline')
})

test('a figure whose check is over a month old is left out, and an older year is named', () => {
  const justInside = NOW - FIGURE_MAX_AGE_MS + 60_000
  const justOutside = NOW - FIGURE_MAX_AGE_MS - 60_000
  const at = (ms) => new Date(ms).toISOString()
  assert.equal(congressCard({ stats: { ...stats, lastChecked: at(justInside) }, cosponsors: null }, NOW).threats.count, 90)
  assert.deepEqual(congressCard({ stats: { ...stats, lastChecked: at(justOutside) }, cosponsors: { house: bill(209, at(justOutside)), senate: bill(43, at(justOutside)) } }, NOW),
    { threats: null, statehood: null, checked: '', statehoodChecked: '' })
  // A stale cosponsor file does not take a fresh tracker count down with it.
  const mixed = congressCard({ stats, cosponsors: { house: bill(209, '2024-12-03T16:00:00Z'), senate: bill(43, '2026-12-03T16:23:04Z') } }, NOW)
  assert.deepEqual(mixed.statehood, { house: null, senate: 43 })
  // Read early in a new year, a December check carries its year.
  const january = Date.parse('2027-01-02T15:00:00Z')
  assert.equal(congressCard({ stats, cosponsors: null }, january).checked, 'Dec. 3, 2026')
  for (const lastChecked of ['2026-12-03', { toString: null, valueOf: null }, 5]) {
    assert.equal(congressCard({ stats: { ...stats, lastChecked }, cosponsors: null }, NOW).threats, null)
  }
})

test('the oldest instant wins, and invalid ones are skipped', () => {
  assert.equal(oldestInstant(['2026-12-03T16:26:00Z', '2026-12-03T16:22:00Z', 'nonsense', null]), '2026-12-03T16:22:00Z')
  assert.equal(oldestInstant([null, 'nonsense']), null)
})

test('a fresh summary shows as the automated summary, with its date and story count', () => {
  const feed = {
    summary: '  A made-up summary.  ',
    lastUpdated: '2026-12-06T00:14:52Z',
    articles: [article('One', '2026-12-05T11:00:00Z'), article('Two', '2026-12-04T11:00:00Z'), null, { title: 3 }],
  }
  assert.deepEqual(newsCard(feed, NOW), { kind: 'summary', text: 'A made-up summary.', date: 'Dec. 5', stories: 2 })
})

test('a stale or missing summary falls back to the newest headline, with no date', () => {
  const articles = [article('Newest made-up headline', '2026-12-05T11:00:00Z'), article('Older', '2026-12-01T11:00:00Z')]
  const stale = newsCard({ summary: 'Old summary', lastUpdated: '2026-12-01T00:00:00Z', articles }, NOW)
  assert.deepEqual(stale, { kind: 'headline', text: 'Newest made-up headline', source: 'Example Gazette', stories: 2 })
  const none = newsCard({ summary: '', lastUpdated: '2026-12-06T00:14:52Z', articles }, NOW)
  assert.equal(none.kind, 'headline')
  const future = newsCard({ summary: 'From the future', lastUpdated: '2026-12-07T15:00:00Z', articles }, NOW)
  assert.equal(future.kind, 'headline')
  assert.equal(newsCard({ summary: 'x', lastUpdated: '2026-12-06T00:14:52Z', articles: [article('No source', '2026-12-05T11:00:00Z', null)] }, NOW).kind, 'summary')
})

test('no usable feed means a plain link and nothing else', () => {
  for (const feed of [null, undefined, {}, { articles: 'no' }, { summary: 'Only a summary', lastUpdated: '2026-12-06T00:14:52Z', articles: [] }]) {
    assert.deepEqual(newsCard(feed, NOW), { kind: 'none', stories: 0 })
  }
})

const stats = { loading: false, error: null, totalBills: 90, lastChecked: '2026-12-03T16:26:16.999Z' }
const bill = (count, checkedAt, extra = {}) => ({ congress: 119, current: true, complete: true, checkedAt, totals: { cosponsors: count }, ...extra })
const cosponsors = { house: bill(209, '2026-12-03T16:22:30.018Z'), senate: bill(43, '2026-12-03T16:23:04.124Z') }

test('the Congress card shows the tracker count, both chambers and the oldest check', () => {
  const card = congressCard({ stats, cosponsors }, NOW)
  assert.deepEqual(card, {
    threats: { count: 90, label: 'threats to D.C. home rule in this Congress' },
    statehood: { house: 209, senate: 43 },
    checked: 'Dec. 3',
    statehoodChecked: '',
  })
  assert.deepEqual(statehoodLine(card.statehood), [
    { count: 209, label: 'House cosponsors' },
    { count: 43, label: 'Senate cosponsors' },
  ])
  // A staler cosponsor check dates the statehood line, not the tracker count beside it.
  const older = congressCard({ stats, cosponsors: { ...cosponsors, senate: bill(43, '2026-11-30T16:00:00Z') } }, NOW)
  assert.deepEqual([older.checked, older.statehoodChecked], ['Dec. 3', 'Nov. 30'])
  // The 2026-12-06 case: the count checked tonight, the cosponsor lists three days before.
  const tonight = congressCard({ stats: { ...stats, lastChecked: '2026-12-06T14:00:00Z' }, cosponsors }, NOW)
  assert.deepEqual([tonight.checked, tonight.statehoodChecked], ['Dec. 6', 'Dec. 3'])
  // Checked the same day at different times: one date, said once.
  const sameDay = congressCard({ stats, cosponsors: { house: bill(209, '2026-12-03T05:30:00Z'), senate: bill(43, '2026-12-03T23:00:00Z') } }, NOW)
  assert.deepEqual([sameDay.checked, sameDay.statehoodChecked], ['Dec. 3', ''])
  // The fresher of the two is the cosponsor lists: each still shows its own date.
  const reverse = congressCard({ stats, cosponsors: { house: bill(209, '2026-12-05T16:00:00Z'), senate: bill(43, '2026-12-05T16:01:00Z') } }, NOW)
  assert.deepEqual([reverse.checked, reverse.statehoodChecked], ['Dec. 3', 'Dec. 5'])
})

test('one threat and one cosponsor are singular', () => {
  const card = congressCard({ stats: { ...stats, totalBills: 1 }, cosponsors: { house: bill(1, stats.lastChecked), senate: null } }, NOW)
  assert.equal(card.threats.label, 'threat to D.C. home rule in this Congress')
  assert.deepEqual(statehoodLine(card.statehood), [{ count: 1, label: 'House cosponsor' }])
})

test('a figure whose file is missing, unfinished or not current is left out', () => {
  const noStats = congressCard({ stats: { ...stats, loading: true }, cosponsors }, NOW)
  assert.equal(noStats.threats, null)
  // With no tracker count, the statehood counts are the card's figure and its date.
  assert.deepEqual([noStats.checked, noStats.statehoodChecked], ['Dec. 3', ''])
  for (const bad of [{ ...stats, error: 'x' }, { ...stats, totalBills: null }, { ...stats, lastChecked: null }, { ...stats, lastChecked: '2026-12-07T16:00:00Z' }]) {
    assert.equal(congressCard({ stats: bad, cosponsors: null }, NOW).threats, null)
  }
  const partial = congressCard({
    stats,
    cosponsors: { house: bill(209, stats.lastChecked, { complete: false, checkedAt: null }), senate: bill(43, stats.lastChecked, { current: false }) },
  }, NOW)
  assert.equal(partial.statehood, null)
  const houseOnly = congressCard({ stats, cosponsors: { house: bill(209, stats.lastChecked), senate: null } }, NOW)
  assert.deepEqual(houseOnly.statehood, { house: 209, senate: null })
  assert.deepEqual(statehoodLine(houseOnly.statehood), [{ count: 209, label: 'House cosponsors' }])
  const nothing = congressCard({ stats: null, cosponsors: null }, NOW)
  assert.deepEqual(nothing, { threats: null, statehood: null, checked: '', statehoodChecked: '' })
  assert.deepEqual(statehoodLine(null), [])
})

test('the sitting Congress is worked out from the date', () => {
  assert.deepEqual(congressStart(NOW), { ms: Date.parse('2025-01-03T17:00:00Z'), number: 119 })
  assert.equal(congressStart(Date.parse('2027-01-03T16:59:59Z')).number, 119)
  assert.equal(congressStart(Date.parse('2027-01-03T17:00:00Z')).number, 120)
  assert.equal(congressStart(Date.parse('2028-06-01T00:00:00Z')).number, 120)
  assert.equal(congressStart(Date.parse('2025-01-01T00:00:00Z')).number, 118)
})

test('figures from the Congress before are not shown as this Congress', () => {
  const newCongress = Date.parse('2027-01-04T15:00:00Z')
  const oldCheck = '2027-01-02T16:00:00Z' // two days old, but the 119th Congress
  const old = congressCard({ stats: { ...stats, lastChecked: oldCheck }, cosponsors: { house: bill(209, oldCheck), senate: bill(43, oldCheck) } }, newCongress)
  assert.deepEqual(old, { threats: null, statehood: null, checked: '', statehoodChecked: '' })
  // A fresh check in the new Congress shows, but a bill still numbered for the old one does not.
  const fresh = '2027-01-04T12:00:00Z'
  const next = congressCard({ stats: { ...stats, totalBills: 3, lastChecked: fresh }, cosponsors: { house: bill(40, fresh, { congress: 120 }), senate: bill(43, fresh) } }, newCongress)
  assert.equal(next.threats.count, 3)
  assert.deepEqual(next.statehood, { house: 40, senate: null })
  assert.equal(congressCard({ stats, cosponsors: { house: bill(209, stats.lastChecked, { congress: '119' }), senate: null } }, NOW).statehood, null)
})

test('a very long feed does not throw', () => {
  const articles = Array.from({ length: 150000 }, (_, i) => ({ title: `Made-up ${i}`, link: `https://example.org/${i}`, pubDate: '2026-12-05T11:00:00Z' }))
  assert.equal(newsCard({ summary: 'A made-up summary.', lastUpdated: '2026-12-06T00:14:52Z', articles }, NOW).kind, 'summary')
})

test('a slow old request cannot overwrite a newer answer', () => {
  const hook = readFileSync(new URL('../../src/hooks/useNewsFeed.js', import.meta.url), 'utf8')
  assert.match(hook, /const mine = \+\+sent/)
  assert.match(hook, /const current = \(\) => !cancelled && mine > applied/)
  assert.match(hook, /if \(!current\(\)\) return\s+applied = mine/)
})

test('the home page prints the statehood counts\' own date only when it differs', () => {
  const home = readFileSync(new URL('../../src/Home.jsx', import.meta.url), 'utf8')
  assert.match(home, /counts\.length > 0 && statehoodChecked && <span className="latest-row-date"> · checked \{statehoodChecked\}<\/span>/)
  assert.match(home, /\{checked && <span className="latest-date">Last checked \{checked\}<\/span>\}/)
})

test('the statehood bill link is always there, with or without counts', () => {
  const home = readFileSync(new URL('../../src/Home.jsx', import.meta.url), 'utf8')
  assert.match(home, /counts\.length > 0 \? 'Statehood bill: ' : 'The statehood bill and who has signed on'/)
  assert.equal(/counts\.length > 0 && \(\s*<Link className="latest-row"/.test(home), false)
})

test('the home page marks the summary as automated, and so does the News page', () => {
  const home = readFileSync(new URL('../../src/Home.jsx', import.meta.url), 'utf8')
  assert.match(home, /card\.kind === 'summary' \? 'D\.C\. news · Automated summary' : 'D\.C\. news'/)
  const news = readFileSync(new URL('../../src/NewsAndAnalysis.jsx', import.meta.url), 'utf8')
  assert.match(news, /Automated summary of the headlines below\./)
})
