**BLOCKER: None.**

**MATERIAL**

- [TakeAction.jsx:150]src/TakeAction.jsx:150>) — Choosing “Go to an event” and “Outside D.C.” bypasses the member lookup entirely, contrary to the rule that it appears first for visitors outside D.C. Render the lookup before the events results for that selection, and add a test covering it.

- [statehoodEvents.js:20]src/data/statehoodEvents.js:20>) — “Welcome to DC: A Free Concert” is presented without any explanation connecting it to statehood or home rule. A visitor cannot tell why it qualifies, and the supplied data does not establish that it does. Add a short, verified explanation if the event qualifies; otherwise remove it.

- [TakeAction.jsx:90]src/TakeAction.jsx:90>) — Several groups have a button named “Join their list.” In a screen reader’s links list, those links have the same name but different destinations, so users cannot identify the organization. Include the group name in each button’s accessible name while retaining the visible text.

**NOTE**

- [take-action.test.mjs:63]scripts/eval/take-action.test.mjs:63>) — The party and national-ally tests check that the path is categorized as `act`, but that category also includes signing generally; it does not establish that the linked action is about statehood. A general party petition could pass. Add an explicit reviewed statehood-action assertion for these entries; the link’s subject still needs human verification.

- [statehoodEvents.js:43]src/data/statehoodEvents.js:43>) — Date filtering runs only when React renders. If someone leaves the events view open across midnight in D.C., yesterday’s event remains until another render or reload. Refresh the results when the D.C. date changes.

All 11 supplied tests pass. The snapshot lacks the full application and shared CSS, so I could not verify the rendered layout, contrast, or screen-reader announcements in a browser.
---

## What was done with these findings (both passes, 2026-11-29)

- Member lookup missing for "Go to an event" + "Outside D.C.": fixed. The rule is now one function (`showsLookup`) with a test.
- "Welcome to DC" concert listed without a stated tie to statehood: removed. The events list starts empty and the owner decides whether such an event belongs.
- Buttons with the same name for different groups: fixed. Each button's accessible name adds the group.
- Tests accepted any link filed under "act" for a party or national group: fixed. The reviewed links are pinned in a test.
- Not changed: an event staying visible past midnight on a page left open (a reload clears it), and raw pixel sizes in the new stylesheet (the repo's other page stylesheets do the same for layout widths).
