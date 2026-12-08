**Verdict: stop.**

- **BLOCKER — Inactive scripts pass the check:** [scripts/check-built-analytics.mjs:44](scripts/check-built-analytics.mjs:44), [line 89](scripts/check-built-analytics.mjs:89). The checker ignores script `type`. I confirmed that Cloudflare and PostHog tags marked `type="application/json"` pass, although browsers execute neither as JavaScript. Scripts inside an inert `<template>` can likewise be mistaken for active scripts. The decision note’s claim that the Cloudflare tag is live is therefore too strong.

- **BLOCKER — The test bypass can target production:** [scripts/deploy.mjs:60](scripts/deploy.mjs:60), [line 77](scripts/deploy.mjs:77). Any nonempty `DEPLOY_TEST_REPO` skips the check, and its value is passed directly to `gh-pages` as the destination. It is not restricted to a local scratch repository; setting it to the production repository allows an unchecked production publish without `ALLOW_NO_ANALYTICS=1`. The contrary statement in [the decision note](decisions/2026-11-18-analytics-events.md:103) is inaccurate.

- **MATERIAL — Executing built HTML has Node privileges and can print the key:** [scripts/check-built-analytics.mjs:77](scripts/check-built-analytics.mjs:77). `new Function` is not a sandbox: a matching inline script can access Node globals, environment variables, the filesystem and console, and can run indefinitely. For example, a loader containing `console.log(key)` prints the real embedded key during the check, contradicting the no-print guarantee. The stand-in document prevents its own simulated script insertion from fetching, but does not constrain other code in the loader.

- **MATERIAL — Equivalent working markup can still be rejected:** [scripts/check-built-analytics.mjs:33](scripts/check-built-analytics.mjs:33), [line 92](scripts/check-built-analytics.mjs:92). Valid unquoted HTML attribute values are not parsed, and a working PostHog loader using a variable name other than `key` is reported missing. The formatting fix covers the tested spacing and quotes, not equivalent markup generally.

- **NOTE — Integration coverage remains incomplete:** [scripts/analytics.test.mjs:365](scripts/analytics.test.mjs:365). The deploy test checks source text rather than executing the production path. It does not test a remote `DEPLOY_TEST_REPO`, inert script types, or loader output and side effects. The supplied folder lacks the source files needed for the complete suite and build; I did not run a deploy.

**Round-one dispositions**

| Finding | Disposition |
|---|---|
| Pages skipped without the exact root | **Fixed** for the reported case: all discovered HTML files except root `404.html` are checked. |
| Commented Cloudflare scripts and `data-src` accepted | **Fixed** for those reported cases; inactive script contexts remain a new problem above. |
| Commented or early-returning PostHog loader accepted | **Fixed** for those reported cases; inactive script contexts remain a new problem above. |
| Project-key validation checks shape only | **Fixed** as a documentation finding: the limitation is now stated explicitly. |
| Equivalent formatting rejected | **Partly fixed:** the reported spacing and quote variants are covered; other valid forms still fail. |
| `predeploy` bypass and different published directory | **Partly fixed:** the check now runs in the deploy script on `DIST`, including when npm lifecycle scripts are skipped. The unrestricted test-repository bypass remains. |
| Test coverage gaps | **Partly fixed:** page discovery, verdict and override tests were added; actual deploy-path and other cases above remain untested. |