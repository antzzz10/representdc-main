// Events shown under "Go to an event" on /take-action.
//
// The rule (Andria, 2026-11-29): an event is listed only if it is about statehood or home
// rule on its face. Those words are in its title or its host's description of it, or it is
// about members of Congress who support or oppose D.C. A partner group's other events stay
// off, however much the group supports statehood: a visitor new to the cause would not see
// the link.
//
// So this list is kept by hand, not read from a feed. On 2026-11-29 the one partner with a
// readable feed, Free DC, had 13 upcoming events. Five used "home rule" only in the
// group's standing description of itself, and a word filter cannot tell that from an event
// about home rule.
//
// Each entry: title and host as the host gives them, `date` as YYYY-MM-DD in D.C. time,
// `time` and `place` as the host gives them, `href` the host's own page for the event,
// `hostId` the host's id in statehoodPartners.js, `checked` the day the page was read.
// An event drops off the page the day after its date; nothing needs deleting.
//
// Empty on 2026-11-29. Free DC's January 3, 2027 "Welcome to DC" concert was considered and
// left off: its page addresses the new majority in Congress but names neither statehood
// nor home rule. Andria decides whether an event like that belongs.
export const EVENTS = []

// Partner calendars, shown under the list and on their own when the list is empty, so the
// section is never blank. They list every event the group holds, on any subject.
export const CALENDARS = [
  { hostId: 'lwv-dc', href: 'https://www.lwvdc.org/content.aspx?club_id=263021&page_id=4001' },
  { hostId: 'free-dc', href: 'https://freedcproject.org/events' },
]

/** Today's date in Washington, D.C., as YYYY-MM-DD. */
export function todayInDC(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(now)
}

/** Events on or after today in D.C., soonest first. */
export function upcomingEvents(events = EVENTS, now = new Date()) {
  const today = todayInDC(now)
  return events
    .filter((e) => /^\d{4}-\d{2}-\d{2}$/.test(e.date) && e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
}

/** "Jan 3" from "2027-01-03", with the year when it is not this year in D.C. */
export function shortDate(date, now = new Date()) {
  const [y, m, d] = date.split('-').map(Number)
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]
  return String(y) === todayInDC(now).slice(0, 4) ? `${month} ${d}` : `${month} ${d}, ${y}`
}
