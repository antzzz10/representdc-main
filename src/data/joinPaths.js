// How a person can join each group on the partner map: the data behind the two questions
// on /take-action (TAKE-ACTION-MATCHER-PRD.md, decisions/2026-07-28-take-action-matcher-scope.md).
//
// Each key is a group's `id` in statehoodPartners.js, which supplies its name and whether it
// is a D.C. or a national group. Each entry lists only the ways found on the group's own
// site on CHECKED, each with the page it was found on. A way that could not be confirmed
// is left out, never guessed. Groups with no public way to join have no entry and stay on
// the map only.
//
// Rules for what is listed (Andria, 2026-11-29):
// - A national ally appears only where it has an action about D.C. statehood itself.
// - A party body appears only for its statehood action, with `why` saying why it is
//   listed, so the page does not read as backing a party. Party-wide volunteer, events and
//   donation pages are left out.
// - General government newsletters and hearing calendars are left out; the District's
//   statehood site is in.
// - Left out after the check: a donation link that goes to a personal payment account, a
//   volunteer link that returned an error, forms meant for candidates and officials, and a
//   group whose site shows no activity since 2019.
//
// These links go out of date faster than a group's description. Check a link again before
// changing one, and move CHECKED only after re-checking every entry.
export const CHECKED = '2026-11-29'

// The choices in the first question, in the order shown. `short` is the same choice as a
// link under a group's card ("Also: Email list, Donate").
export const WAYS = [
  { key: 'volunteer', label: 'Volunteer or join', short: 'Volunteer or join', icon: 'hand-heart' },
  { key: 'email', label: 'Get email updates', short: 'Email list', icon: 'mail' },
  { key: 'events', label: 'Go to an event', short: 'Events', icon: 'calendar' },
  { key: 'act', label: 'Contact Congress or sign', short: 'Contact Congress', icon: 'megaphone' },
  { key: 'donate', label: 'Donate', short: 'Donate', icon: 'heart' },
]

// The choices in the second question. It hides nothing: it sets the order, and outside
// D.C. it puts the member lookup first.
export const PLACES = [
  { key: 'dc', label: 'In D.C.' },
  { key: 'outside', label: 'Outside D.C.' },
]

// `cta` is the button, `href` the group's own page. `about` is one short line under the
// group's name for that way, used only where the button alone would not say enough.
export const JOIN_PATHS = {
  'dc-vote': {
    volunteer: { cta: 'Volunteer with DC Vote', href: 'https://www.dcvote.org/volunteer/' },
    email: { cta: 'Join their list', href: 'https://secure.everyaction.com/3ZM6w-dtx0qU65CDjuFhnA2' },
    donate: { cta: 'Donate to DC Vote', href: 'https://www.dcvote.org/donate/' },
  },
  'neighbors-united': {
    email: { cta: 'Join their list', href: 'https://www.the51st.org/toolkit' },
    act: { cta: 'Open the outreach toolkit', href: 'https://www.the51st.org/toolkit', about: 'Scripts for calling and emailing senators.' },
  },
  'statehood-pac': {
    act: { cta: 'Sign the petition', href: 'https://www.dcstatehoodpac.com/petition' },
    donate: { cta: 'Donate to the PAC', href: 'https://www.dcstatehoodpac.com/' },
  },
  'together-for-dc': {
    email: { cta: 'Join their list', href: 'https://togetherfordc.org/' },
    act: { cta: 'Email Congress', href: 'https://togetherfordc.org/take-action/' },
  },
  'new-columbia-statehood-commission': {
    email: { cta: 'Get statehood.dc.gov updates', href: 'https://statehood.dc.gov/' },
  },
  'dc-dems-statehood': {
    act: { cta: 'Open the action toolkit', href: 'https://www.dcdemocraticparty.org/dcstatehood' },
  },
  'free-dc': {
    volunteer: { cta: 'See orientation dates', href: 'https://freedcproject.org/event-list?category=Orientation', about: 'New volunteers start with an orientation.' },
    email: { cta: 'Join their list', href: 'https://freedcproject.org/sign-up' },
    donate: { cta: 'Donate to Free DC', href: 'https://secure.actblue.com/donate/free-dc-action' },
  },
  'dc-appleseed': {
    email: { cta: 'Get monthly updates', href: 'https://www.dcappleseed.org/' },
    donate: { cta: 'Donate to DC Appleseed', href: 'https://www.dcappleseed.org/support' },
  },
  dcfpi: {
    email: { cta: 'Join their list', href: 'https://dcfpi.org/' },
    donate: { cta: 'Donate to DCFPI', href: 'https://secure.qgiv.com/for/dcfiscalpolicyinstitute' },
  },
  'anacostia-cc': {
    email: { cta: 'Join their list', href: 'https://accdc.info/' },
  },
  'fair-budget-coalition': {
    volunteer: { cta: 'Apply to join', href: 'https://fairbudget.org/join/', about: 'Membership, with dues.' },
    email: { cta: 'Join their list', href: 'https://fairbudget.org/sign-up/' },
    donate: { cta: 'Donate to Fair Budget', href: 'https://fairbudget.org/give/' },
  },
  'lwv-dc': {
    volunteer: { cta: 'Join LWV DC', href: 'https://www.lwvdc.org/content.aspx?club_id=263021&page_id=22&module_id=611178', about: 'Join the League as a member.' },
    email: { cta: 'Join their list', href: 'https://www.lwvdc.org/content.aspx?club_id=263021&page_id=230' },
    act: { cta: 'Sign the petition', href: 'https://www.lwvdc.org/content.aspx?club_id=263021&page_id=22&module_id=666156' },
    donate: { cta: 'Donate to LWV DC', href: 'https://www.lwvdc.org/content.aspx?club_id=263021&page_id=301' },
  },
  'aclu-dc': {
    email: { cta: 'Join their list', href: 'https://www.acludc.org/' },
    donate: { cta: 'Donate to ACLU DC', href: 'https://action.aclu.org/secure/support-aclu-dc' },
  },
  // The one statehood action found from a national ally. ACLU DC links to the same page,
  // so it is listed once, here.
  aclu: {
    act: { cta: 'Send the message', href: 'https://action.aclu.org/send-message/congress-support-dc-statehood-now', about: 'A message to Congress: support D.C. statehood now.' },
  },
}

// Why a party body is on the page, shown on its card, so the listing does not read as
// backing a party (Andria, 2026-11-29). Checked against the party's own text on CHECKED:
// the 2024 Democratic Party Platform says "We unequivocally support statehood for D.C.",
// and the committee's page says it works to "protect DC Home Rule, push for Statehood".
// The D.C. party's site does not call statehood core to its mission, so this does not
// either. The other parties D.C. registers voters in were checked the same day: neither
// had a statehood action to link to, so neither is listed here.
export const WHY_LISTED = {
  'dc-dems-statehood': 'Listed because statehood is in the Democratic Party\'s national platform and this committee works on statehood and home rule.',
}

// This site's own lookup, shown first to a visitor outside D.C.: their members of Congress
// have a vote, and the lookup shows who has not signed on to the statehood bill. The link
// goes to the top of that page, not to the lookup's own heading: the lookup is drawn only
// once its data has loaded, so a link to the heading would land at the top anyway.
export const MEMBER_LOOKUP = {
  title: 'Your members of Congress',
  body: 'See who has not signed on to the statehood bill.',
  cta: 'Look up your members',
  to: '/statehood-bill',
}
