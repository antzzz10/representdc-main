# Codex review (high effort): shared writing cards, 2026-11-30

Raw output, with local folder paths shortened. Reviewed on a code-only copy of the changed files.

I found **2 MATERIAL findings and 2 NOTEs**. I found no BLOCKER.

- **MATERIAL — The tests do not establish that the pending piece or copied article text stays out of the build.** [shared-writing.test.mjs](scripts/eval/shared-writing.test.mjs:48) checks certain import statements under `src`, but does not inspect built files or catch every loading path, such as a Vite glob. Its copied-text check only examines Markdown files in `src/reading` and one image directory; copied text elsewhere would pass. A future change could therefore publish the pending data or article text while this suite remains green. I did **not** find an actual exposure in the supplied files, but the partial copy cannot establish the contents of the complete build or public directory.

- **MATERIAL — The redirect test does not test the redirect or section landing.** [shared-writing.test.mjs](scripts/eval/shared-writing.test.mjs:78) checks the target constant and metadata, but neither runs the prerenderer nor verifies its output, sitemap, React navigation, or scrolling. It would also pass if the retired-slug list were emptied. In the supplied code, the prerenderer does create both static path variants and excludes the retired path from the sitemap; React then redirects to `/news#analysis`. The scroll effects appear intended to handle the delayed feed, but their behavior on navigation and feed settlement remains unverified.

- **NOTE — The new-tab notice is only in the accessible name.** [SharedWriting.jsx](src/components/SharedWriting.jsx:19) gives screen-reader users a descriptive link name with the article title and new-tab notice. Sighted users see an external-link icon but no explicit new-tab notice. The card uses list markup and has a visible keyboard-focus rule.

- **NOTE — The unused article renderer and its dependencies remain in the app.** [App.jsx](src/App.jsx:13) still imports the full renderer even though `READING` is empty. Its eager Markdown glob in [Article.jsx](src/reading/Article.jsx:15) also means a Markdown file added there can enter the bundle even without a registry entry. The redirect itself can be retained without retaining the full renderer.

All eight supplied tests passed. I did not build the partial site or verify it in a browser; this folder is not a Git repository, so its Git state could not be checked.

## What was done with these findings

- MATERIAL, tests do not prove pending or copied content stays out of the build: fixed. `scripts/prerender-routes.mjs` now reads every built text file and fails the build if one carries a pending piece's link, title or slug. Proved by loading the pending file from a page: the build failed and so did the import test.
- MATERIAL, redirect and landing not tested: partly fixed. The build now fails if a retired address has no file or is in the sitemap. The redirect and landing on the section were checked in a headless browser at 375px and 1280px on the built site; that walk-through is not part of the test suite.
- NOTE, new-tab notice only in the accessible name: left. The external-link icon is the site's pattern for links that open elsewhere.
- NOTE, unused article renderer and the old reading hub file: left. The renderer is kept for pieces whose authors do agree to a copy; a Markdown file with no registry entry fails the tests. `src/Reading.jsx` was already unused before this change.
