// Statehood writing by other people, shown under "Analysis & essays" on /news as cards
// that link out to the original. This site does not copy the text of these (the pieces it
// publishes in full, with the author's yes, are in READING below): each card carries the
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
  {
    slug: 'home-rule-and-statehood',
    title: 'Home Rule and Statehood',
    dek: 'How limited home rule differs from statehood.',
    author: 'Miriam Edelman',
    date: '2026-06-30',
    sourceName: 'WashingtonDCNow',
    sourceUrl: 'https://www.dcnow.org/post/home-rule-and-statehood',
    checked: '2026-12-02',
    published: true,
  },
  {
    slug: 'taxation-without-representation-in-dc',
    title: 'Taxation Without Representation in D.C.',
    dek: 'The history of the "taxation without representation" slogan in D.C.',
    author: 'Miriam Edelman',
    date: '2026-08-04',
    sourceName: 'WashingtonDCNow',
    sourceUrl: 'https://www.dcnow.org/post/taxation-without-representation-in-d-c',
    checked: '2026-12-02',
    published: true,
  },
]

/** The pieces shown on the site, in the order listed above (Andria, 2026-12-02: the first
 *  piece stays first when others are added). */
export const SHARED_WRITING = ENTRIES.filter((e) => e.published === true)

/** Every entry in this file, shown or not. For tests only: pages read SHARED_WRITING. */
export const ALL_SHARED_WRITING = ENTRIES

// Pieces whose full text this site shows at /reading/<slug>, with the author's agreement
// (src/reading/Article.jsx). The text is in src/reading/<slug>.md, as the author wrote it:
// we add paragraph breaks and change no words. `contributor: true` marks a contributing
// writer (listed on /about); a piece written for this site has no `sourceUrl`.
export const READING = [
  {
    slug: 'if-you-lived-in-washington-dc',
    title: 'If You Lived in Washington, D.C.',
    dek: 'For people who used to live in D.C.: what you remember, and what you can still do.',
    author: 'Miriam Edelman',
    date: '2026-12-16',
    contributor: true,
  },
]

/** The cards under "Analysis & essays", in the order shown: the pieces this site
 *  publishes come first, newest at the top (Andria, 2026-12-16: "her most recent is
 *  first"), then the shared pieces in their own order. */
export const ESSAY_CARDS = [...READING, ...SHARED_WRITING]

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
