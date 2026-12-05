- **NOTE — Link overlap:** [post-to-bluesky.mjs:79](scripts/post-to-bluesky.mjs:79) records link spans and filters overlapping tags and mentions. Verified.
- **NOTE — Invalid mentions:** [bluesky-richtext.mjs:54](scripts/lib/bluesky-richtext.mjs:54) returns the whole invalid handle; the posting script stops for the supplied example. Verified locally.
- **NOTE — Only roundups:** [fetch-news.mjs:339](scripts/fetch-news.mjs:339) leaves the summary empty and records the specified decision and reason when summaries are enabled. Verified by code inspection.
- **NOTE — Roundup detection:** [summarize.mjs:70](scripts/news/summarize.mjs:70) applies both thresholds to the “and More” ending. Verified by code inspection.
- **NOTE — Social styles:** [StatehoodPartnerMap.css:202](src/StatehoodPartnerMap.css:202) has greater specificity than the general paragraph rule. Verified by code inspection.

No BLOCKER or MATERIAL findings in the focused recheck. Seven Bluesky tests passed. The news tests could not start because their imported dependencies are absent from the supplied scratchpad, so the roundup paths were not verified end to end.

SHIP