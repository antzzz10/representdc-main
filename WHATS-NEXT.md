# What's Next for RepresentDC

A running backlog of ideas and design work for the RepresentDC domain
(representdc-main, dc-bills-tracker, dc-statehood-pledge) that's been considered but
isn't being built yet. Add to this instead of letting half-built or shelved ideas
linger in code or in conversation. Pair with `decisions/` (resolved decisions) and
`DESIGN-GUARDRAILS.md` (standing rules) — this file is for what's *not* decided or
built yet.

**This is the single RepresentDC to-do list** (merged 2026-11-09). It leads with the
four goals of the November 2026 plan. Tracker-only engineering detail stays in
`../dc-bills-tracker/WHATS-NEXT.md`; this file links to it rather than repeating it.

## Now: the four goals (plan of 2026-11-08)

Plan: `docs/2026-11-08-value-updates-plan.md`. Goal 2's build plan:
`../dc-bills-tracker/docs/2026-11-09-support-page-and-congress-switch-plan.md`, whose
✏️ table holds the open questions for Andria.

| Goal | Status (2026-11-09) |
|---|---|
| **1. Bugs** (404s, sitemap, robots) | ✅ Done 2026-11-08, all sites. |
| **C0. Bill-history archive** (`representdc-data`, private) | ✅ Built 2026-11-08; updates daily from GovInfo. Next: back-fill to the 114th Congress. The tracker reads from it after a month in which the two agree (about 2026-12-08). |
| **2. 120th Congress: support page, separate counts, visible reviews, Congress switch** | ✅ Live: step 0 (count measures, 2026-11-09), 1b (daily check covers every section, 2026-11-09), 1a (a status path for every measure type; 2 riders law, 18 riders and amendments archived, 2026-11-10). Next: 1c reviews that can't be missed, 1d `/support` (Claude drafts the heading and intro under the copy guardrails). Congress switch: design memo in `../dc-bills-tracker/docs/2026-11-10-congress-switch-deep-dive.md`; rehearse in December, run Jan 3–4, 2027. |
| **3. Timeline of bills and key actions** | Not started. Builds on the archive (C0). |
| **4. Updates from statehood organizations** | Not started. Waiting on ✏️ 7: links only, no AI summary. |

**Supportive bills page: revisit about 2026-11-30** (Andria, 2026-11-16). Stays parked
for now; decide then so a page can be ready for the new Congress on 2027-01-03. All 36
parked bills need a status re-check before they go public.

**Menu and link gaps across all three sites** (Andria, 2026-11-16, ahead of an email
push): one menu, phone menu and footer on the main site, tracker and candidates site.
In progress. The wider navigation review below still waits on the supportive bills page.

**News scan memory** (2026-11-21): `/news` now keeps relevant articles for 30 days, shows
up to 15, and keeps a permanent record in `api/news-archive.json`. WAMU, The GW Hatchet
and NBC Washington were added, and newsletters get their own list. Assessment:
`docs/2026-11-21-news-scan-assessment.md`. Still open: merge copies of wire stories, a
weekly check of what the scan misses, a test of word rules in place of the AI relevance
check, and asking WUSA9 for permission to read its feed.

**Next after the goals:** the navigation review across all three sites (see
"Exploratory" below).

**Bluesky (@bills.representdc.org):** live 2026-11-10, with the `/follow` page and a manual posting workflow. Automatic posting is planned in `../dc-bills-tracker/docs/2026-11-10-bluesky-auto-posting-plan.md`: shadow mode since 2026-11-13. The Dec 7 go-live date passed without a recorded yes, so posting stays manual until Andria says go (checked 2026-12-14).

## Proposed roadmap (July 2026)

This is a proposed sequence, not a decision — reorder or reject phases as you see fit.
The logic: settle strategy (audience, content) before building new features on top of
it, do cheap/independent cleanup whenever, and hold anything that needs a redesign
rather than let it block other work.

**Phase 1 — Foundation cleanup** ✅ done (2026-07-10)
- ~~Finish `TalkingPoints.css` token migration~~
- ~~Resolve the footer quote sourcing/attribution question~~ — removed the line
  entirely rather than reword it (see `decisions/2026-07-10-design-system-integration.md`)

**Phase 2 — Strategy: content and audience** ✅ done (2026-07-11)
- ~~Full content review of the main site~~ — fixed the Trend section (was claiming an
  unsupported "accelerating" trend, redundant with the Facts section — now shows
  passed-vs-pending as genuine movement evidence), the "Local control" title duplicated
  across Values and Solution sections, and inconsistent/partisan-adjacent naming of
  office-holders. See `decisions/2026-07-11-content-review-and-audience.md`.
- ~~Decide whether/how to separate the candidate site's audience~~ — kept
  representdc-main and dc-statehood-pledge's distinct voices as-is (broad advocacy vs.
  D.C.-voter/election tool), added explicit "for D.C. voters" signposting on both the
  nav and footer links to the candidate tracker instead of merging voice or duplicating
  content across sites.

**Phase 3 — Independent, low-risk track** ✅ done (2026-07-11)
- ~~dc-bills-tracker color/token remap~~ — see
  `decisions/2026-07-11-billtracker-token-remap.md`

**Phase 4 — Homepage realignment + Statehood-curious page** *(homepage/nav done 2026-07-12; Statehood-curious page + eval pipeline still pending)*
Scoped in detail after discovering the live homepage had drifted from the confirmed
design (see `decisions/2026-07-12-persona-picker-and-statehood-curious.md`):
- ~~Rebuild `Home.jsx`/`Nav.jsx` to restore the persona picker~~ ✅ done — 4-card
  persona picker live between the Explainer and Values sections; nav realigned to
  Home · The Case · Myths & FAQ · Bill tracker · Candidates · [See the bills]
- ~~Category-cards section moves to its own page~~ ✅ done — now `/the-case`
  (`src/TheCase.jsx`), linked from nav (not from a persona card — no card pointed to it
  in the original design either)
- ~~Take Action Hub coming-soon page~~ ✅ done — `src/TakeAction.jsx`, previews the
  three real content ideas (Congressional outreach toolkit, state-level advocacy, "No
  donation without representation"). **Superseded 2026-07-28:** `/take-action` is being
  repurposed for the org matcher + events list PRD (see "New since last update" below)
  — these three original ideas move to backlog, unscheduled, in Phase 7 below rather
  than being lost.
- ~~"New to D.C." gets a dedicated page instead of an anchor scroll~~ ✅ done
  (2026-07-25) — `/how-congress-controls-dc`, a deeper newcomer explainer (pre-1973
  governance history, all three congressional override mechanisms, sourced against
  dccouncil.gov and ACLU of DC); homepage's light `#explainer` section kept as-is for
  organic scrollers. All four picker cards now land on their own route. See
  `decisions/2026-07-25-new-to-dc-dedicated-page.md`.
- `src/StatehoodCurious.jsx` is an **interim coming-soon page** (previews + live links;
  upgraded from bare stub 2026-07-14). Full build (hybrid case-for-statehood copy,
  ported news section, stakeholder org list, eval pipeline) is the next chunk of
  Phase 4 work. Flow fixes + approved segment mapping: see
  `decisions/2026-07-14-persona-flow-fixes.md` and
  `decisions/2026-07-20-segment-mapping.md`.
- ~~News piece, tried standalone first~~ ✅ done (2026-07-23) — `src/News.jsx` at
  `/news`, live-fetches dc-bills-tracker's public `news.json` (CORS-open, no new
  pipeline). Unlinked from nav/picker on purpose — it's a trial to evaluate before
  deciding whether it earns a permanent spot, or whether `/statehood-curious`
  eventually embeds/links to it instead of building its own news section. See
  `decisions/2026-07-23-standalone-news-page.md`.
- Build the **Statehood-curious** destination page: hybrid case-for-statehood copy
  (reuse already-sourced claims from Values/Solution/Myths rather than write new ones),
  a stakeholder org list (Tier 1/Tier 2 from the Action & Persona IA Brainstorm), and a
  decision on how the news piece above folds in — plus the eval pipeline below
- Build the accuracy eval pipeline: a trusted-domain allowlist gate, then an
  LLM-assisted citation-support check for anything that passes it — reusable beyond
  this one page, flagged as this project's first real eval process
- News sources finalized in dc-bills-tracker's `scripts/fetch-news.js`: **NOTUS**
  confirmed working; **League of Women Voters DC** added but unverified (check the
  next scheduled Action run's log); **Rep. Norton's office** excluded (no working feed
  found — the one guess that returned data was a stale 2021–2022 artifact); **Sen.
  Ankit Jain's site** skipped (no RSS/Atom feed exists at all)
- **Decided:** the "Statehood activist" persona card gets a coming-soon placeholder
  (Take Action Hub itself isn't scoped yet) that previews real planned content rather
  than a bare "coming soon": a toolkit for outreach to key members of Congress based on
  current bill status, ways to get involved at the state level (leading statehood
  resolutions in state legislatures, offering testimony when state-level statehood
  bills come up for a vote), and a "No donation without representation" push — urging
  donors to withhold financial/time support from candidates who haven't committed to
  statehood

**Phase 5 — Visual diversification** *(after Phase 4 settles)*
- Move the site away from text-only (imagery, data visualization, other media)

**Phase 6 — dc-statehood-pledge rollout**
- Token sync is already staged; full component work sequenced after the Phase 2
  audience-separation decision, since that decision could change what this site even
  needs to look like

**Phase 7 — backlog: Congressional outreach toolkit, state-level advocacy, "No
donation without representation"**
- The three ideas originally sketched for `/take-action`'s eventual full build, moved
  to backlog 2026-07-28 when that route got repurposed for the org matcher + events
  list (see "New since last update" above and `TAKE-ACTION-MATCHER-PRD.md`).
  Unscheduled, not rejected — revisit once the matcher ships and proves out (or
  doesn't) what visitors actually want from this page.

**Held indefinitely**
- Myth-busting games — needs a redesign before it's worth reconsidering at all

---

## New since last update

- **Statehood bill: sort cosponsors by sign-on date (queued by Andria 2026-11-24).** On
  the member list at `/statehood-bill`, "Sort by" already has "Most recently signed on".
  Still to add: "Earliest signed on" (least recent first).
- **Time trends on statehood support (queued by Andria 2026-11-24).** Direction: more
  easy, interesting visuals built from data the site already generates and archives,
  not new lookups each time. Two asked for by name: original cosponsors of the statehood
  bills by Congress, 2013 to 2025 (figures exist from the issue 1 draft, checked against
  Congress.gov on 2026-11-23), and cosponsors month by month over the last year (can be
  built from each cosponsor's sign-on date). Places suggested, for her to choose:
  1. `/statehood-bill`, above the member list: the month-by-month line for this Congress.
  2. `/statehood-bill`, lower: original cosponsors by Congress, House and Senate.
  3. Home page, "The solution" section: the by-Congress chart as the one visual.
  4. `/the-case` or `/statehood-curious`: the same chart with one line of context.
  5. The email update's "The number" section and Bluesky posts: the same charts as images.
  6. `/news`: headlines per month from the news archive, once it holds a few months.
  Needs a design pass before building (2026-11-23 rule), and a check that every figure
  is stored with its date and source so a chart never needs a fresh lookup.
- **Myths & FAQ categorization:** the combined myth/FAQ list (8 myths + 2 FAQs as of
  2026-07-25) is still a flat list — fine at this size, but revisit grouping if it
  grows toward 15–20+ items. Two options already proposed and one recommended
  (by theme: money/who-lives-here/rights/federal-status/feasibility) — see the
  "Follow-up" section of `decisions/2026-07-25-myths-faq-redesign.md` before
  re-deriving from scratch.
- **Automated events sourcing:** need a way to automatically source and rotate through
  upcoming statehood-related events, ideally pulled from partner orgs' own listings
  rather than events RepresentDC runs itself. (The Action & Persona IA Brainstorm
  already sketches this — see `reference/brand/RepresentDC Action & Persona IA
  Brainstorm.dc.html` — including a proposed empty-state fallback when nothing's
  scheduled.)
- **Statehood Partner Map:** shipped 2026-07-27 as `/statehood-partner-map`
  (`src/StatehoodPartnerMap.jsx`), 25 orgs as of 2026-07-28, all verified. Data now
  lives in `src/data/statehoodPartners.js` (single source of truth — see that file's
  header comment); `STAKEHOLDER-MAP.md` holds decision history only. **Linked from
  the site for the first time 2026-08-03** — `/statehood-curious`'s "Meet the
  movement" preview card now links here instead of showing "Coming soon." Still not
  in main nav. The "if you want X, connect with Y" matching-tool UX is now a scoped
  PRD — see the Take Action Hub matcher entry below — and possibly relationship
  lines between orgs on the matrix is still open, tracked in `STAKEHOLDER-MAP.md`'s
  "Open questions" section.
- **Take Action Hub — org matcher + events list:** scoped 2026-07-28 — repurposes
  `/take-action` (currently a placeholder previewing different, unbuilt content — see
  the Phase 4 checklist above) into a real two-question intake that matches a visitor
  to Partner Map orgs, plus an events list sourced from partner orgs' own structured
  data exports (feed-based, verified viable on Free DC's Squarespace export — never
  scraped). Scope, IA placement, and events-sourcing approach are decided
  (`decisions/2026-07-28-take-action-matcher-scope.md`); full detail and five smaller
  open questions in `TAKE-ACTION-MATCHER-PRD.md`. Core prerequisite: an org-by-org
  audit of "how to plug in" (volunteer/mailing-list/events/donate/advocacy/staff-only)
  that doesn't exist in the data yet — scoped as part of this build, not deferred.
- **Talking point generator:** scoped 2026-07-26 — a `/talking-points` route where four
  structured questions (topic · audience · time · medium) return tailored, sourced points
  drawn from the existing vetted claim library. Architecture, input set, learning loop,
  and sequencing are decided (`decisions/2026-07-26-talking-point-generator-scope.md`);
  full detail and remaining open questions in `TALKING-POINT-GENERATOR-PRD.md`.
  **Sequenced after `/statehood-curious`** — the Phase 4 eval pipeline is a prerequisite,
  since this feature is where unsourced generated claims would do the most damage.
- **Visual diversification:** the site is entirely text-only today: photography, data
  visualization, illustration, or other media haven't been considered at all. Worth a
  deliberate pass once content direction is settled.

## Held

- **Myth-busting games on the Myths & FAQ page** (trivia, spot-the-51-star-flag,
  match-the-quote-to-the-person). Built once (2026-07-10) from a Claude Design handoff,
  then removed at the design's own request — the interaction design wasn't well
  thought through and needs another pass before it's worth shipping. The original
  content/logic reference is still in
  `reference/brand/handoff-2026-07-10/myths-and-faq-with-games.dc.html` if a future
  version wants to start from it. Note if picked back up: the quote-matching round's
  historical attributions (Nixon, Frederick Douglass, party platforms) need real inline
  citations before shipping, per `DEVELOPMENT-GUIDELINES.md`.

## Exploratory / not yet scoped

- **Navigation review across all three sites** (Andria, 2026-11-09). Do it after the
  tracker's `/support` page ships. Plan the navigation for a possible change in which
  party leads Congress, which shifts the weight between bills to oppose and bills to
  back. Not scoped yet.

- **Take Action Hub page** — has a coming-soon placeholder scoped in Phase 4 (see
  above) but the full page is still Phase 7, not yet built.
- **Action & Persona IA Brainstorm** — raw information-architecture exploration behind
  the persona picker, events, and stakeholder map ideas — reference doc, not a build
  spec on its own, but Phase 4 now draws directly from it (stakeholder org list) rather
  than treating it as purely speculative.

## Backlog (mechanical / already scoped)

- Design system rollout to dc-statehood-pledge (new `--support-green` tokens staged,
  full component work not yet scoped)

### Tech debt cleanup: analytics (added 2026-11-18, parked by Andria)

Page views and named click events went live on the main site and the candidates site on
2026-11-18 (`decisions/2026-11-18-analytics-events.md`). The priority was a working site
and usable analytics; these were left for a later cleanup pass:

- **Bill tracker privacy filter.** The tracker still runs the July 2026 PostHog setup
  with no `before_send` filter, so its four events carry the full page address
  (including `?category=` and any ad click identifier a visitor arrives with). Bring it
  to the allowlist in `src/lib/analytics.js` used on the other two sites. About 30
  minutes plus Codex passes.
- **Bill tracker page views.** It sends none to PostHog, so campaign tags on links to
  the tracker are not attributed. Same change as above.
- **One copy of the analytics file.** `src/lib/analytics.js` is now copied by hand
  across sites, like the shared menu. Keep the copies in step, or share them.
- **PostHog project setting.** Switch on "Discard client IP data" (Andria; it is a
  setting in PostHog, not code).
- **Tag outgoing links.** Add `utm_source` and `utm_campaign` to links in Bluesky posts
  and newsletter issues so visits can be traced to a campaign.
- **Phone and Safari check** of the candidates site with tracking on (the main site was
  checked at phone width on 2026-11-18).
