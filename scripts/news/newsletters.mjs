/**
 * Newsletters: a second, separate list on /news (added 2026-11-21).
 *
 * The owner's rule: newsletters carry more opinion than news coverage, so they must not
 * be mixed in with the headlines. They are therefore kept apart all the way through:
 *
 *   - their own feed list (NEWSLETTERS in feeds.mjs), fetched by the same code;
 *   - no model ever sees them: not the relevance filter, not the summary, not the judge;
 *   - they are never in `articles`, so G4's "summary was written from exactly this set"
 *     does not include them, and the page's AI disclosure stays true;
 *   - they are never archived, pending or confirmed (archive.mjs never receives them);
 *   - they do not count toward G5: a working newsletter feed must not make an all-failed
 *     news fetch look like a quiet news day.
 *
 * A newsletter problem never costs the reader the headlines. A bad item is dropped. A
 * newsletter feed that fails in a run keeps the items it had on the published page, still
 * held to the 30-day window and the per-item checks (added 2026-12-02: one 403 from
 * Substack on the GitHub runner emptied the list). A feed that answers and has nothing
 * recent still clears. The failure still goes into feedHealth, so the two-day
 * failing-feed issue covers it.
 *
 * The carry-over comes from the published feed only. Newsletters are never archived (the
 * rule above), so there is no other copy to fall back on, and none is wanted.
 *
 * Pure: no network, no clock.
 */

import { archivable } from './archive.mjs';

export const MAX_NEWSLETTERS = 5;
export const NEWSLETTER_WINDOW_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The `newsletters` array for api/news.json: items from the last 30 days, newest first,
 * at most five overall, in the same four-field shape as `articles`.
 *
 * `archivable` is G4's per-item check (a link that parses as an https URL with a host, a
 * title, a source, a parseable date not in the future beyond tolerance). Here a failing
 * item is left out instead of failing the run, because nothing else depends on this list.
 *
 * Order matters: validate, THEN dedupe. Deduping first let a bad first copy of a link
 * (say, one dated in the future) discard a good later copy of the same link, and then
 * get dropped itself. fetchAllFeeds does not dedupe newsletter items for that reason.
 *
 * `failedSources` names the newsletter sources that failed this run (failedNewsletters
 * below); `previous` is the `newsletters` array on the published feed. Only previous items
 * from a failed source are kept, and they pass the same checks and window as fresh ones,
 * so a feed that stays down loses its items as they age past 30 days.
 */
export function selectNewsletters(items, now, { failedSources = [], previous = [] } = {}) {
  const seen = new Set();
  const failed = new Set(failedSources);
  // Fresh items first, so a fresh copy of a link wins over the carried-over one.
  // The page drops an entry whose fields are not strings, so such an entry is not carried:
  // it could otherwise take a link's place in the dedupe and leave neither copy shown.
  const carried = (Array.isArray(previous) ? previous : []).filter(
    (item) => failed.has(item?.source) && ['title', 'link', 'pubDate', 'source'].every((k) => typeof item[k] === 'string'),
  );
  return [...(Array.isArray(items) ? items : []), ...carried]
    .filter((item) => archivable(item, now))
    .filter((item) => new Date(item.pubDate).getTime() > now - NEWSLETTER_WINDOW_DAYS * DAY_MS)
    .filter((item) => (seen.has(item.link) ? false : seen.add(item.link)))
    .map((item) => ({
      title: item.title,
      link: item.link,
      pubDate: new Date(item.pubDate).toISOString(),
      source: item.source,
    }))
    .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime())
    .slice(0, MAX_NEWSLETTERS);
}

/** The sources of newsletter feeds that did not answer with a usable feed this run. */
export function failedNewsletters(sourceResults) {
  return (Array.isArray(sourceResults) ? sourceResults : [])
    .filter((s) => s?.kind === 'newsletter' && s.status !== 'ok')
    .map((s) => s.source);
}
