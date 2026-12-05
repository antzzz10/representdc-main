// The social links on the partner map: only known platforms, and each link on its
// platform's own host, so a typo cannot send a visitor somewhere else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DATA, SOCIAL } from '../../src/data/statehoodPartners.js';

const HOSTS = {
  bluesky: ['bsky.app'],
  x: ['x.com'],
  instagram: ['www.instagram.com'],
  facebook: ['www.facebook.com'],
  threads: ['www.threads.net', 'www.threads.com'],
  linkedin: ['www.linkedin.com'],
  youtube: ['www.youtube.com', 'youtube.com'],
};
const partners = Object.values(DATA).flat();

test('partner map: every platform has a host rule', () => {
  assert.deepEqual(SOCIAL.map((n) => n.key).sort(), Object.keys(HOSTS).sort());
});

test('partner map: social links are https, on the right host, and name an account', () => {
  for (const org of partners) {
    for (const [key, link] of Object.entries(org.social ?? {})) {
      assert.ok(HOSTS[key], `${org.id}: unknown platform ${key}`);
      const url = new URL(link);
      assert.equal(url.protocol, 'https:', `${org.id} ${key}`);
      assert.ok(HOSTS[key].includes(url.hostname), `${org.id} ${key}: ${url.hostname}`);
      assert.ok(url.pathname.replace(/\//g, '').length > 1, `${org.id} ${key}: no account in the link`);
      assert.equal(url.search, '', `${org.id} ${key}: tracking text in the link`);
    }
  }
});

test('partner map: a personal LinkedIn profile is not listed as a group account', () => {
  for (const org of partners) {
    assert.doesNotMatch(org.social?.linkedin ?? '', /linkedin\.com\/in\//, org.id);
  }
});

test('partner map: ids are unique', () => {
  const ids = partners.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
});
