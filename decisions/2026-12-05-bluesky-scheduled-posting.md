# Decision: the bills account may post on a schedule

**Date:** 2026-12-05
**Decided by:** Andria ("reverse the never scheduled decision")
**Reverses:** the "manual only, never scheduled" rule of 2026-11-10, written in
`.github/workflows/post-to-bluesky.yml` and `scripts/post-to-bluesky.mjs`.

## Context

On 2026-11-10 the posting workflow was built so that a post from @bills.representdc.org
did not mean logging out of Andria's own account on her phone. It was manual only: she
ran it, or Claude ran it after her yes to the exact text.

Since then a queue of dated posts has been drafted and reviewed, and running each one by
hand means a daily approval for text she has already read. On 2026-12-05 the script
gained real hashtags, @mentions and replies, each checked before anything is sent.

## Decision

Posts from the bills account may be sent on a schedule, without a yes on the day.

This note records the reversal only. Nothing is scheduled yet, and the workflow stays
manual until the pieces below are settled and built.

## Still to settle before anything is scheduled

1. **Where the queue of advance posts is kept.** This repository is public, so the queue
   cannot be committed here as plain text. Not decided.
2. **Which posts carry standing approval.** A scheduled post has no yes on the day, so the
   queue has to say which entries Andria has approved as written.
3. **What stays manual.** Posts with blanks or counts to re-check on the day, and callouts
   of named members, still need her yes to the exact text.
4. **A stop switch,** so the schedule can be paused without a code change.
5. **What happens when there is a bill update.** Her rule of 2026-12-04: "the generic
   posts can always shift out if there is a bill update to share."

## Unchanged

- Claude does not post, follow or act on the account outside this workflow.
- A handle that fails to look up stops the post.
- Accuracy rules for every public claim.

## Rejected for now

- **Keeping every post manual.** It costs a daily approval for text already reviewed.
- **Scheduling through a third-party posting service.** It would hold the account's
  sign-in outside GitHub.
