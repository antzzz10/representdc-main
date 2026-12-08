- **BLOCKER — [scripts/check-built-analytics.mjs:73](scripts/check-built-analytics.mjs:73):** The check skips every HTML page without the exact string `<div id="root">`. If one page has a different but valid root representation, or is a separate static page without that root, it can ship without either tracker as long as another page is checked. The decision note’s claim that every app page is checked is therefore too broad.

- **BLOCKER — [scripts/check-built-analytics.mjs:39](scripts/check-built-analytics.mjs:39):** The checks match text, not active scripts. I verified that both trackers can be enclosed in HTML comments and still pass; a PostHog stub with an unconditional early return also passes. The “tracking off” guarantee in [the decision note](decisions/2026-11-18-analytics-events.md:99) consequently overstates what the check establishes.

- **MATERIAL — [scripts/check-built-analytics.mjs:29](scripts/check-built-analytics.mjs:29):** The key check validates only shape: `phc_` followed by 20 or more alphanumeric characters. A fabricated key passes, as the new passing test itself demonstrates. It cannot establish that the key is a real, accepted project key; the decision note should state that limit.

- **MATERIAL — [scripts/check-built-analytics.mjs:23](scripts/check-built-analytics.mjs:23):** Valid tracker markup can be rejected. For example, changing the Cloudflare token JSON from `"token":` to the equivalent `"token" :` produces a failure. The PostHog check likewise requires exact spacing, single quotes, and the literal `window.posthog=e`. Routine equivalent formatting changes can block production deployment.

- **MATERIAL — [package.json:17](package.json:17):** The checker always inspects `dist`, but [the deploy script](scripts/deploy.mjs:32) publishes `DEPLOY_TEST_DIST` when set. With that variable set, `npm run deploy` can check a good `dist` and publish a different build lacking analytics. The normal `&&` chain otherwise stops deployment when tests, build, or the check fail.

- **NOTE — [scripts/analytics.test.mjs:244](scripts/analytics.test.mjs:244):** The new tests cover the pure HTML matcher, but not page discovery, the CLI’s exit codes and override, or which directory the deploy publishes. They also lack inactive-script and equivalent-markup cases. The new matcher tests passed here; the complete suite had three failures because this supplied folder omits referenced source files. A full build and deploy-chain test could not be run from this copy.

The checker’s normal diagnostic messages do not interpolate the key. I could not verify the complete build and deploy output from this partial folder.

**Verdict: stop.**