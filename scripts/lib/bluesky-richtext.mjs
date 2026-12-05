// Finds the hashtags and @mentions in a Bluesky post and says where they are.
//
// Bluesky shows a hashtag or a mention as a real one (clickable, searchable, and for a
// mention, a notification to that account) only when the record carries a "facet" for it,
// located by UTF-8 BYTE offsets, start inclusive and end exclusive. Without one it is
// plain text: until 2026-12-05 every #DCstatehood this script posted was plain text.
//
// Pure functions, no network: the posting script resolves each handle to its account id
// and builds the record. Kept apart so the offsets can be tested.

const encoder = new TextEncoder();

/** UTF-8 byte offset of a character index in `text`. */
export function byteOffset(text, charIndex) {
  return encoder.encode(text.slice(0, charIndex)).length;
}

/** The exact text a facet covers, cut from the bytes: what a test compares. */
export function sliceBytes(text, { byteStart, byteEnd }) {
  return new TextDecoder().decode(encoder.encode(text).slice(byteStart, byteEnd));
}

// A tag or mention starts the post or follows a space or an opening bracket, so
// "a#b", "name@example.org" (an email) and a URL fragment are left alone.
const BEFORE = '(?<=^|[\\s(\\[])';

/**
 * Hashtags: "#" then letters, digits or underscores, at least one of them not a digit
 * ("#1" is not a tag). Trailing punctuation is not part of the tag. Returns
 * [{ start, end, tag }] in character offsets; `tag` has no "#".
 */
export function findTags(text) {
  const found = [];
  for (const m of text.matchAll(new RegExp(`${BEFORE}#([\\p{L}\\p{N}_]+)`, 'gu'))) {
    const tag = m[1];
    if (/^\p{N}+$/u.test(tag)) continue;
    if ([...tag].length > 64) continue;
    found.push({ start: m.index, end: m.index + 1 + tag.length, tag });
  }
  return found;
}

const HANDLE = /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;

/**
 * Mentions: "@" then a full handle (a domain name: "name.bsky.social", "x.house.gov").
 * The whole word after the "@" is judged, less closing punctuation, so a mistyped handle
 * is never cut down to a shorter one that happens to exist ("@a.bsky.social_x" must not
 * notify @a.bsky.social). Returns [{ start, end, handle }] in character offsets, the span
 * covering the "@"; a word with a dot in it that is not a valid handle comes back as
 * { start, end, handle, invalid: true } so the caller can stop. "@everyone" (no dot) is
 * ordinary text.
 */
export function findMentions(text) {
  const found = [];
  for (const m of text.matchAll(new RegExp(`${BEFORE}@(\\S+)`, 'g'))) {
    const word = m[1].replace(/[.,;:!?'"’”)\]]+$/, '');
    if (!word.includes('.')) continue;
    const span = { start: m.index, end: m.index + 1 + word.length, handle: word.toLowerCase() };
    found.push(HANDLE.test(word) ? span : { ...span, invalid: true });
  }
  return found;
}

/** Drops any span that lies inside, or overlaps, one of `taken` (character offsets). */
export function outside(spans, taken) {
  return spans.filter((s) => !taken.some((t) => s.start < t.end && t.start < s.end));
}

/** A tag facet, ready for the record. */
export function tagFacet(text, { start, end, tag }) {
  return {
    index: { byteStart: byteOffset(text, start), byteEnd: byteOffset(text, end) },
    features: [{ $type: 'app.bsky.richtext.facet#tag', tag }],
  };
}

/** A mention facet, ready for the record. `did` is the account id the handle resolved to. */
export function mentionFacet(text, { start, end }, did) {
  if (!/^did:(plc|web):[a-zA-Z0-9._:%-]+$/.test(did || '')) throw new Error('not an account id');
  return {
    index: { byteStart: byteOffset(text, start), byteEnd: byteOffset(text, end) },
    features: [{ $type: 'app.bsky.richtext.facet#mention', did }],
  };
}

/**
 * The record key of a post on `handle`'s own account, from its bsky.app address or its
 * at:// address. null for anything else: replies go only under the account's own posts.
 */
export function ownPostKey(address, handle, did = null) {
  const value = String(address || '').trim();
  const web = value.match(/^https:\/\/bsky\.app\/profile\/([^/]+)\/post\/([a-z0-9]{6,20})\/?$/i);
  const at = value.match(/^at:\/\/([^/]+)\/app\.bsky\.feed\.post\/([a-z0-9]{6,20})$/i);
  const hit = web || at;
  if (!hit) return null;
  const owner = hit[1].toLowerCase();
  if (owner !== handle.toLowerCase() && owner !== String(did || '').toLowerCase()) return null;
  return hit[2];
}
