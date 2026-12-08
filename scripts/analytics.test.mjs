// Offline checks for analytics: which links are recorded, and what the filter lets out
// of the browser. Run with `npm run test:analytics`. These test our own code. What the
// real PostHog library does with it was checked by hand in a browser (see the decision
// note, decisions/2026-11-18-analytics-events.md).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { analyticsProblems, analyticsVerdict, checkBuild } from './check-built-analytics.mjs'
import { classifyLink, cleanEvent, cleanPageUrl, referringHost, visitTags, EVENTS, PICKER_PATHS, HOME_CARDS } from '../src/lib/analytics.js'

const HOST = 'www.representdc.org'
const here = { host: HOST, pathname: '/the-page' }

test('known destinations get their own event', () => {
  assert.equal(classifyLink('https://representdc.beehiiv.com/subscribe', here).event, EVENTS.EMAIL_SIGNUP_OPENED)
  assert.equal(classifyLink('https://bsky.app/profile/bills.representdc.org', here).event, EVENTS.BLUESKY_OPENED)
  assert.equal(classifyLink('https://billtracker.representdc.org/', here).event, EVENTS.TRACKER_OPENED)
})

test('the follow page is recorded with where the click was', () => {
  const hit = classifyLink('https://www.representdc.org/follow', here, 'nav')
  assert.deepEqual(hit, { event: EVENTS.FOLLOW_PAGE_OPENED, properties: { area: 'nav', page: '/the-page' } })
  // Already on it: not a new visit to it.
  assert.equal(classifyLink('https://www.representdc.org/follow', { host: 'www.representdc.org', pathname: '/follow' }), null)
})

test('other links inside the site are left to page views', () => {
  assert.equal(classifyLink(`https://${HOST}/somewhere-else`, here), null)
  assert.equal(classifyLink(`https://${HOST}/the-page#part`, here), null)
})

test('an outside link is recorded by host alone', () => {
  const hit = classifyLink('https://www.congress.gov/bill/119th-congress/house-bill/51?q=secret#x', here, 'page')
  assert.deepEqual(hit, {
    event: EVENTS.OUTBOUND_LINK_OPENED,
    properties: { area: 'page', page: '/the-page', host: 'www.congress.gov' },
  })
})

test('mail, phone and broken links are ignored', () => {
  assert.equal(classifyLink('mailto:someone@example.org', here), null)
  assert.equal(classifyLink('tel:+12025550100', here), null)
  assert.equal(classifyLink('not a link', here), null)
})

test('a page address keeps its path and well-formed campaign tags, nothing else', () => {
  assert.equal(
    cleanPageUrl(`https://${HOST}/follow?utm_source=bluesky&candidate=abc&fbclid=XYZ&q=words#frag`),
    `https://${HOST}/follow?utm_source=bluesky`,
  )
  // A tag that is not a short label is dropped: an email address, a sentence, a long id.
  assert.equal(cleanPageUrl(`https://${HOST}/?utm_term=someone%40example.org`), `https://${HOST}/`)
  assert.equal(cleanPageUrl(`https://${HOST}/?utm_source=two+words`), `https://${HOST}/`)
  assert.equal(cleanPageUrl(`https://${HOST}/?utm_campaign=${'x'.repeat(61)}`), `https://${HOST}/`)
  assert.equal(cleanPageUrl('javascript:alert(1)'), '')
  assert.equal(cleanPageUrl('$direct'), '')
})

test('a referrer is reduced to its host', () => {
  assert.equal(referringHost('https://www.google.com/search?q=private+words'), 'www.google.com')
  assert.equal(referringHost('$direct'), '')
  assert.equal(referringHost(''), '')
})

// Shaped like what the PostHog library builds for a visit that arrived from a search
// engine through an ad link: its own copies of the address, click identifiers, search
// words and person properties, under several prefixes.
const sdkEvent = () => ({
  uuid: 'u-1',
  event: '$pageview',
  properties: {
    token: 'phc_test',
    distinct_id: 'd-1',
    $session_id: 's-1',
    $browser: 'Safari',
    $device_type: 'Mobile',
    site: 'main',
    $current_url: `https://${HOST}/follow?utm_source=bluesky&candidate=abc&email=a%40b.org&fbclid=XYZ#frag`,
    $host: HOST,
    $pathname: '/follow',
    $referrer: 'https://www.google.com/search?q=private+words',
    $referring_domain: 'www.google.com',
    utm_source: 'bluesky',
    utm_term: 'someone@example.org',
    fbclid: 'XYZ',
    gclid: 'G1',
    oppref: 'O1',
    bfcid: 'B1',
    $fbc: 'fb.1.XYZ',
    ph_keyword: 'private words',
    $initial_gclid: 'G1',
    $session_entry_gclid: 'G1',
    $session_entry_fbclid: 'XYZ',
    $session_entry_ph_keyword: 'private words',
    $session_entry_url: `https://${HOST}/follow?candidate=abc&fbclid=XYZ`,
    $session_entry_referrer: 'https://www.google.com/search?q=private+words',
    $session_entry_utm_source: 'y'.repeat(500),
    $exception_message: 'typed text',
    something_new_in_a_later_version: 'private words',
    $set: { email: 'a@b.org' },
    $set_once: { $initial_current_url: `https://${HOST}/?candidate=abc`, $initial_ph_keyword: 'private words' },
  },
  $set: { name: 'A Visitor' },
  $set_once: { $initial_referrer: 'https://www.google.com/search?q=private+words' },
})

test('only listed properties leave the browser', () => {
  const sent = cleanEvent(sdkEvent())
  assert.deepEqual(sent, {
    uuid: 'u-1',
    event: '$pageview',
    properties: {
      token: 'phc_test',
      distinct_id: 'd-1',
      $session_id: 's-1',
      $browser: 'Safari',
      $device_type: 'Mobile',
      site: 'main',
      utm_source: 'bluesky',
      $current_url: `https://${HOST}/follow?utm_source=bluesky`,
      $host: HOST,
      $pathname: '/follow',
      $referring_domain: 'www.google.com',
    },
  })
  const text = JSON.stringify(sent)
  for (const secret of ['private', 'XYZ', 'G1', 'O1', 'B1', 'abc', 'a@b.org', 'a%40b.org', 'Visitor', 'typed', 'yyy']) {
    assert.equal(text.includes(secret), false, `"${secret}" must not be sent`)
  }
})

test('an event that is not ours is dropped whole', () => {
  for (const name of ['$exception', '$autocapture', '$snapshot', '$pageleave', '$identify', 'survey sent', 'anything']) {
    assert.equal(cleanEvent({ event: name, properties: { token: 'phc_test' } }), null)
  }
  assert.equal(cleanEvent(null), null)
})

test('our own properties are held to the values we expect', () => {
  const sent = cleanEvent({
    event: EVENTS.OUTBOUND_LINK_OPENED,
    properties: { site: 'somewhere else', area: 'sidebar', page: 'no-slash', host: 'Bad Host/with path', control: 'state' },
  })
  assert.deepEqual(sent.properties, { control: 'state' })
  const bad = cleanEvent({ event: EVENTS.OUTBOUND_LINK_OPENED, properties: { control: 'DC', candidate: 'someone' } })
  assert.deepEqual(bad.properties, {})
})

test('a picker click carries one of four fixed labels and nothing else of ours', () => {
  assert.deepEqual(PICKER_PATHS, ['new-to-dc', 'curious', 'questioning', 'activist'])
  for (const path of PICKER_PATHS) {
    const sent = cleanEvent({ event: EVENTS.PICKER_PATH_CHOSEN, properties: { site: 'main', path } })
    assert.deepEqual(sent.properties, { site: 'main', path })
  }
  // Anything else in that slot is dropped: an address, typed text, a near miss, a non-string.
  for (const path of ['/take-action', 'Statehood activist', 'Activist', 'activist ', '', 'someone@example.org', 3, null, ['activist'], { toString: () => 'activist' }]) {
    const sent = cleanEvent({ event: EVENTS.PICKER_PATH_CHOSEN, properties: { path, label: 'Statehood activist', text: 'typed text' } })
    assert.deepEqual(sent.properties, {})
  }
})

test('each picker card on the home page records its own label', () => {
  const home = readFileSync(new URL('../src/Home.jsx', import.meta.url), 'utf8')
  const wired = [...home.matchAll(/<Link className="path-card[^"]*" to="([^"]+)" \{\.\.\.pickerClick\('([^']+)'\)\}>/g)]
    .map((m) => [m[1], m[2]])
  assert.deepEqual(wired, [
    ['/how-congress-controls-dc', 'new-to-dc'],
    ['/statehood-curious', 'curious'],
    ['/myths', 'questioning'],
    ['/take-action', 'activist'],
  ])
  // No picker card is left unrecorded, and the label is the only property sent.
  assert.equal(home.match(/className="path-card/g).length, wired.length)
  assert.equal(home.includes("const pickerClick = (path) => recordClick(EVENTS.PICKER_PATH_CHOSEN, { path })"), true)
  assert.equal(home.includes("track(event, properties, { leaving: true })"), true)
})

test('a click in the home page "Latest" block carries one of four fixed labels', () => {
  assert.deepEqual(HOME_CARDS, ['news', 'threats', 'statehood-bill', 'partner-map'])
  for (const card of HOME_CARDS) {
    const sent = cleanEvent({ event: EVENTS.HOME_CARD_OPENED, properties: { site: 'main', card } })
    assert.deepEqual(sent.properties, { site: 'main', card })
  }
  // Anything else in that slot is dropped, and so is any text from the card itself.
  for (const card of ['/news', 'News', 'news ', '', 90, null, ['news']]) {
    const sent = cleanEvent({ event: EVENTS.HOME_CARD_OPENED, properties: { card, text: 'a headline', count: 90 } })
    assert.deepEqual(sent.properties, {})
  }
})

test('each "Latest" link on the home page records its own label', () => {
  const home = readFileSync(new URL('../src/Home.jsx', import.meta.url), 'utf8')
  const wired = [...home.matchAll(/cardClick\('([^']+)'\)/g)].map((m) => m[1])
  // A label may sit on more than one link (the statehood bill has one in each layout);
  // every label is used, and none is used that is not on the list.
  assert.deepEqual([...new Set(wired)].sort(), [...HOME_CARDS].sort())
  assert.equal(home.includes("const cardClick = (card) => recordClick(EVENTS.HOME_CARD_OPENED, { card })"), true)
})

test('a link to the follow page from a page body is recorded with the existing properties only', () => {
  // The "Stay in the loop" closing block is a plain link to /follow inside the page.
  const hit = classifyLink(`https://${HOST}/follow`, { host: HOST, pathname: '/take-action' }, 'page')
  assert.deepEqual(hit, { event: EVENTS.FOLLOW_PAGE_OPENED, properties: { area: 'page', page: '/take-action' } })
  const block = readFileSync(new URL('../src/components/StayInTheLoop.jsx', import.meta.url), 'utf8')
  assert.equal(block.includes('to="/follow"'), true)
})

test('names every object inherits are not let through', () => {
  const sent = cleanEvent({
    event: EVENTS.BLUESKY_OPENED,
    properties: { toString: 'typed text', valueOf: 'typed text', constructor: 'typed text', hasOwnProperty: 'x', __proto__: null },
  })
  assert.deepEqual(Object.keys(sent.properties), [])
})

test('the first campaign tags seen stay with the visit, and gaps are filled with null', () => {
  const none = { utm_source: null, utm_medium: null, utm_campaign: null, utm_content: null, utm_term: null }
  assert.deepEqual(visitTags(new URL(`https://${HOST}/`)), none)
  const tagged = { ...none, utm_source: 'bluesky' }
  assert.deepEqual(visitTags(new URL(`https://${HOST}/follow?utm_source=bluesky`)), tagged)
  assert.deepEqual(visitTags(new URL(`https://${HOST}/news`)), tagged)
  assert.deepEqual(visitTags(new URL(`https://${HOST}/news?utm_source=other&utm_medium=email`)), tagged)
  // A null tag is not sent.
  const sent = cleanEvent({ event: '$pageview', properties: { ...none, utm_source: 'bluesky' } })
  assert.deepEqual(sent.properties, { utm_source: 'bluesky' })
})

test('index.html defines the PostHog stub only when a key was set at build time', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const script = html.split('<!-- PostHog loader stub')[1].split('<script>')[1].split('</script>')[0]
  const run = (key) => {
    const window = { document: { createElement: () => ({}), getElementsByTagName: () => [{ parentNode: { insertBefore() {} } }] } }
    window.window = window
    new Function('window', 'document', script.replace('%VITE_POSTHOG_KEY%', key))(window, window.document)
    return window.posthog
  }
  assert.equal(run('%VITE_POSTHOG_KEY%'), undefined)
  assert.equal(run(''), undefined)
  assert.equal(typeof run('phc_test').init, 'function')
  // The settings and the filter live in src/lib/analytics.js, not in the page.
  assert.equal(html.includes('posthog.init('), false)
})

// ─── The deploy's check on the built pages (scripts/check-built-analytics.mjs) ───

/** index.html as Vite would build it with this value for VITE_POSTHOG_KEY. */
const builtPage = (key) => readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace('%VITE_POSTHOG_KEY%', key)
const MADE_UP_KEY = 'phc_' + 'a1B2c3D4e5'.repeat(4)
const KEY_OFF = 'the PostHog key was not set when the site was built, so PostHog is off'
const NO_LOADER = 'the PostHog loader is missing'
const NO_BEACON = 'the Cloudflare Web Analytics script is missing'

test('a page built with a key passes the deploy check', () => {
  assert.deepEqual(analyticsProblems(builtPage(MADE_UP_KEY)), [])
})

test('a page built with no key stops the deploy', () => {
  // Vite leaves the placeholder in place when the variable is not defined at all.
  assert.deepEqual(analyticsProblems(builtPage('%VITE_POSTHOG_KEY%')), [KEY_OFF])
  assert.deepEqual(analyticsProblems(builtPage('')), [KEY_OFF])
})

test('a key that is not a PostHog project key stops the deploy, and is not repeated', () => {
  for (const wrong of ['phc_', 'phc_short', 'not-a-key-at-all-0123456789', ` ${MADE_UP_KEY}`]) {
    const problems = analyticsProblems(builtPage(wrong))
    assert.equal(problems.length, 1)
    assert.match(problems[0], /does not look like a project key/)
    // 'phc_' alone is in the message's own advice, so only the longer values are looked for.
    if (wrong.trim().length > 4) assert.equal(problems.join(' ').includes(wrong.trim()), false)
  }
})

test('a page that lost the PostHog loader stops the deploy', () => {
  const html = builtPage(MADE_UP_KEY)
  const withoutStub = html.split('<!-- PostHog loader stub')[0] + html.split('<!-- End PostHog -->')[1]
  assert.deepEqual(analyticsProblems(withoutStub), [NO_LOADER])
})

test('a PostHog loader that is on the page and switched off stops the deploy', () => {
  const html = builtPage(MADE_UP_KEY)
  // Commented out: a browser never runs it.
  const commented = html.replace(/<script>(\s*\(function \(\) \{\s*var key)/, '<!-- <script>$1').replace('<!-- End PostHog -->', '--> <!-- End PostHog -->')
  assert.notEqual(commented, html)
  assert.deepEqual(analyticsProblems(commented), [NO_LOADER])
  // A guard that always returns: the key is there and window.posthog is never defined.
  const guarded = html.replace("if (!key || key.charAt(0) === '%') return", 'return')
  assert.notEqual(guarded, html)
  assert.deepEqual(analyticsProblems(guarded), ['the PostHog loader is on the page and does not start'])
  // The stub is defined, and would never fetch PostHog's library.
  const noFetch = html.replace('s.api_host+"/static/array.js"', '""')
  assert.notEqual(noFetch, html)
  assert.deepEqual(analyticsProblems(noFetch), ['the PostHog loader does not ask for the PostHog library'])
  // A script type a browser does not run, or inside a template.
  const asData = html.replace(/<script>(\s*\(function \(\) \{\s*var key)/, '<script type="text/plain">$1')
  assert.notEqual(asData, html)
  assert.deepEqual(analyticsProblems(asData), [NO_LOADER])
  const inTemplate = html.replace(/<script>(\s*\(function \(\) \{\s*var key)/, '<template><script>$1').replace('<!-- End PostHog -->', '</template>')
  assert.deepEqual(analyticsProblems(inTemplate), [NO_LOADER])
})

test('the loader is run with no console, no process and a time limit', () => {
  const html = builtPage(MADE_UP_KEY)
  const guard = "if (!key || key.charAt(0) === '%') return"
  // Each of these throws or hangs inside the check; none reaches this process.
  for (const extra of ['console.log(key)', 'process.exit(0)', 'require("node:fs")', 'for (;;) {}']) {
    const tampered = html.replace(guard, `${extra}; ${guard}`)
    assert.notEqual(tampered, html)
    assert.deepEqual(analyticsProblems(tampered), ['the PostHog loader is on the page and does not start'])
  }
})

test('a page that lost the Cloudflare script or its token stops the deploy', () => {
  const html = builtPage(MADE_UP_KEY)
  const withoutBeacon = html.split('<!-- Cloudflare Web Analytics -->')[0] + html.split('<!-- End Cloudflare Web Analytics -->')[1]
  assert.deepEqual(analyticsProblems(withoutBeacon), [NO_BEACON])
  const withoutToken = html.replace(/data-cf-beacon='[^']*'/, "data-cf-beacon='{}'")
  assert.deepEqual(analyticsProblems(withoutToken), ['the Cloudflare Web Analytics script has no site token'])
  // Commented out, or under an attribute a browser does not load from.
  const tag = html.match(/<script defer src='https:\/\/static\.cloudflareinsights[^>]*><\/script>/)[0]
  assert.deepEqual(analyticsProblems(html.replace(tag, `<!-- ${tag} -->`)), [NO_BEACON])
  assert.deepEqual(analyticsProblems(html.replace(tag, tag.replace(' src=', ' data-src='))), [NO_BEACON])
  assert.deepEqual(analyticsProblems(html.replace(tag, tag.replace('<script defer', '<script type="application/json" defer'))), [NO_BEACON])
  assert.deepEqual(analyticsProblems(html.replace(tag, `<template>${tag}</template>`)), [NO_BEACON])
})

test('the same trackers written with different spacing and quotes still pass', () => {
  const html = builtPage(MADE_UP_KEY)
  const respaced = html
    .replace("<script defer src='https://static.cloudflareinsights.com/beacon.min.js'", '<script defer src = "https://static.cloudflareinsights.com/beacon.min.js"')
    .replace('{"token": "', '{ "token" : "')
    .replace(`var key = '${MADE_UP_KEY}'`, `var key="${MADE_UP_KEY}"`)
  assert.notEqual(respaced, html)
  assert.deepEqual(analyticsProblems(respaced), [])
  const unquoted = html.replace("src='https://static.cloudflareinsights.com/beacon.min.js'", 'type=text/javascript src=https://static.cloudflareinsights.com/beacon.min.js')
  assert.notEqual(unquoted, html)
  assert.deepEqual(analyticsProblems(unquoted), [])
})

test('a page with neither tracker reports both', () => {
  assert.deepEqual(analyticsProblems('<html><head></head><body><div id="root"></div></body></html>'), [NO_BEACON, NO_LOADER])
})

test('every built page is checked, whatever it contains, apart from 404.html', (t) => {
  const dist = mkdtempSync(join(tmpdir(), 'analytics-check-'))
  t.after(() => rmSync(dist, { recursive: true, force: true }))
  const good = builtPage(MADE_UP_KEY)
  mkdirSync(join(dist, 'news'))
  writeFileSync(join(dist, 'index.html'), good)
  writeFileSync(join(dist, 'news', 'index.html'), good)
  writeFileSync(join(dist, '404.html'), '<html><head></head><body></body></html>')
  assert.deepEqual(checkBuild(dist), { checked: 2, failures: [] })
  assert.equal(analyticsVerdict(dist).ok, true)

  // A page with no app root and no trackers is not skipped.
  writeFileSync(join(dist, 'news', 'extra.html'), '<html><head></head><body><main>Static</main></body></html>')
  const { checked, failures } = checkBuild(dist)
  assert.equal(checked, 3)
  assert.deepEqual(failures, [{ file: join('news', 'extra.html'), problems: [NO_BEACON, NO_LOADER] }])

  const stopped = analyticsVerdict(dist)
  assert.equal(stopped.ok, false)
  assert.match(stopped.message, /Deploy stopped/)
  assert.match(stopped.message, /VITE_POSTHOG_KEY/)
  assert.equal(stopped.message.includes(MADE_UP_KEY), false)

  // The deliberate override lets it through, and still says what is wrong.
  const allowed = analyticsVerdict(dist, { allowOff: true })
  assert.equal(allowed.ok, true)
  assert.equal(allowed.warning, true)
  assert.match(allowed.message, /WARNING/)
  assert.match(allowed.message, /extra\.html/)
})

test('a build with no key, no pages or no folder is refused', (t) => {
  const dist = mkdtempSync(join(tmpdir(), 'analytics-check-'))
  t.after(() => rmSync(dist, { recursive: true, force: true }))
  assert.equal(analyticsVerdict(join(dist, 'missing')).ok, false)
  assert.equal(analyticsVerdict(dist).ok, false)
  writeFileSync(join(dist, 'index.html'), builtPage('%VITE_POSTHOG_KEY%'))
  const verdict = analyticsVerdict(dist)
  assert.equal(verdict.ok, false)
  assert.match(verdict.message, /every page/)
})

test('the deploy script runs the check on the folder it publishes, before publishing', () => {
  const source = readFileSync(new URL('./deploy.mjs', import.meta.url), 'utf8')
  const check = source.indexOf('analyticsVerdict(DIST')
  assert.ok(check > 0)
  // The last mention is the call itself; earlier ones are in the file's opening comment.
  assert.ok(check < source.lastIndexOf('ghpages.publish('))
  // Skipped only when the deploy test publishes to a folder on this machine.
  assert.match(source, /const publishesToLocalFolder = Boolean\(testRepo\) && isAbsolute\(testRepo\) && existsSync\(testRepo\) && statSync\(testRepo\)\.isDirectory\(\)/)
  assert.match(source, /if \(!publishesToLocalFolder\) \{\s*const verdict = analyticsVerdict\(DIST/)
})
