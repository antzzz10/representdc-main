- **BLOCKER — [scripts/check-built-analytics.mjs:43](scripts/check-built-analytics.mjs:43):** The PostHog check only looks for a key-shaped assignment and the text `window.posthog=e` anywhere in the HTML. It passes if the loader is commented out or if its guard always returns. I confirmed the latter with the supplied page. A deployment can therefore pass with PostHog off.

- **BLOCKER — [scripts/check-built-analytics.mjs:23](scripts/check-built-analytics.mjs:23):** The Cloudflare expression matches script text inside an HTML comment and also matches `data-src` as though it were `src`. I confirmed both pass the check even though the browser would not load the beacon.

- **MATERIAL — [scripts/check-built-analytics.mjs:73](scripts/check-built-analytics.mjs:73):** A page is checked only if it contains the exact string `<div id="root">`. An additional built page without that exact markup is silently skipped as long as another page matches, even if the skipped page has no analytics. This also makes the decision note’s claim that every app page is checked too broad.

- **MATERIAL — [scripts/check-built-analytics.mjs:23](scripts/check-built-analytics.mjs:23):** Valid HTML formatting can block a good deployment. For example, changing `src=` to `src =` leaves the beacon functional but produces “script is missing.” The PostHog key check similarly depends on the exact spelling and spacing of `var key = '…'`.

- **MATERIAL — [package.json:17](package.json:17):** npm skips `predeploy` when `ignore-scripts` is enabled, while an explicitly requested `npm run deploy` still runs the deploy script. Also, [scripts/deploy.mjs:32](scripts/deploy.mjs:32) can publish `DEPLOY_TEST_DIST`, while the check always inspects the normal `dist`. Either path can publish a build the check did not approve.

- **NOTE — [scripts/analytics.test.mjs:244](scripts/analytics.test.mjs:244):** The new tests exercise the pure HTML checker, but not page discovery, CLI exit codes, the override, output redaction, or the npm deploy chain. They also omit disabled or commented scripts and valid formatting variations. I found no direct key printing in the checker’s normal diagnostic messages. The supplied folder lacks files needed to run the full analytics suite or build, so those flows were not executed.

**Verdict: stop.**