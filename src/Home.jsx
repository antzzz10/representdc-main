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
import { newsCard, congressCard, statehoodLine } from './lib/homeLatest'
import { track, EVENTS } from './lib/analytics'

// The home page is one screen and a bit: what is new, then four paths, then the partner
// map (Andria, 2026-12-06: lead with what only this site has, and show it at once). The
// explainer, the case for statehood and the tracker each have their own page.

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
    <Link className="latest-card" to="/news" {...cardClick('news')}>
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

function CongressCard({ stats, cosponsors }) {
  const { threats, statehood, checked, statehoodChecked } = congressCard({ stats, cosponsors: cosponsors.data })
  const counts = statehoodLine(statehood)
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
      {/* Always a link to the statehood bill page; the counts join it only when known. */}
      <Link className="latest-row" to="/statehood-bill" {...cardClick('statehood-bill')}>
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
        See what Congress is doing <Icon name="arrow-right" size={15} />
      </a>
    </div>
  )
}

function Home() {
  const stats = useBillStats()
  const news = useNewsFeed()
  const cosponsors = useStatehoodCosponsors()
  useClockTick()

  return (
    <div className="app">
      <Nav />

      <section className="home-hero" id="top">
        <div className="container">
          <h1 className="home-hero-title">D.C. has no vote in Congress.</h1>
          <p className="home-hero-sub">
            The latest on D.C.&apos;s rights, anti-D.C. actions in Congress and the path to D.C. statehood.
          </p>
        </div>
      </section>

      <main className="home-main">
        <div className="container">
          <section aria-labelledby="latest-heading">
            <h2 className="home-label" id="latest-heading">Latest</h2>
            <div className="latest-grid">
              <NewsCard feed={news.feed} status={news.status} />
              <CongressCard stats={stats} cosponsors={cosponsors} />
            </div>
          </section>

          {/* The four paths, named for what each one holds (Andria, 2026-12-06). The
              recorded labels are the same four as before, so clicks compare across the change. */}
          <section aria-labelledby="paths-heading" id="picker">
            <h2 className="home-heading" id="paths-heading">Pick a path for today</h2>
            <div className="path-grid">
              <Link className="path-card" to="/how-congress-controls-dc" {...pickerClick('new-to-dc')}>
                <span className="picon"><Icon name="landmark" size={19} /></span>
                <h3>Statehood 101</h3>
              </Link>
              <Link className="path-card" to="/statehood-curious" {...pickerClick('curious')}>
                <span className="picon"><Icon name="rss" size={19} /></span>
                <h3>What&apos;s happening now</h3>
              </Link>
              <Link className="path-card accent" to="/myths" {...pickerClick('questioning')}>
                <span className="picon"><Icon name="help-circle" size={19} /></span>
                <h3>Objections, answered</h3>
              </Link>
              <Link className="path-card accent" to="/take-action" {...pickerClick('activist')}>
                <span className="picon"><Icon name="megaphone" size={19} /></span>
                <h3>Tools for activists</h3>
              </Link>
            </div>
          </section>

          <Link className="map-link" to="/statehood-partner-map" {...cardClick('partner-map')}>
            <span className="picon"><Icon name="map-pin" size={19} /></span>
            <span className="map-link-text">
              <strong>Who&apos;s organizing for statehood</strong>
              <span>The organizations working on statehood</span>
            </span>
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default Home
