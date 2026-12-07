import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './App.css'
import './Home.css'
import { useBillStats } from './hooks/useBillStats'
import { useNewsFeed } from './hooks/useNewsFeed'
import { useStatehoodCosponsors } from './hooks/useStatehoodBillData'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Icon from './components/Icon'
import { NEWS_PHOTO } from './data/newsPhoto'
import { STATEHOOD_BILL_IS } from './data/statehoodBillCopy'
import { newsCard, congressCard, statehoodLine, threatSplit, movedMeasures } from './lib/homeLatest'
import { track, EVENTS } from './lib/analytics'

// The home page is one screen and a bit: what is new, then four paths, then the partner
// map (Andria, 2026-12-06: lead with what only this site has, and show it at once). The
// explainer, the case for statehood and the tracker each have their own page.
//
// One page, two layouts (Andria, 2026-12-06: "the mobile site works well but now the
// desktop site is too brief"). A phone gets the compact page: the two "Latest" cards, the
// paths, the partner map. A wide screen (Andria, 2026-12-07) gets a banner image in the
// header, the paths straight after it, then two
// columns: the bills and why they matter on the left, the statehood bill and why it
// matters on the right. News is a link there, not a card: the home page reprints no
// outlet's words. Elements marked `wide-only` or `narrow-only` are hidden by Home.css on
// the other layout (display: none, so nothing is read or focused twice).

// Records which link was used: one fixed label, nothing else. Handed to the browser to
// send as the page changes, so the link itself is never held up. Covers a plain click and
// a middle click that opens a new tab, like the site-wide link listener.
const recordClick = (event, properties) => {
  const record = (e) => {
    if (e.type === 'auxclick' && e.button !== 1) return
    track(event, properties, { leaving: true })
  }
  return { onClick: record, onAuxClick: record }
}
const pickerClick = (path) => recordClick(EVENTS.PICKER_PATH_CHOSEN, { path })
const cardClick = (card) => recordClick(EVENTS.HOME_CARD_OPENED, { card })

// The cards judge freshness when they render: a summary drops off 72 hours after it was
// written and a figure a month after its last check. Nothing else re-renders a tab left
// open, so this does, every five minutes (the News page does the same).
function useClockTick() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), 5 * 60 * 1000)
    return () => clearInterval(timer)
  }, [])
}

function NewsCard({ feed, status }) {
  const card = status === 'ready' ? newsCard(feed) : { kind: 'none', stories: 0 }
  const stories = card.stories === 1 ? '1 story' : `${card.stories} stories`
  return (
    <Link className="latest-card narrow-only" to="/news" {...cardClick('news')}>
      <span className="latest-tag">
        <span className="latest-kind">
          {card.kind === 'summary' ? 'D.C. news · Automated summary' : 'D.C. news'}
        </span>
        {card.kind === 'summary' && card.date && <span className="latest-date">{card.date}</span>}
      </span>
      {card.kind === 'summary' && <span className="latest-text">{card.text}</span>}
      {card.kind === 'headline' && (
        <span className="latest-text">
          {card.text}
          {card.source && <span className="latest-source"> · {card.source}</span>}
        </span>
      )}
      <span className="latest-more">
        {card.kind === 'summary' && `Read it, with the ${stories} behind it`}
        {card.kind === 'headline' && `See all ${stories}`}
        {card.kind === 'none' && 'See the latest coverage'}
        <Icon name="arrow-right" size={15} />
      </span>
    </Link>
  )
}

// News on a wide screen: one line and a link. No summary and no headline is shown, so
// the home page carries none of an outlet's words (Andria, 2026-12-07, on the risk of
// redistributing news). The count and date are the feed's own.
function NewsLink({ feed, status }) {
  const card = status === 'ready' ? newsCard(feed) : { kind: 'none', stories: 0 }
  const stories = card.stories === 1 ? '1 story' : `${card.stories} stories`
  return (
    <Link className="map-link wide-only" to="/news" {...cardClick('news')}>
      <span className="picon"><Icon name="rss" size={19} /></span>
      <span className="map-link-text">
        <strong>D.C. news</strong>
        <span>
          {/* A count only beside a fresh summary and its date: without one, nothing here
              says how old the feed is, so the line makes no claim about it. */}
          {card.kind === 'summary' && card.date
            ? `${stories} from local outlets, with an automated summary · ${card.date}`
            : 'Statehood coverage from local outlets'}
        </span>
      </span>
      <Icon name="arrow-right" size={16} />
    </Link>
  )
}

const STAGE_WORDS = { 'passed-house': 'Passed House', 'passed-senate': 'Passed Senate' }

function CongressCard({ stats, congress }) {
  const { threats, statehood, checked, statehoodChecked } = congress
  const counts = statehoodLine(statehood)
  const split = threatSplit(stats)
  const moved = threats ? movedMeasures(stats) : []
  return (
    <div className="latest-card">
      <span className="latest-tag">
        <span className="latest-kind">In Congress</span>
        {checked && <span className="latest-date">Last checked {checked}</span>}
      </span>
      {threats && (
        <p className="latest-count">
          <span className="latest-number">{threats.count}</span>
          <span className="latest-count-label">{threats.label}</span>
        </p>
      )}
      {/* How far the measures have got, on a wide screen: a bar and the tracker's own words. */}
      {threats && split && (
        <div className="split wide-only">
          <div className="split-bar" aria-hidden="true">
            {split.segments.map((seg) => (
              <span key={seg.key} className={`split-seg split-${seg.key}`} style={{ width: `${seg.share}%` }} />
            ))}
          </div>
          <ul className="split-key">
            {split.segments.map((seg, i) => (
              <li key={seg.key} className={`split-${seg.key}`}>{split.parts[i]}</li>
            ))}
          </ul>
        </div>
      )}
      {/* Why these bills matter, on a wide screen: the two sentences from "How Congress
          controls D.C." that say what Congress can do and why residents cannot answer it. */}
      <div className="why wide-only">
        <h3 className="why-title">Why anti-D.C. bills matter</h3>
        <p className="why-text">
          Almost every law the D.C. Council passes goes to Congress for review before it can take effect, and
          Congress retains authority over the District&apos;s budget. D.C. residents have no senators and no
          voting House member, so they can&apos;t vote out the members of Congress who overturn their laws.
        </p>
      </div>
      {moved.length > 0 && (
        <div className="moved wide-only">
          <h3 className="why-title">Cleared a chamber and not law</h3>
          <ul className="moved-list">
            {moved.map((m) => (
              <li key={m.number}>
                <span className="moved-name">{m.number} · {m.title}</span>
                <span className="moved-stage">{STAGE_WORDS[m.stage]}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {/* Always a link to the statehood bill page; the counts join it only when known.
          On a wide screen the statehood bill has its own card, beside this one. */}
      <Link className="latest-row narrow-only" to="/statehood-bill" {...cardClick('statehood-bill')}>
        <span>
          {counts.length > 0 ? 'Statehood bill: ' : 'The statehood bill and who has signed on'}
          {counts.map((c, i) => (
            <span key={c.label}>
              {i > 0 && ', '}
              <strong>{c.count}</strong> {c.label}
            </span>
          ))}
          {/* Only when these counts were last checked on a different day from the card's date. */}
          {counts.length > 0 && statehoodChecked && <span className="latest-row-date"> · checked {statehoodChecked}</span>}
        </span>
        <Icon name="arrow-right" size={15} />
      </Link>
      <a className="latest-more" href="https://billtracker.representdc.org" {...cardClick('threats')}>
        <span className="narrow-only">See what Congress is doing</span>
        <span className="wide-only">See all the bills on the tracker</span>
        <Icon name="arrow-right" size={15} />
      </a>
    </div>
  )
}

// What statehood would change: the four points from the first home page's "Full democracy
// for D.C." section, in their original words.
const STATEHOOD_CHANGES = [
  ['Two senators', 'Like every other state, D.C. would elect two senators to represent nearly 700,000 residents.'],
  ['Voting House member', "D.C.'s representative could vote on the laws that affect their constituents."],
  // Reworded 2026-12-07 from "Congress wouldn't be able to overturn laws passed by D.C.
  // voters and their elected officials": a state's laws still give way to federal law, so
  // the line says only what would end, the review and veto Congress has over D.C. today.
  ['Local control', "Congress could no longer review and overturn D.C.'s local laws, as it can today."],
  ['Budget autonomy', 'D.C. could spend its own tax revenue without congressional approval.'],
]

// The statehood bill, on a wide screen: what it is, who has signed on, why it matters.
function StatehoodCard({ congress }) {
  const { statehood, checked, statehoodChecked } = congress
  const counts = statehoodLine(statehood)
  return (
    <section className="latest-card wide-only" aria-labelledby="statehood-heading">
      <span className="latest-tag">
        <span className="latest-kind" id="statehood-heading">The statehood bill</span>
        {counts.length > 0 && (statehoodChecked || checked) && (
          <span className="latest-date">Last checked {statehoodChecked || checked}</span>
        )}
      </span>
      {/* What the bill is, in the statehood bill page's own reviewed sentence, so the two
          pages cannot drift apart. */}
      <p className="statehood-context">
        {STATEHOOD_BILL_IS} Cosponsoring is a statement of support, not a vote.
      </p>
      {counts.length > 0 && (
        <div className="statehood-counts">
          {counts.map((c) => (
            <p className="latest-count" key={c.label}>
              <span className="latest-number">{c.count}</span>
              <span className="latest-count-label">{c.label}</span>
            </p>
          ))}
        </div>
      )}
      <div className="why">
        <h3 className="why-title">Why it matters</h3>
        <dl className="changes">
          {STATEHOOD_CHANGES.map(([term, text]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Link className="latest-more" to="/statehood-bill" {...cardClick('statehood-bill')}>
        See who has signed on <Icon name="arrow-right" size={15} />
      </Link>
    </section>
  )
}

// The four paths, named for what each one holds (Andria, 2026-12-06). The recorded labels
// are the same four as before, so clicks compare across the change. Rendered once for each
// layout, because the wide page puts them straight after the header and the phone page
// after the "Latest" cards; only one is ever displayed.
// `/#picker` has always meant the paths. The phone copy carries the id and the wide copy
// a matching data-anchor (two elements cannot share an id); ScrollToTop goes to whichever
// is displayed.
function Paths({ className, anchor }) {
  return (
    <section className={className} aria-label="Pick a path for today" {...anchor}>
      <h2 className="home-heading">Pick a path for today</h2>
      <div className="path-grid">
        <Link className="path-card" to="/how-congress-controls-dc" {...pickerClick('new-to-dc')}>
          <span className="picon"><Icon name="landmark" size={19} /></span>
          <h3>Statehood 101</h3>
          <p className="wide-only">What home rule means, and why Congress can overturn D.C.&apos;s laws.</p>
        </Link>
        <Link className="path-card" to="/statehood-curious" {...pickerClick('curious')}>
          <span className="picon"><Icon name="rss" size={19} /></span>
          <h3>What&apos;s happening now</h3>
          <p className="wide-only">The latest coverage and who&apos;s organizing for statehood.</p>
        </Link>
        <Link className="path-card accent" to="/myths" {...pickerClick('questioning')}>
          <span className="picon"><Icon name="help-circle" size={19} /></span>
          <h3>Objections, answered</h3>
          <p className="wide-only">Answers to the most common objections.</p>
        </Link>
        <Link className="path-card accent" to="/take-action" {...pickerClick('activist')}>
          <span className="picon"><Icon name="megaphone" size={19} /></span>
          <h3>Tools for activists</h3>
          <p className="wide-only">Talking points, data and ways to organize.</p>
        </Link>
      </div>
    </section>
  )
}

function Home() {
  const stats = useBillStats()
  const news = useNewsFeed()
  const cosponsors = useStatehoodCosponsors()
  useClockTick()
  const congress = congressCard({ stats, cosponsors: cosponsors.data })

  return (
    <div className="app">
      <Nav />

      <section className="home-hero" id="top">
        <div className="container home-hero-inner">
          <div className="home-hero-words">
            <h1 className="home-hero-title">D.C. has no vote in Congress.</h1>
            <p className="home-hero-sub">
              The latest on D.C.&apos;s rights, anti-D.C. actions in Congress and the path to D.C. statehood.
            </p>
            {/* The two zeros, and the tracker count when it is known, on a wide screen. */}
            <dl className="hero-stats wide-only">
              <div><dt>Senators representing D.C. residents</dt><dd>0</dd></div>
              <div><dt>Voting members of Congress</dt><dd>0</dd></div>
              {congress.threats && (
                <div className="is-count">
                  <dt>{congress.threats.label.replace(/^t/, 'T')}</dt>
                  <dd>{congress.threats.count}</dd>
                </div>
              )}
            </dl>
          </div>
          {/* The one licensed statehood photo the site has, also on the News page. Its
              licence (CC BY-SA 2.0) asks for the title, the photographer, the licence and
              the change made, so the credit travels with it. */}
          <figure className="hero-photo wide-only">
            <img src={NEWS_PHOTO.src} alt={NEWS_PHOTO.alt} width={NEWS_PHOTO.width} height={NEWS_PHOTO.height} />
            <figcaption>
              <a href={NEWS_PHOTO.credit.sourceUrl} target="_blank" rel="noopener noreferrer">
                {NEWS_PHOTO.credit.title}<span className="news-photo-sr"> (opens in a new tab)</span>
              </a>{' '}
              by {NEWS_PHOTO.credit.name},{' '}
              <a href={NEWS_PHOTO.credit.licenceUrl} target="_blank" rel="noopener noreferrer">
                {NEWS_PHOTO.credit.licence}<span className="news-photo-sr"> (opens in a new tab)</span>
              </a>,{' '}
              {NEWS_PHOTO.credit.changes}.
            </figcaption>
          </figure>
        </div>
      </section>

      <main className="home-main">
        <div className="container">
          <Paths className="paths wide-only" anchor={{ 'data-anchor': 'picker' }} />

          <section aria-labelledby="latest-heading">
            <h2 className="home-label" id="latest-heading">Latest</h2>
            <div className="latest-grid">
              <NewsCard feed={news.feed} status={news.status} />
              <CongressCard stats={stats} congress={congress} />
              <StatehoodCard congress={congress} />
            </div>
          </section>

          <Paths className="paths narrow-only" anchor={{ id: 'picker' }} />

          <div className="link-rows">
            <Link className="map-link" to="/statehood-partner-map" {...cardClick('partner-map')}>
              <span className="picon"><Icon name="map-pin" size={19} /></span>
              <span className="map-link-text">
                <strong>Who&apos;s organizing for statehood</strong>
                <span>The organizations working on statehood</span>
              </span>
              <Icon name="arrow-right" size={16} />
            </Link>
            <NewsLink feed={news.feed} status={news.status} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default Home
