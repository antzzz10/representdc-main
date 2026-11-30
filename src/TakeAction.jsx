import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Icon from './components/Icon'
import StayInTheLoop from './components/StayInTheLoop'
import { TRACKER_WAY } from './data/followWays'
import { CHECKED, MEMBER_LOOKUP, PLACES, WAYS } from './data/joinPaths'
import { CALENDARS, shortDate, upcomingEvents } from './data/statehoodEvents'
import { matchGroups, partnerName, showsLookup } from './lib/matcher'
import './App.css'
import './TakeAction.css'

// The "Statehood activist" path: two questions, then the statehood groups that fit, each
// with a button that opens that group's own sign-up page
// (decisions/2026-07-28-take-action-matcher-scope.md; the answers of 2026-11-29 are in
// src/data/joinPaths.js). The four link cards that were this page until then sit below,
// under "Tools".
const TOOLS = [
  {
    icon: 'book-open',
    title: 'Talking points',
    body: 'What Congress has done to D.C., category by category.',
    to: '/the-case',
  },
  {
    icon: TRACKER_WAY.icon,
    title: 'Bill tracker',
    body: TRACKER_WAY.body,
    href: TRACKER_WAY.href,
  },
  {
    icon: 'scroll-text',
    title: 'Statehood bill',
    // The statehood bill page's own h1
    body: 'Who is behind the Washington, D.C. Admission Act.',
    to: '/statehood-bill',
  },
  {
    icon: 'users',
    // The same card as on StatehoodCurious.jsx
    title: 'The Statehood Partner Map',
    body: 'The organizations working on statehood.',
    to: '/statehood-partner-map',
  },
]

function ToolCard({ tool }) {
  const inner = (
    <>
      <Icon name={tool.icon} size={28} />
      <h3>{tool.title}</h3>
      <p>{tool.body}</p>
    </>
  )
  return tool.to ? (
    <Link className="preview-card preview-card-live" to={tool.to}>{inner}</Link>
  ) : (
    <a className="preview-card preview-card-live" href={tool.href}>{inner}</a>
  )
}

// One question: a native radio group drawn as cards, so it works by keyboard and screen
// reader with no extra code.
function Question({ legend, name, options, value, onChange, wide = false }) {
  return (
    <fieldset className="ta-question">
      <legend>{legend}</legend>
      <div className={wide ? 'ta-options ta-options-two' : 'ta-options'}>
        {options.map((o) => (
          <label key={o.key} className="ta-option">
            <input type="radio" name={name} value={o.key} checked={value === o.key} onChange={() => onChange(o.key)} />
            <span>
              {o.icon && <Icon name={o.icon} size={20} />}
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function GroupCard({ group }) {
  return (
    <li className="ta-card">
      <h3>{group.name}</h3>
      {group.why && <p className="ta-why">{group.why}</p>}
      {group.path.about && <p>{group.path.about}</p>}
      {/* The name starts with the words on the button and adds the group, so two "Join their
          list" buttons are told apart in a screen reader's list of links. */}
      <a className="ta-button" href={group.path.href} aria-label={`${group.path.cta}: ${group.name}`}>
        {group.path.cta} <Icon name="external-link" size={16} />
      </a>
      {group.others.length > 0 && (
        <p className="ta-also">
          Also:{' '}
          {group.others.map((o) => (
            <a key={o.key} href={o.href} aria-label={`${o.label}: ${group.name}`}>{o.label}</a>
          ))}
        </p>
      )}
    </li>
  )
}

function MemberLookupCard() {
  return (
    <div className="ta-card ta-card-lead">
      <h3>{MEMBER_LOOKUP.title}</h3>
      <p>{MEMBER_LOOKUP.body}</p>
      <Link className="ta-button ta-button-red" to={MEMBER_LOOKUP.to}>
        {MEMBER_LOOKUP.cta} <Icon name="arrow-right" size={16} />
      </Link>
    </div>
  )
}

function Events() {
  const events = upcomingEvents()
  return (
    <>
      {events.length > 0 ? (
        <ul className="ta-list">
          {events.map((e) => (
            <li className="ta-card ta-event" key={e.href}>
              <span className="ta-event-date">{shortDate(e.date)}</span>
              <div>
                <h3>{e.title}</h3>
                <p>{[e.time, e.place, partnerName(e.hostId)].filter(Boolean).join(' · ')}</p>
                <a className="ta-button" href={e.href} aria-label={`Event details: ${e.title}`}>
                  Event details <Icon name="external-link" size={16} />
                </a>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ta-count">No statehood events listed right now.</p>
      )}
      <h3 className="ta-subhead">Partner calendars, all topics</h3>
      <ul className="ta-links">
        {CALENDARS.map((c) => (
          <li key={c.hostId}><a href={c.href}>{partnerName(c.hostId)} events</a></li>
        ))}
      </ul>
    </>
  )
}

function Results({ way, place }) {
  const lookup = showsLookup(place) && <MemberLookupCard />
  if (way === 'events') return <>{lookup}<Events /></>
  const groups = matchGroups(way, place)
  return (
    <>
      {lookup}
      <p className="ta-count">{groups.length} {groups.length === 1 ? 'group' : 'groups'}</p>
      <ul className="ta-list">
        {groups.map((g) => <GroupCard key={g.id} group={g} />)}
      </ul>
      <p className="ta-checked">Links checked {shortDate(CHECKED)}</p>
    </>
  )
}

function TakeAction() {
  const [way, setWay] = useState(null)
  const [place, setPlace] = useState(null)
  const id = useId()
  const wayLabel = WAYS.find((w) => w.key === way)?.label

  return (
    <div className="app">
      <Nav />
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Statehood activist</span>
          <h1>Take action</h1>
        </div>
      </header>
      <section className="impact-section">
        <div className="container">
          <div className="ta-matcher">
            <Question legend="How do you want to help?" name={`${id}-way`} options={WAYS} value={way} onChange={setWay} />
            <Question legend="Where do you live?" name={`${id}-place`} options={PLACES} value={place} onChange={setPlace} wide />
            {/* Announced when the answer changes; the heading names what is listed. */}
            <div className="ta-results" aria-live="polite">
              {way && (
                <>
                  <h2>{wayLabel}</h2>
                  <Results way={way} place={place ?? 'dc'} />
                </>
              )}
            </div>
          </div>
          <h2 className="row-heading">Tools</h2>
          <div className="preview-grid">
            {TOOLS.map((tool) => <ToolCard key={tool.title} tool={tool} />)}
          </div>
          <StayInTheLoop />
        </div>
      </section>
      <Footer />
    </div>
  )
}

export default TakeAction
