// Statehood writing by other people, shown under "Analysis & essays" on /news as cards
// that link out to the original. This site does not copy the text: each card carries the
// title, one line on what the piece is about, the author, where and when it was published,
// and a button that opens the original in a new tab (Andria, 2026-11-30).
//
// A piece whose author has not yet agreed to it being shared is kept in
// readingPending.js, which no page loads, so it is in no page, no sitemap and no built
// file. Moving an entry from there to here is what publishes it. `published` must also be
// `true` for an entry here to show.
//
// Each entry: `slug` (a stable key), `title` and `author` as the source shows them, `dek`
// (one line, ours), `date` (YYYY-MM-DD, as the source shows it), `sourceName` (the
// publication, used on the button: "Read on ..."), `sourceUrl` (the original), `checked`
// (the day the source page was last read).
const ENTRIES = [
  {
    slug: 'republicans-supported-dc-autonomy',
    title: 'Blast From the Past: Republicans Supported Washington, D.C., Autonomy',
    dek: 'A history of Republican support for D.C. voting rights and home rule.',
    author: 'Miriam Edelman',
    date: '2024-06-11',
    sourceName: 'WashingtonDCNow',
    // The site moved from dc-now.org to dcnow.org; the old address forwards here.
    sourceUrl:
      'https://www.dcnow.org/post/blast-from-the-past-republicans-supported-washington-d-c-autonomy',
    checked: '2026-11-30',
    published: true,
  },
]

/** The pieces shown on the site, newest first. */
export const SHARED_WRITING = ENTRIES.filter((e) => e.published === true).sort((a, b) =>
  b.date.localeCompare(a.date),
)

/** Every entry in this file, shown or not. For tests only: pages read SHARED_WRITING. */
export const ALL_SHARED_WRITING = ENTRIES

// Pieces whose full text this site shows at /reading/<slug>, with the author's agreement
// (src/reading/Article.jsx, scripts/import-article.mjs). None at present.
export const READING = []

// Addresses that used to show a full article here and have been shared. Each still gets a
// file in the build and sends its visitor to the cards (scripts/prerender-routes.mjs).
export const RETIRED_READING = ['republicans-supported-dc-autonomy']

/** Where a retired or unknown article address goes: the cards on /news. */
export const SHARED_WRITING_ROUTE = '/news#analysis'

export function readingRoute(slug) {
  return `/reading/${slug}`
}

/** "June 11, 2024" from "2024-06-11". */
export function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  const month = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]
  return `${month} ${d}, ${y}`
}
