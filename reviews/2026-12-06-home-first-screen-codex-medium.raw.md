**DO NOT SHIP.** The review found four MATERIAL issues affecting the home page’s accuracy or failure handling.

- **MATERIAL — Malformed news JSON can crash the home page.** [homeLatest.js:50](src/lib/homeLatest.js:50) passes `lastUpdated` to `summaryState`, which calls `new Date(lastUpdated)` without checking its type. A JSON value such as `{"toString":null,"valueOf":null}`, alongside a valid article and summary, throws `TypeError: Cannot convert object to primitive value` during render. I reproduced this through `newsCard`; the fetch succeeds, so the hook’s error handler does not catch the render error.

- **MATERIAL — A malformed timestamp can produce a wrong date.** [homeLatest.js:13](src/lib/homeLatest.js:13) accepts any string JavaScript can parse as a date. For example, a fresh feed with `lastUpdated: "2026-12-06"` renders **Dec. 5** in Eastern time, although the file supplies only December 6 and no instant or timezone. Impossible calendar dates can also be normalized into another date. The tests cover unparseable strings, but not these parseable malformed values.

- **MATERIAL — A left-open home page can retain an expired automated summary.** [useNewsFeed.js:10](src/hooks/useNewsFeed.js:10) fetches only on mount, and the home page has no clock-driven re-render. If the tab remains open across the 72-hour cutoff, the summary and its automated label can remain visible indefinitely, even after a later feed withholds or replaces it. The News page explicitly refreshes and advances its clock for this case.

- **MATERIAL — Old Congress figures can be presented as current.** [homeLatest.js:76](src/lib/homeLatest.js:76) accepts a check of any age and labels the tracker count “in this Congress.” The cosponsor check similarly trusts the file’s `current` flag indefinitely. If publication stops across a Congress transition, the old figures remain labeled as current; the displayed “Last checked” omits the year, making an old December date especially easy to mistake for a recent one.

- **NOTE — The statehood-bill fallback link disappears when its data is unavailable.** [Home.jsx:73](src/Home.jsx:73) renders that link only when at least one count passes validation. A failed or incomplete cosponsor fetch therefore removes the destination instead of showing the plain link described in the change’s card rules.

I checked the data-validation paths, markup, responsive CSS, removed-home dependencies, and analytics wiring. The new card property is restricted to the four fixed labels; the tracker link also emits the existing tracker event, as documented, rather than a duplicate `home_card_opened` event. I found no nested links or block elements inside inline elements in the new cards.

The home-card tests passed. The analytics run passed 17 tests and failed one because this code-only copy lacks `index.html`; that failure does not establish a defect in the change. I could not verify the actual browser layout, keyboard focus behavior, live fetches, or PostHog network traffic from the supplied copy.

**DO NOT SHIP**