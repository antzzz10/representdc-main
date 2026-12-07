**DO NOT SHIP.** I found three MATERIAL issues affecting layout or the accuracy of a public claim, and two smaller chart and test limitations.

- **MATERIAL — Both statehood layouts can appear at fractional widths.** [Home.css](src/Home.css:297) hides the wide content through `899px` and the narrow content starting at `900px`. At a viewport width such as `899.5px`, neither rule matches. Both statehood links and counts appear and are available to screen readers. Fractional CSS widths can arise with zoom. The test at [home-wide.test.mjs](scripts/eval/home-wide.test.mjs:124) checks the presence of the rules, not their behavior between the thresholds.

- **MATERIAL — The accessible chart can make a false claim after the bill is introduced.** [dayOneChart.js](src/lib/dayOneChart.js:54) says the 2027 bill “has not been introduced yet” whenever the manually maintained count is null. If the bill is introduced before the site is updated, that claim is false. The test tripwire only fails when someone changes the data; it cannot alert on the introduction itself. The planned prompt update narrows the exposure but does not prevent it.

- **MATERIAL — A malformed long headline can break the wide layout.** [Home.css](src/Home.css:313) gives the news grid track an automatic minimum, while [the headline styles](src/Home.css:396) provide no way to break an exceptionally long unbroken title. Such a valid feed item can force the grid beyond the viewport and crowd out the adjacent card, especially near 900px.

- **NOTE — Chart labels can collide for valid alternate data.** [DayOneChart.jsx](src/components/DayOneChart.jsx:17) places the record label at the left on the same vertical line as the record bar’s count. If the first of eight bars is the record, its count overlaps that label. Also, at the narrow end of the wide layout, scaling the 600-unit SVG to the card makes its 13px year and record text considerably smaller than 13 CSS pixels. A rendered browser check is needed to judge legibility.

- **NOTE — The layout helper accepts more rows than its geometry can draw.** [dayOneChart.js](src/lib/dayOneChart.js:32) produces a negative bar width for 25 otherwise valid rows with the default dimensions. The current seven-row dataset is unaffected.

The two requested suites passed **27/27**. For the supplied data, the bars are proportional; zero counts avoid division by zero; and ties retain the first record. A higher next count rescales the bars and changes the record. The fixed “202” sentence agrees with today’s chart, and the test fails if the recorded maximum changes or `DAY_ONE_NEXT.count` is filled, though it cannot detect an external introduction.

The header and card use the same `congress.threats` object, so their counts match; capitalization and singular/plural labels work. The split uses the same count and freshness rules, requires its groups to sum to the total, and removes empty segments and words in matching order. Headlines render only with a displayed summary; missing dates are omitted. The news link contains spans, with no nested interactive or block elements. The `<dl>` groups are valid, the SVG has an accessible name, and the heading hierarchy is sensible.

The statehood link reuses `statehood-bill`, and the path labels remain unchanged. I found no new outbound request in the diff; the existing tracker fetch, analytics, and Cloudflare beacon remain. The broader analytics suite passed its home-link checks but could not complete because this snapshot omits `StayInTheLoop.jsx`.

I could not run a browser or screen-reader walkthrough or verify actual computed sizes: this is a partial code snapshot without the complete app styles or a Git checkout. No files were changed.

DO NOT SHIP.