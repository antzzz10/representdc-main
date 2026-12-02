# Codex review (medium effort): two more shared writing cards, 2026-12-02

Raw output, with local folder paths shortened. Reviewed on a code-only copy of the changed files.

- **MATERIAL — [reading.js:43](src/data/reading.js:43):** The summary says the slogan has a history *on* D.C.’s flag and quarter. The [original article](https://www.dcnow.org/post/taxation-without-representation-in-d-c) discusses proposals to put it on them; it says the quarter does not include the wording. Readers could come away with a false impression. The summary should distinguish the proposals from the license plates that carry the slogan.

- **NOTE — [shared-writing.test.mjs:43](scripts/eval/shared-writing.test.mjs:43):** The comment says to change the list *only* when an author has agreed. The assertion now also pins display order, so an authorized reorder would require changing it even when no author’s agreement has changed.

**No BLOCKER findings.** The test pins the exact published slugs and their order, and the copied component renders that order directly. The copied files show no other consumer relying on date order, but this is a partial site copy, so I cannot establish that no omitted consumer depends on it.

The new entries’ field formats and unique slugs are consistent with the existing entry. Search results identify the two URLs as the intended articles, although direct page opens failed in the available browser tool. I did not build or run the full test suite; the partial copy lacks files it imports.
