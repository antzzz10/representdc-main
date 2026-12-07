// What the two "Latest" cards on the home page show. Pure functions, so the rules can be
// tested without a browser (scripts/eval/home-latest.test.mjs). Same principle as the
// pages these cards point to: a card shows a number or a date only when the file behind
// it arrived and passed that page's own validation, and nothing when it did not.

import { validNewsItems } from '../utils/newsItems.js'
import { summaryState, CLOCK_SKEW_MS } from '../utils/newsSummary.js'
import { headlineNoun, isHeadlineCount, contextParts } from './billProgress.js'
import { isInstant } from '../data/statehoodBill.js'

// A figure from Congress is shown only while its last check is this recent. The tracker
// checks daily and raises its own alarm after three days; past a month the count could
// describe another Congress, and the page should say nothing rather than call it current.
export const FIGURE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

const MAX_ARTICLES_FOR_RULE = 500

// AP-style short months: the card has room for "Dec. 5", not a full date and time.
const MONTHS = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.']

// Only a full ISO instant with an offset counts (the tracker pages' own rule). A date-only
// string parses as UTC midnight and would print the day before in Eastern Time, and a
// non-string could throw inside Date.
function instantMs(value) {
  return isInstant(value) ? new Date(value).getTime() : NaN
}

function etParts(ms) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric' })
    .formatToParts(new Date(ms))
  const part = (type) => parts.find((p) => p.type === type)?.value
  return { year: part('year'), month: Number(part('month')), day: part('day') }
}

/**
 * "Dec. 5" in Eastern Time, or '' for anything that is not a full ISO instant. The year
 * is added ("Dec. 5, 2025") when it is not the year `now` falls in, so an old date is
 * never read as a recent one.
 */
export function shortDateET(instant, now = Date.now()) {
  const ms = instantMs(instant)
  if (!Number.isFinite(ms)) return ''
  const { year, month, day } = etParts(ms)
  if (!MONTHS[month - 1] || !day) return ''
  const short = `${MONTHS[month - 1]} ${day}`
  return year === etParts(now).year ? short : `${short}, ${year}`
}

/**
 * When the Congress sitting at `now` began: noon Eastern on January 3 of the latest
 * odd-numbered year (20th Amendment). A figure checked before that describes the Congress
 * before, so it cannot be shown as "in this Congress". Noon Eastern in January is 17:00 UTC.
 */
export function congressStart(now = Date.now()) {
  const year = new Date(now).getUTCFullYear()
  const start = (y) => Date.UTC(y, 0, 3, 17, 0, 0)
  const odd = year % 2 === 1 ? year : year - 1
  const ms = start(odd) <= now ? start(odd) : start(odd - 2)
  return { ms, number: (new Date(ms).getUTCFullYear() - 1789) / 2 + 1 }
}

/** The oldest of the given instants, or null when there is none. Invalid values are skipped. */
export function oldestInstant(instants) {
  const valid = instants.filter((value) => Number.isFinite(instantMs(value)))
  if (!valid.length) return null
  return valid.reduce((oldest, value) => (instantMs(value) < instantMs(oldest) ? value : oldest))
}

/**
 * The news card.
 *   kind 'summary'   the automated summary, shown under the News page's own rules
 *                    (summaryState: a summary exists, the scan ran within 72 hours, and
 *                    there is a dated headline for it to describe)
 *   kind 'headline'  no summary to show, so the newest headline as its outlet wrote it
 *   kind 'none'      the feed did not load or holds nothing usable: a plain link
 * `date` is when the scan last ran, and is given only for a summary, because the summary
 * is what was written then. `stories` is how many headlines the News page will list.
 */
export function newsCard(feed, now = Date.now()) {
  const articles = validNewsItems(feed?.articles)
  const stories = articles.length
  if (!stories) return { kind: 'none', stories: 0 }
  // The scan stamp is checked here before the News page's rule reads it: that rule hands
  // the value to Date as it comes, and a malformed one must not reach it.
  const lastUpdated = isInstant(feed?.lastUpdated) ? feed.lastUpdated : null
  const summary = typeof feed?.summary === 'string' ? feed.summary : ''
  // The rule only needs to know there is a dated headline; a bounded slice keeps an
  // absurdly long feed from overflowing the spread inside it.
  const { showSummary } = lastUpdated
    ? summaryState({ summary, lastUpdated, articles: articles.slice(0, MAX_ARTICLES_FOR_RULE) }, now)
    : { showSummary: false }
  if (showSummary) {
    return { kind: 'summary', text: summary.trim(), date: shortDateET(lastUpdated, now), stories }
  }
  const [first] = articles
  const source = typeof first.source === 'string' && first.source.trim() !== '' ? first.source.trim() : ''
  return { kind: 'headline', text: first.title.trim(), source, stories }
}

/**
 * Measures that have cleared a chamber and are not law, for the wide layout's bills card:
 * the tracker's own `passed` list, with the number, the tracker's title and the stage.
 * Only plain first-chamber passages of whole measures are listed (not laws, riders or
 * anything whose stage the page has no words for), one per bill number, up to `count`.
 * The tracker publishes no dates here, so this is the tracker's order, not "newest
 * first". Returns [] for anything that is not the expected shape.
 */
export function movedMeasures(stats, count = 4) {
  const list = Array.isArray(stats?.passed) ? stats.passed : []
  // Every record for a bill number is read before any is shown. A number the tracker
  // lists at more than one stage (once as passed, once as law, say) is left out: the
  // heading says "not law", and one record cannot vouch for that against another.
  const byNumber = new Map()
  for (const item of list) {
    if (!item || typeof item.number !== 'string' || item.number.trim() === '') continue
    const number = item.number.trim()
    // "H.R. 10" and "HR 10" are one bill.
    const key = number.toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (!key) continue
    const entry = byNumber.get(key) || { number, first: null, stages: new Set() }
    entry.stages.add(item.stage)
    if (!entry.first && item.kind === 'measure' && typeof item.title === 'string' && item.title.trim() !== '') {
      entry.first = { number, title: item.title.trim(), stage: item.stage }
    }
    byNumber.set(key, entry)
  }
  // The list sits under the tracker's own count of measures that cleared a chamber and
  // are not law. It never names more bills than that count allows.
  const moving = stats?.progress?.moving
  const limit = Number.isSafeInteger(moving) && moving > 0 ? Math.min(count, moving) : 0
  const out = []
  if (limit === 0) return out
  for (const entry of byNumber.values()) {
    if (!entry.first || entry.stages.size !== 1) continue
    if (entry.first.stage !== 'passed-house' && entry.first.stage !== 'passed-senate') continue
    out.push(entry.first)
    if (out.length === limit) break
  }
  return out
}

/**
 * The split of the tracker count for the wide layout: how many are law, have cleared a
 * chamber, and have passed neither, as shares of a bar and in the tracker's own words.
 * Null unless the count itself would show (the same trust rules as congressCard) and
 * the published split adds up to it.
 */
export function threatSplit(stats, now = Date.now()) {
  const ms = instantMs(stats?.lastChecked)
  const trusted = Number.isFinite(ms) && ms <= now + CLOCK_SKEW_MS && now - ms <= FIGURE_MAX_AGE_MS && ms >= congressStart(now).ms
  if (!stats || stats.loading || stats.error || !isHeadlineCount(stats.totalBills) || !trusted) return null
  const p = stats.progress
  if (!p || stats.totalBills === 0) return null
  const counts = [p.law, p.moving, p.notPassed]
  if (!counts.every((n) => Number.isSafeInteger(n) && n >= 0) || counts[0] + counts[1] + counts[2] !== stats.totalBills) return null
  const share = (n) => (n / stats.totalBills) * 100
  return {
    segments: [
      { key: 'law', count: p.law, share: share(p.law) },
      { key: 'moving', count: p.moving, share: share(p.moving) },
      { key: 'not-passed', count: p.notPassed, share: share(p.notPassed) },
    ].filter((seg) => seg.count > 0),
    parts: contextParts(p),
  }
}

/**
 * One chamber's cosponsor count, only for a bill of the sitting Congress, marked current,
 * with a complete, checked list.
 */
function chamberCount(bill, congressNumber) {
  if (!bill || !bill.current || !bill.complete || !bill.checkedAt || bill.congress !== congressNumber) return null
  const count = bill.totals?.cosponsors
  return Number.isInteger(count) && count >= 0 ? { count, checkedAt: bill.checkedAt } : null
}

/**
 * The Congress card.
 *   threats    { count, label } or null: the tracker's headline count, in its own words
 *   statehood  { house, senate } with a count or null each, or null when neither is known
 *   checked    "Dec. 6": when the card's headline figure was last checked. That is the
 *              tracker count when it shows, otherwise the statehood counts; '' when no
 *              figure shows
 *   statehoodChecked  the statehood counts' own date, given only when it differs from
 *              `checked`. The two come from different files and can be checked on
 *              different days; each date is the older of the two chambers' checks, so
 *              neither claims more than its stalest number. One date for the whole card
 *              made a count checked that night read as four days old (2026-12-06)
 * A figure is left out when its check is stamped in the future beyond clock skew, is
 * older than FIGURE_MAX_AGE_MS, or was made before the sitting Congress began.
 */
export function congressCard({ stats, cosponsors }, now = Date.now()) {
  const congress = congressStart(now)
  const trusted = (instant) => {
    const ms = instantMs(instant)
    return Number.isFinite(ms) && ms <= now + CLOCK_SKEW_MS && now - ms <= FIGURE_MAX_AGE_MS && ms >= congress.ms
  }
  const statsReady = stats && !stats.loading && !stats.error && isHeadlineCount(stats.totalBills) && trusted(stats.lastChecked)
  const threats = statsReady
    ? { count: stats.totalBills, label: `${headlineNoun(stats.totalBills)} in this Congress` }
    : null
  const keep = (entry) => (entry && trusted(entry.checkedAt) ? entry : null)
  const house = keep(chamberCount(cosponsors?.house, congress.number))
  const senate = keep(chamberCount(cosponsors?.senate, congress.number))
  const statehood = house || senate ? { house: house?.count ?? null, senate: senate?.count ?? null } : null
  const date = (instant) => (instant ? shortDateET(instant, now) : '')
  const statehoodDate = date(oldestInstant([house?.checkedAt, senate?.checkedAt].filter(Boolean)))
  const checked = threats ? date(stats.lastChecked) : statehoodDate
  return { threats, statehood, checked, statehoodChecked: statehoodDate !== checked ? statehoodDate : '' }
}

/** "209 House cosponsors, 43 Senate cosponsors", with whichever chambers are known. */
export function statehoodLine(statehood) {
  if (!statehood) return []
  const unit = (n) => (n === 1 ? 'cosponsor' : 'cosponsors')
  return [
    statehood.house !== null && { count: statehood.house, label: `House ${unit(statehood.house)}` },
    statehood.senate !== null && { count: statehood.senate, label: `Senate ${unit(statehood.senate)}` },
  ].filter(Boolean)
}
