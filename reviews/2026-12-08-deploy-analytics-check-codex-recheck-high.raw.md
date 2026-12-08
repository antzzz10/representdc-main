**BLOCKER — Inactive scripts pass the check.** [scripts/check-built-analytics.mjs:44]( scripts/check-built-analytics.mjs:44) treats every matched script tag as executable without checking its type or HTML context. I confirmed that adding `type="text/plain"` to either tracker, or placing the Cloudflare tag inside a `<template>`, still passes even though the browser does not run that tracker. This also makes the decision note’s claim that the Cloudflare tag is live inaccurate. [Decision note:99](decisions/2026-11-18-analytics-events.md:99).

**BLOCKER — The test-repository setting can bypass the check for a production destination.** [scripts/deploy.mjs:60](scripts/deploy.mjs:60) skips validation whenever `DEPLOY_TEST_REPO` is nonempty, then passes its value directly to `gh-pages` as the repository at [line 77](scripts/deploy.mjs:77). Nothing restricts it to a local scratch repository. Setting it to the production repository allows an unchecked build to be published without `ALLOW_NO_ANALYTICS=1`; the note’s claim that no deploy path skips the check is therefore inaccurate.

**BLOCKER — Executing the loader can print the key and run arbitrary Node code.** [scripts/check-built-analytics.mjs:77](scripts/check-built-analytics.mjs:77) uses `new Function` in the deploy process, not an isolated browser environment. Loader code can access Node globals, environment variables and `console`, perform side effects, or hang. I confirmed that adding `console.log(key)` to the loader prints the synthetic key during checking. The catch block does not prevent output or other side effects, so “It never prints the key” in the [decision note](decisions/2026-11-18-analytics-events.md:111) is too strong.

**MATERIAL — The loader is exercised with a different key from the built page.** [scripts/check-built-analytics.mjs:82](scripts/check-built-analytics.mjs:82) invokes `init` with `phc_check`, rather than the extracted project key. I confirmed that a loader whose `init` returns for every key except `phc_check` passes, although the application’s actual initialization will not load the library.

**MATERIAL — Valid markup can still stop a good deploy.** [scripts/check-built-analytics.mjs:33](scripts/check-built-analytics.mjs:33) accepts only quoted attribute values. An otherwise unchanged Cloudflare tag with a valid unquoted `src=https://static.cloudflareinsights.com/beacon.min.js` is reported missing. The PostHog checker also requires a literal variable named `key`, so equivalent loader code remains vulnerable to false rejection.

**NOTE — Integration coverage remains incomplete.** [scripts/analytics.test.mjs:365](scripts/analytics.test.mjs:365) checks deploy integration by matching source text, rather than exercising the deploy process and its exit behavior. The tests do not cover inert script types, template content, executable-loader output or the unrestricted test-repository destination.

**Round-one disposition**

- Medium, page discovery; high, page discovery: **fixed** for ordinary `.html` files—the root-markup filter was removed.
- Medium, commented and early-return trackers; high, commented and early-return PostHog; high, commented Cloudflare and `data-src`: **partly fixed**. Those specific examples are addressed, but other inactive tags still pass as described above.
- Medium, key-shape limitation: **fixed** as a documentation finding; the [note](decisions/2026-11-18-analytics-events.md:114) now states that shape does not establish acceptance.
- Medium and high, equivalent formatting: **partly fixed**. The cited spacing and quote examples are covered, but valid unquoted attributes and other equivalent loader forms can still fail.
- Medium, checking a different folder; high, npm lifecycle bypass and different folder: **partly fixed**. The deploy script checks its selected folder even when npm lifecycle scripts are skipped, but the unrestricted `DEPLOY_TEST_REPO` bypass remains.
- Medium and high, test gaps: **partly fixed**. Discovery, override, redaction assertions and the cited inactive-script and formatting cases were added; the integration and execution gaps above remain.

I verified the examples with in-memory probes against the supplied checker and page. I did not run the full build or deploy: this folder is a partial copy, and the environment is read-only. Git status could not be established because the supplied folder is not a Git repository.

**Verdict: stop.**