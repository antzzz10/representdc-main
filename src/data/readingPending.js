// Shared writing that is NOT on the site: pieces whose authors have not yet said yes to
// being shared. Nothing under src/ may import this file, so none of it reaches a page or a
// built file (scripts/eval/shared-writing.test.mjs checks both).
//
// To publish one after the author agrees: read the original again, have Andria confirm
// the summary line, then move the entry into ENTRIES in reading.js with `published: true`
// and add its slug to the reviewed list in the test.
export const PENDING_WRITING = [
  {
    slug: 'lets-pick-nits-for-democracy',
    title: "Let's Pick Nits for Democracy",
    dek: 'Why "Washington" takes the blame for what politicians from all fifty states do.',
    author: 'Bruce Levine',
    date: '2026-11-13',
    sourceName: 'Substack',
    sourceUrl: 'https://levineb.substack.com/p/lets-pick-nits-for-democracy',
    checked: '2026-11-30',
  },
]
