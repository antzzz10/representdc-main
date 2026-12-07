**DO NOT SHIP:** I found two MATERIAL issues and one NOTE.

- **MATERIAL — Old figures can be called current after a new Congress starts.** [homeLatest.js](src/lib/homeLatest.js:104) checks the age of the tracker count, but not which Congress it describes. For example, on January 3, 2027, a January 2 check from the outgoing Congress still displays as “threats … in this Congress.” The same age-only issue can affect cosponsor records marked current in the last fetched file. I reproduced the tracker-count case.

- **MATERIAL — An older refresh can restore a withheld summary.** [useNewsFeed.js](src/hooks/useNewsFeed.js:14) starts a request every ten minutes without preventing overlap or ordering responses. If an older request stalls, a later request returns a feed with no summary, and then the older request completes, it replaces the newer feed and restores the withdrawn summary. It can remain until another successful refresh or the 72-hour cutoff.

- **NOTE — A sufficiently large malformed feed can still throw during render.** [homeLatest.js](src/lib/homeLatest.js:73) passes all valid articles to `summaryState`, whose `Math.max(...times)` exceeds the JavaScript argument limit for a large enough array. I reproduced a `RangeError` with 150,000 dated, valid-shaped articles. This is an unusually large feed, but it takes down the home render.

The 13 focused tests pass. I verified that malformed `lastUpdated` and `summary` values fall back safely on the home card; date-only, offset-free and impossible scan/check timestamps are rejected; a failed refresh retains the last good feed while clock ticks re-evaluate its age; and a successful later feed without a summary replaces it, subject to the overlapping-request issue above. The statehood-bill link is unconditional.

At the exact **30-day** boundary a figure remains visible; one millisecond older it is hidden. The year changes according to Eastern Time at midnight, including across New Year. The tests check near the age boundary and a New Year example, but do not exercise refresh ordering or the large-feed failure.

I inspected the hook and rendering paths but did not run a browser or simulated timer test. This code-only copy has no Git repository or installed application dependencies, so I could not verify Git state or a full app build.

DO NOT SHIP