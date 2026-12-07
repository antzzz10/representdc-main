# Decision: the home page leads with what is new

**Date:** 2026-12-06
**Decided by:** Andria
**Status:** Deployed 2026-12-06. The four-week comparison runs from that date.

## Context

The home page ran to about seven phone screens: headline, three fact cards, the four
starting cards, an explainer, a values block, the bill count again and the case for
statehood. Much of that is what other statehood sites already say.

PostHog figures for November 18 to December 6, after setting aside automated visits:
about 100 visits. Of 60 that landed on the home page, 43 opened no second page. The four
starting cards, third on the page, were clicked in one visit out of 34 since they were
first counted. After the home page, the most opened pages were the statehood bill, the
partner map and News. The sample is small and includes our own visits.

## Decision

The home page is one screen and a bit:

1. The headline, and one line naming what the site covers: "The latest on D.C.'s rights,
   anti-D.C. actions in Congress and the path to D.C. statehood."
2. **Latest.** Two cards: the news summary, labelled "Automated summary", and the current
   figures from Congress (threats to home rule, statehood bill cosponsors), each with the
   date it was last checked.
3. **Pick a path for today.** The same four destinations as before, named for what each
   holds: Statehood 101, What's happening now, Objections, answered, Tools for activists.
4. A link to the partner map.

Andria's reasons: "making more clear from the start what we have that differentiates us
(regular information feeds + news summaries, map to other organizations, confirmation of
the latest on the state of congress)", and the four paths had not had a fair test below
the first screen. "Where do you want to start?" is retired "because it makes it sound
like the site is only for first-time users".

The News page says "Automated summary of the headlines below." to match. The footer uses
the same heading and labels as the home page.

## Rules the cards follow

- A card shows a number or a date only when the file behind it loaded and passed the
  same validation as the page it links to. Otherwise it shows a plain link.
- The summary appears under the News page's own rules (written within 72 hours, with a
  dated headline to describe). Without one, the card shows the first headline and its
  outlet, and is not labelled automated.
- Each figure carries its own date. The card's "Last checked" is the tracker count's;
  the statehood counts show their own date beside them when it differs (the older of
  the two chambers' checks). One date for the whole card, the oldest, made a count
  checked that night read as four days old (changed 2026-12-06).
- A figure is left out once its last check is more than 30 days old or predates the
  sitting Congress (which began at noon on January 3 of the last odd year), and a date in
  another year is printed with its year. A date must be a full timestamp with an offset.
- The link to the statehood bill page is always there, with or without counts.
- A tab left open re-reads the feed every ten minutes and re-checks ages every five.

## Two layouts (added 2026-12-06, the night it went live)

Andria: "the mobile site works well but now the desktop site is too brief and looks not
engaging at all." Three options were mocked up: the earlier long page on computers, an
in-between, and a fuller first screen. She chose the third, "but include the image we
used in the email newsletter with the # of founding co-sponsors over time, with an open
question about what we'll see in January."

The visit logs did not support going back: of 38 computer visits that landed on the old
long page, 8 opened a second page (21%); of 24 phone visits, 9 did (38%).

So it is one page with two layouts, switched at 900 pixels. A phone keeps the short
page. The computer layout went through two rounds.

**First round (not deployed):** the same content with more showing, including the four
newest headlines under the news summary and the newsletter's chart of House cosponsors
on day one.

**Second round, 2026-12-07.** Andria, on the headlines: "While I agree it's the best fit
I'm worried about news redistribution risk." Then: "We've pushed the four paths down too
far again. Remove the graphic and consider smaller visuals - like a banner with a
statehood image - that we can use to have the site pop for a bit. Add in a rotating
carousel of statehood talking points that spans the full width, then keep latest bills
and why anti-DC bills matter (this is new) on the left and the statehood bill (what it
is and why it matters) on the right."

The computer layout is now, in order:

1. **Header** with the two zeros and the tracker count, and a banner photo: the site's
   one licensed statehood picture, credited as its licence asks.
2. **The four paths**, with a line under each.
3. **A rotating row of facts: built, then held back.** Andria, 2026-12-07, on seeing
   the five figures listed: "It's a different level of risk if it's the first thing that
   people would see", then "hold the fact row back for now and deploy the rest". The row
   is not on the page. Its code is kept unused in `src/components/FactCarousel.jsx`.
   Before it returns, each figure has to stand alone without its full answer. Review
   found the tax figure ($60,067 per resident is all IRS collections in D.C. divided by
   population, so it includes business taxes and commuters' withholding) and the 18%
   public administration figure (a share of employed residents, narrower than
   "government or military") do not. The same two figures are on the myths page, beside
   their answers; whether to reword them there is open.
4. **Two columns.** Left: the tracker count and its split, "Why anti-D.C. bills matter"
   (two sentences from "How Congress controls D.C."), and bills that have cleared a
   chamber. Right: the statehood bill, what it is (the statehood page's reviewed
   sentence), who has signed on, and "Why it matters" (the four points from the first
   home page's "Full democracy for D.C.").
5. **Two links:** the partner map, and News as one line with a count and a date.

**No outlet's words on the computer home page.** News there is a link, with no summary
and no headline. The phone page still shows three lines of the automated summary, as it
has since it went live.

The cosponsor chart was taken out, not thrown away: it is kept, with its tested code and
verified numbers, in `private/research/day-one-chart/`.

Changes found in review, 2026-12-07:

- "Local control" was reworded from "Congress wouldn't be able to overturn laws passed by
  D.C. voters and their elected officials" to "Congress could no longer review and
  overturn D.C.'s local laws, as it can today." A state's laws still give way to federal
  law, so the first wording claimed more than statehood gives. Shown to Andria old to
  new twice; deployed on her "deploy the rest".
- A bill the tracker lists at two different stages is left off the "Cleared a chamber and
  not law" list.
- `/#picker` still lands on the four paths on both layouts.

Open:

- The bills listed as having cleared a chamber are in the tracker's order. The tracker
  publishes no dates with that list, so "latest" cannot yet mean most recent.
- Only one licensed statehood image is on the site. More would need their licences
  checked the same way.

## What left the home page

The two zero cards, the three-step explainer (its own page, `/how-congress-controls-dc`),
the values block, the second bill count (the tracker) and "Full democracy for D.C."
(`/the-case`). The values block is not on any other page.

## How it will be judged

Before and after, not a split test: traffic is too low for one. The measure is the share
of home page visits that click a path or a "Latest" link, over four weeks from deploy.
The path clicks keep their four recorded labels so they compare across the change; the
"Latest" links are counted as `home_card_opened`.

## Rejected

- **Replacing the four cards with one next step.** Proposed after the figures came in;
  withdrawn because the cards had never been on the first screen.
- **Labelling the paths by who the visitor is** ("Which describes you today?"). Usability
  research on audience-based navigation (Nielsen Norman Group) finds visitors unsure
  which group they belong to and whether a label means "for" or "about" them.

## Open

- What, if anything, goes below the partner map link. Andria's idea: something lighter
  that changes between visits (a quote, a "did you know", a game).
- No plain sentence yet for "home rule", and the cosponsor counts have no "out of".
- "What's happening now" and "Objections, answered" are draft labels.
