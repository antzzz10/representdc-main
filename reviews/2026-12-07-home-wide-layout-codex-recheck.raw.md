**0 BLOCKER, 0 MATERIAL.** The focused tests pass, with four NOTE findings from the edge cases.

- **NOTE — Fractional breakpoint gap:** [Home.css](src/Home.css:329). At **1099.99px**, neither the stacking rule nor the 1100px stretch rule applies. The two columns return, making the chart small, while a news card with headlines does not stretch.
- **NOTE — Future wording can become stale:** [dayOneChart.js](src/lib/dayOneChart.js:88). If the 2027 count remains absent into 2028, the page still asks “What will we see in 2027?” In 2029, “The new Congress opened on January 3” also refers ambiguously to the wrong Congress.
- **NOTE — Omitted record contradicts accessible text:** [dayOneChart.js](src/lib/dayOneChart.js:60). With 12 historical rows, if the oldest omitted row has 300 and the highest retained row has 21, the screen-reader text lists 300 and then says “The most is 21.”
- **NOTE — Record label can collide with a filled final bar:** [DayOneChart.jsx](src/components/DayOneChart.jsx:19). If the first bar holds the record at 300 and the final count is just below it, the right-aligned record label and final count occupy nearly the same position.

The layout visibility rules are complementary at 899.5px and 900px. At 900px the cards stack; at 1100px they use two columns and the headline-bearing news card stretches. The shared styles do not override the headline wrapping or card minimum widths. The open box starts below the right-aligned record label, and its question mark is farther down.

The date switches at 17:00 UTC, noon Eastern on January 3, including across UTC midnight. The five-minute tick re-renders `Home`, so the question is recalculated within approximately five minutes of the opening; a filled count removes it. The row cap keeps bar widths positive for the tested default geometry.

All 11 focused tests passed. Layout and SVG conclusions are from code and geometry inspection; I could not verify them in a rendered browser. The supplied copy is not a Git repository, so Git history and worktree status could not be checked.

SHIP