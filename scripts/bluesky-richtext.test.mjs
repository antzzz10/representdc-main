// Offsets are the whole risk here: Bluesky locates a tag or mention by UTF-8 bytes, and a
// post with a curly apostrophe, an accent or an emoji has more bytes than characters.
import test from 'node:test';
import assert from 'node:assert/strict';
import { findTags, findMentions, outside, tagFacet, mentionFacet, sliceBytes, ownPostKey } from './lib/bluesky-richtext.mjs';

const DID = 'did:plc:abcdefghijklmnopqrstuvwx';

test('tags: found, and the bytes cut back to the exact tag', () => {
  const text = 'Massachusetts’s 9 members 🎉 back it. José agrees! #DCstatehood (#51stState), not #1 or a#b.';
  const tags = findTags(text);
  assert.deepEqual(tags.map((t) => t.tag), ['DCstatehood', '51stState']);
  for (const t of tags) {
    const facet = tagFacet(text, t);
    assert.equal(sliceBytes(text, facet.index), `#${t.tag}`);
    assert.notEqual(facet.index.byteStart, t.start, 'bytes and characters differ in this post');
    assert.deepEqual(facet.features, [{ $type: 'app.bsky.richtext.facet#tag', tag: t.tag }]);
  }
});

test('tags: a web address fragment and trailing punctuation are left alone', () => {
  assert.deepEqual(findTags('See representdc.org/page#top now').map((t) => t.tag), []);
  assert.deepEqual(findTags('Done. #DCstatehood.').map((t) => [t.tag, t.end - t.start]), [['DCstatehood', 12]]);
});

test('mentions: found with the @, lower-cased, bytes cut back to the exact text', () => {
  const text = 'Thank you — “twice” — @Casten.house.gov and (@repfletcher.bsky.social). Not me@example.org.';
  const mentions = findMentions(text);
  assert.deepEqual(mentions.map((m) => m.handle), ['casten.house.gov', 'repfletcher.bsky.social']);
  const facet = mentionFacet(text, mentions[0], DID);
  assert.equal(sliceBytes(text, facet.index), '@Casten.house.gov');
  assert.equal(sliceBytes(text, mentionFacet(text, mentions[1], DID).index), '@repfletcher.bsky.social');
  assert.deepEqual(facet.features, [{ $type: 'app.bsky.richtext.facet#mention', did: DID }]);
});

test('mentions: a bare word after @ is not a handle, and a bad account id is refused', () => {
  assert.deepEqual(findMentions('hello @everyone and @ nobody'), []);
  assert.throws(() => mentionFacet('@a.b', { start: 0, end: 4 }, 'casten.house.gov'));
  assert.throws(() => mentionFacet('@a.b', { start: 0, end: 4 }, undefined));
});

test('mentions: a mistyped handle is reported, never cut down to a shorter real one', () => {
  assert.deepEqual(findMentions('Hi @foo.bsky.social_bad there'), [{ start: 3, end: 23, handle: 'foo.bsky.social_bad', invalid: true }]);
  assert.deepEqual(findMentions('Hi @-bad.example.'), [{ start: 3, end: 16, handle: '-bad.example', invalid: true }]);
  assert.deepEqual(findMentions('Thanks (@meng.house.gov)!').map((m) => [m.handle, m.invalid]), [['meng.house.gov', undefined]]);
});

test('a # or @ inside a link is left to the link', () => {
  const text = 'See https://example.org/(#statehood) and https://example.org/(@foo.bsky.social) #DCstatehood';
  const link1 = { start: 4, end: 36 };
  const link2 = { start: 41, end: 79 };
  assert.equal(text.slice(link1.start, link1.end), 'https://example.org/(#statehood)');
  assert.equal(text.slice(link2.start, link2.end), 'https://example.org/(@foo.bsky.social)');
  assert.deepEqual(outside(findTags(text), [link1, link2]).map((t) => t.tag), ['DCstatehood']);
  assert.deepEqual(outside(findMentions(text), [link1, link2]), []);
});

test('replies: only a post on the account itself is accepted', () => {
  const me = 'bills.representdc.org';
  assert.equal(ownPostKey(`https://bsky.app/profile/${me}/post/3n3x37cnv2x2f`, me), '3n3x37cnv2x2f');
  assert.equal(ownPostKey(`at://${DID}/app.bsky.feed.post/3n3x37cnv2x2f`, me, DID), '3n3x37cnv2x2f');
  assert.equal(ownPostKey('https://bsky.app/profile/someone.else/post/3n3x37cnv2x2f', me, DID), null);
  assert.equal(ownPostKey(`https://evil.example/profile/${me}/post/3n3x37cnv2x2f`, me), null);
  assert.equal(ownPostKey('', me), null);
});
