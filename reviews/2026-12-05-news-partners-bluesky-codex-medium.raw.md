- **MATERIAL — Overlapping facets can be posted.** [post-to-bluesky.mjs:113](scripts/post-to-bluesky.mjs:113) adds tag and mention facets without checking the link spans. For example, `https://example.org/(#statehood)` produces both a link facet and a tag facet inside it; a URL containing `(@foo.bsky.social)` similarly produces a mention and may notify that account.

- **MATERIAL — A partial handle can notify the wrong account.** [bluesky-richtext.mjs:50](scripts/lib/bluesky-richtext.mjs:50) has no ending boundary. `@foo.bsky.social_invalid` is treated as `@foo.bsky.social`; if that prefix resolves, the script posts and mentions it instead of stopping on the invalid handle.

- **MATERIAL — The roundup exclusion is bypassed when every displayed article is a roundup.** [fetch-news.mjs:346](scripts/fetch-news.mjs:346) falls back to the full list, sending the problematic headlines to both writer and judge. This restores the blending risk the change is intended to prevent.

- **NOTE — The roundup rule can discard ordinary headlines.** [summarize.mjs:69](scripts/news/summarize.mjs:69) treats any title ending in `, and More` as a roundup, including a single-topic headline such as “D.C. Needs Housing, and More.” It is excluded from relevance filtering as well as summaries.

The nine focused Bluesky and partner-data tests passed. The snapshot lacks dependencies and untouched news modules needed to run the full news suite.

**DO NOT SHIP**