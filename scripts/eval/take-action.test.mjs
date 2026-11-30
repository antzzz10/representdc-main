// The Take Action page's data: every group named is on the partner map, every link is an
// https address, and the rules Andria set on 2026-11-29 hold. A renamed or removed group,
// or a party page added without its reason, would otherwise slip through silently.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHECKED, JOIN_PATHS, MEMBER_LOOKUP, PLACES, WAYS, WHY_LISTED } from '../../src/data/joinPaths.js';
import { CALENDARS, EVENTS, shortDate, todayInDC, upcomingEvents } from '../../src/data/statehoodEvents.js';
import { DATA } from '../../src/data/statehoodPartners.js';
import { matchGroups, partnerName, showsLookup } from '../../src/lib/matcher.js';

const partners = Object.values(DATA).flat();
const byId = (id) => partners.filter((p) => p.id === id);
const wayKeys = WAYS.map((w) => w.key);
const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

test('every group with a way to join is on the partner map once, and is not this site', () => {
  assert.ok(Object.keys(JOIN_PATHS).length > 0);
  for (const id of Object.keys(JOIN_PATHS)) {
    assert.equal(byId(id).length, 1, `${id} should be on the partner map exactly once`);
    assert.notEqual(byId(id)[0].self, true);
  }
});

test('every way is a known one, with a button and an https link', () => {
  for (const [id, paths] of Object.entries(JOIN_PATHS)) {
    assert.ok(Object.keys(paths).length > 0, `${id} lists no way to join`);
    for (const [way, path] of Object.entries(paths)) {
      assert.ok(wayKeys.includes(way), `${id}: "${way}" is not one of the choices`);
      assert.equal(new URL(path.href).protocol, 'https:', `${id} ${way}`);
      assert.ok(path.cta.trim(), `${id} ${way} has no button text`);
      if (path.about !== undefined) assert.ok(path.about.trim());
    }
  }
  assert.ok(isDay(CHECKED));
});

test('every choice except events returns at least one group, each once', () => {
  for (const way of wayKeys.filter((k) => k !== 'events')) {
    for (const place of PLACES.map((p) => p.key)) {
      const groups = matchGroups(way, place);
      assert.ok(groups.length > 0, `${way} / ${place} is empty`);
      assert.equal(new Set(groups.map((g) => g.id)).size, groups.length);
      for (const g of groups) assert.ok(g.name && g.path.href);
    }
  }
});

test('"Outside D.C." hides nothing and puts national groups first', () => {
  for (const way of wayKeys) {
    const inDc = matchGroups(way, 'dc');
    const outside = matchGroups(way, 'outside');
    assert.deepEqual(outside.map((g) => g.id).sort(), inDc.map((g) => g.id).sort());
    const firstLocal = outside.findIndex((g) => g.scope !== 'national');
    if (firstLocal !== -1) assert.ok(outside.slice(firstLocal).every((g) => g.scope !== 'national'));
  }
});

test('the "Also" links are the group\'s other ways, never the one already shown', () => {
  const [freeDc] = matchGroups('volunteer').filter((g) => g.id === 'free-dc');
  assert.deepEqual(freeDc.others.map((o) => o.key), ['email', 'donate']);
});

test('a party body is listed only for a statehood action, and says why it is listed', () => {
  const partyIds = partners.filter((p) => p.col === 'party').map((p) => p.id);
  assert.ok(partyIds.length > 0);
  for (const id of partyIds) {
    const paths = JOIN_PATHS[id];
    if (!paths) continue;
    assert.deepEqual(Object.keys(paths), ['act'], `${id} is listed for more than a statehood action`);
    assert.ok(WHY_LISTED[id]?.trim(), `${id} is listed without saying why`);
  }
  for (const id of Object.keys(WHY_LISTED)) assert.ok(JOIN_PATHS[id], `${id} has a reason but no entry`);
});

test('a national ally is listed only for an action', () => {
  for (const p of DATA.outer) {
    if (JOIN_PATHS[p.id]) assert.deepEqual(Object.keys(JOIN_PATHS[p.id]), ['act']);
  }
});

test('events and calendars name a group on the map and link to https', () => {
  for (const e of EVENTS) {
    assert.ok(partnerName(e.hostId), `${e.title}: host is not on the partner map`);
    assert.equal(new URL(e.href).protocol, 'https:');
    assert.ok(isDay(e.date) && isDay(e.checked) && e.title.trim());
  }
  assert.ok(CALENDARS.length > 0, 'the events section would be blank with no events listed');
  for (const c of CALENDARS) {
    assert.ok(partnerName(c.hostId));
    assert.equal(new URL(c.href).protocol, 'https:');
  }
});

test('an event shows through its own day in D.C. and is gone the day after', () => {
  const events = [
    { title: 'b', date: '2027-01-05' },
    { title: 'a', date: '2027-01-03' },
    { title: 'bad', date: 'January 3' },
  ];
  // 11:30 PM on January 3 in D.C. is already January 4 in UTC.
  const lateOnTheDay = new Date('2027-01-04T04:30:00Z');
  assert.equal(todayInDC(lateOnTheDay), '2027-01-03');
  assert.deepEqual(upcomingEvents(events, lateOnTheDay).map((e) => e.title), ['a', 'b']);
  assert.deepEqual(upcomingEvents(events, new Date('2027-01-04T05:30:00Z')).map((e) => e.title), ['b']);
  assert.deepEqual(upcomingEvents(events, new Date('2027-02-01T12:00:00Z')), []);
});

test('dates read short, with the year only when it is not this year', () => {
  const now = new Date('2026-11-29T15:00:00Z');
  assert.equal(shortDate('2026-11-29', now), 'Nov 29');
  assert.equal(shortDate('2027-01-03', now), 'Jan 3, 2027');
});

test('the lookup card points at the statehood bill page', () => {
  assert.equal(MEMBER_LOOKUP.to, '/statehood-bill');
});

test('outside D.C. the member lookup shows for every choice, events included; in D.C. it does not', () => {
  assert.equal(showsLookup('outside'), true);
  assert.equal(showsLookup('dc'), false);
});

// The category "act" does not by itself say an action is about statehood. These are the
// pages a person read and found to be about statehood or home rule. Adding a party or
// national action, or changing one of these links, fails here until it is read and added.
test('each party or national action is one that was read and found to be about statehood', () => {
  const reviewed = {
    'dc-dems-statehood': 'https://www.dcdemocraticparty.org/dcstatehood',
    aclu: 'https://action.aclu.org/send-message/congress-support-dc-statehood-now',
  };
  const needsReview = partners.filter((p) => p.col === 'party' || DATA.outer.includes(p)).map((p) => p.id);
  const listed = needsReview.filter((id) => JOIN_PATHS[id]);
  assert.deepEqual(listed.sort(), Object.keys(reviewed).sort());
  for (const id of listed) assert.equal(JOIN_PATHS[id].act.href, reviewed[id]);
});
