- **NOTE — [About.jsx:37](<src/About.jsx:37>):** The contributor card labels a generic user icon as “Photo of Miriam Edelman.” Screen reader users will be told a photo exists when it does not. The placeholder can be decorative.

- **NOTE — [shared-writing.test.mjs:55](<scripts/eval/shared-writing.test.mjs:55>):** The new checks validate registry data and Markdown length, but do not exercise the rendered card, article, byline, or generated route file. They could pass if the card linked to the wrong destination or the article failed to render. The named “page title” check also verifies only the description.

The supplied directory is a partial snapshot without the dependencies or build configuration, so I could not run the site or verify its appearance at phone width. By inspection, the article route is expanded by the prerender script, and the absent `sourceUrl` is handled in both the card and byline.

SHIP