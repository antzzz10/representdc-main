- **MATERIAL — [src/lib/analytics.js:200](src/lib/analytics.js:200):** `vite preview` serves a production build, so `DEV` is false. With the key now always present, previewing a build sends page views and clicks to the live PostHog project, including from checkouts that previously had no key. That can contaminate production analytics. Restrict initialization to the intended production host if preview traffic is unwanted.

- **NOTE — [package.json:18](package.json:18):** Normal `npm run deploy` runs the checks, but direct execution of `scripts/deploy.mjs` or npm’s `--ignore-scripts` option bypasses them. These are deliberate alternate invocation paths; I would not add machinery solely to prevent them.

The deploy test uses a local Git remote and supplies commit identities, so it needs neither GitHub credentials nor network access. I could not execute the full suite or verify the Ubuntu workflow: the supplied review directory contains only selected files, and the environment is read-only.

**Verdict: stop** until the preview analytics behavior is resolved.