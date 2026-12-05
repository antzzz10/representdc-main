- **MATERIAL — Overlapping facets:** [post-to-bluesky.mjs](scripts/post-to-bluesky.mjs:113) adds tags and mentions without excluding link spans. For example, `https://example.com/(#tag)` creates both a link facet and a tag facet over part of the link; `https://example.com/(@user.bsky.social)` does the same for a mention and can notify an unintended account. Exclude detected link spans before resolving or adding facets.

- **MATERIAL — Ordinary headlines can be discarded:** [summarize.mjs](scripts/news/summarize.mjs:69) treats every title ending `, and more` as a roundup. A single-topic explainer such as “DC Statehood: Congress, Home Rule, and More” is therefore excluded before the relevance model sees it and may never reach the page.

- **MATERIAL — All-roundup fallback restores the problematic input:** [fetch-news.mjs](scripts/fetch-news.mjs:346) sends the original articles to both models when every displayed article is a roundup. An archived roundup can therefore produce the clause-blending failure this change intends to prevent. Withhold the summary when the filtered list is empty.

- **NOTE — Mention detection accepts partial handles:** [bluesky-richtext.mjs](scripts/lib/bluesky-richtext.mjs:50) reads `@foo.bsky.social_bad` as `@foo.bsky.social`. If that prefix resolves, the post can notify the wrong account instead of rejecting the malformed mention.

- **NOTE — Social-link spacing is overridden:** [StatehoodPartnerMap.css](src/StatehoodPartnerMap.css:245) overrides the new social paragraph’s margin, font size and line height through a more specific selector, removing its intended gap below “Visit site.”

The five Bluesky helper tests pass. The supplied snapshot lacks unchanged pipeline dependencies, so I could not execute the full news pipeline or verify its saved-summary implementation end to end.

**DO NOT SHIP**