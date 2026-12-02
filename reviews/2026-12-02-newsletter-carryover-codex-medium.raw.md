# Codex review (medium effort): newsletter carry-over, 2026-12-02

Raw output, with local folder paths shortened. Reviewed on a code-only copy of the changed files.

**Recommendation: address two MATERIAL findings before relying on the carryover.** I found no BLOCKERs.

- **MATERIAL — A concurrent publish can still wipe or restore newsletter items.** [scripts/fetch-news.mjs:188](scripts/fetch-news.mjs:188) selects the list from the feed read at the start of the run. Although `publishFeed` re-reads the branch on each attempt, `composePublication` retains that fixed list. If another writer publishes newer newsletter items after the initial read, a failed-source run can overwrite them with the older list—or with `[]`. Conversely, it can restore items another writer cleared. Recompute failed-source carryover against the current feed on each publish attempt, and test both an intervening update and a rejected-push retry.

- **MATERIAL — A broken feed with unreadable entries is treated as a successful empty feed.** [scripts/news/feeds.mjs:342](scripts/news/feeds.mjs:342) counts entry blocks but returns `no-items` when none parse; [line 426](scripts/news/feeds.mjs:426) converts that to `ok`. For example, a complete RSS response containing entries that lack usable titles or links clears the previous list instead of carrying it over. Distinguish zero entries from entries that cannot be parsed, and test both cases.

- **NOTE — Malformed previous titles can defeat deduplication.** [scripts/news/newsletters.mjs:58](scripts/news/newsletters.mjs:58) uses `archivable`, which accepts any truthy title, including an object. Such an item can claim a link before a valid duplicate is considered; the page then rejects the malformed item, leaving neither visible. Test malformed field types and duplicates in the previous list.

- **NOTE — Source identity depends on the display name.** [scripts/news/newsletters.mjs:56](scripts/news/newsletters.mjs:56) matches the old item’s `source` exactly to the current failed source name. Removing a source correctly stops carryover, but renaming one while it is failing also drops its previously published items. A rename needs an explicit migration or a stable source identifier if preservation across renames is required.

I traced the successful-empty and 403 paths, the 30-day and per-item checks, deduplication order, publication retries, and the separation between newsletter items and news candidates. In the supplied code, newsletter items are passed separately to the payload; they do not enter the archive, article list, relevance filter, summary, or judge.

The requested test command **did not run**: this code-only copy lacks `scripts/news/closers.mjs`, which is imported by the test’s dependencies. It failed before reaching the page tests, so I cannot report a passing suite. The folder is not a Git repository, so Git status was unavailable. No files were edited.
tokens used
