# Codex review (high effort): newsletter carry-over, 2026-12-02

Raw output, with local folder paths shortened. Reviewed on a code-only copy of the changed files.

**Recommendation: address one MATERIAL finding before relying on carry-over.** The normal single-run path implements the requested fallback, but a concurrent publication can still wipe or restore newsletter items incorrectly.

- **MATERIAL — Carry-over uses a stale feed during push races** — [scripts/fetch-news.mjs:190](scripts/fetch-news.mjs:190). The newsletter list is fixed from the feed read at the start of the run. `publishFeed` re-reads the branch on each attempt, but `composePublication` retains that fixed list. If a failing run reads an empty list, another run publishes new newsletters, and the failing run then publishes or retries, it overwrites the newer list with `[]`. The reverse can restore items a successful run just cleared. The tests exercise selection against a supplied previous list, but do not cover this publication race.

- **NOTE — Source renames lose the association** — [scripts/news/newsletters.mjs:56](scripts/news/newsletters.mjs:56). Carry-over matches the display name exactly. If a source is renamed and its first fetch under the new name fails, its previously published items disappear. Removing a source does clear its items, as expected; reusing a name for a different source would instead associate the old items with it. These identity transitions are untested.

I verified by inspection that carry-over is limited to failed newsletter names, passes `archivable` and the 30-day window before deduplication, and that fresh copies precede carried copies. A successful source with no recent items clears in the ordinary path. The pipeline keeps newsletter items out of the article candidates, archive items, and model inputs. A missing or non-array previous `newsletters` field is treated as empty; invalid JSON in the feed stops publication.

The requested test command **could not run**: this code-only snapshot is missing `scripts/news/closers.mjs`, so module loading failed before any tests executed. The snapshot is also not a Git repository, so its source worktree status could not be verified. No files were edited.
tokens used
