# Codex review (medium effort): shared writing cards, 2026-11-30

Raw output, with local folder paths shortened. Reviewed on a code-only copy of the changed files.

**No BLOCKER findings. Two MATERIAL findings concern gaps in the tests protecting the requested behavior.**

1. **MATERIAL — The tests do not establish that pending or copied content stays out of the build.** [shared-writing.test.mjs:48](scripts/eval/shared-writing.test.mjs:48>) checks a narrow pattern of imports under `src`, but misses other paths such as re-exports, glob imports, copied content elsewhere, and files copied from `public`. The copied-article check only looks for Markdown directly in `src/reading` and images at one expected path. It does not inspect built files. A future leak could therefore pass these tests. In the supplied files, I found no actual import of the pending entry and no article Markdown; the partial copy cannot establish what the complete build contains.

2. **MATERIAL — The redirect and landing behavior are not tested.** [shared-writing.test.mjs:78](scripts/eval/shared-writing.test.mjs:78>) checks constants and metadata, but would still pass if the prerendered file stopped being created, the retired URL entered the sitemap, the React redirect broke, or the hash scroll failed. The code appears to generate both static-host path forms and exclude the retired route from the sitemap; React then navigates to `/news#analysis`. The scroll handlers appear intended to land there and correct for the feed loading, but that interaction was not verified in a browser.

3. **NOTE — The new-tab notice is only explicit to assistive technology.** [SharedWriting.jsx:19](src/components/SharedWriting.jsx:19>) gives the link a descriptive accessible name including the article title and new-tab notice. Sighted users see an external-link icon but no text saying that a new tab opens. The link has a keyboard focus style and the cards use `ul`/`li` markup.

4. **NOTE — The former reading hub is dead code.** [Reading.jsx:16](src/Reading.jsx:16>) is no longer imported by `App.jsx`. The active article renderer remains reachable for the redirect, though its full-article rendering branch currently has no entries.

All eight supplied tests passed. I did not build the partial site, as requested; the copied files also do not let me verify deletion of the original images or inspect the complete repository and build output.
