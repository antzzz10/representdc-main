**Round 2 dispositions**

- **Inactive script types and templates — fixed** for the reported cases. The checker excludes the cited non-JavaScript types and template contents.
- **Production destination using `DEPLOY_TEST_REPO` — fixed** for the reported remote destination. A repository URL no longer qualifies for the exemption.
- **Loader execution and key output — partly fixed.** The reported `console.log(key)` case is contained, and the initial script execution has a timeout. The subsequent `init` call is outside that timeout. I found no key-output problem under the stated threat model.
- **Loader tested with a different key — fixed.** It now receives the key extracted from the page.
- **Equivalent markup rejected — partly fixed.** The reported unquoted attribute is accepted; a differently named key variable can still be rejected, as the decision note explains.
- **Integration coverage — partly fixed.** New cases cover the reported inert scripts and loader execution, but the deploy integration test still inspects source rather than running the deploy path.

**NOTE — The decision note overstates the test exemption.** [The note](decisions/2026-11-18-analytics-events.md:104) says only the deploy test is exempt. [The code](scripts/deploy.mjs:63) exempts any existing absolute local directory supplied as `DEPLOY_TEST_REPO`, whether or not the deploy test is running. This does not reproduce the reported remote-production bypass.

An in-memory check of the supplied `index.html` passed with a synthetic project key and rejected the unresolved key placeholder. I did not run a full build or deploy in this partial, read-only folder; it is not a Git repository.

**Verdict: ship.**