import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'
import { ITEMS as MYTHS } from '../data/myths'

// HELD BACK, not on any page (Andria, 2026-12-07: "hold the fact row back for now").
// A figure that is fine beside its full answer on the myths page carries more risk as the
// first thing a visitor sees. Before this goes on the home page, each slide's figure has
// to stand alone: see decisions/2026-12-06-home-page-first-screen.md. Its styles are the
// `.facts` rules in Home.css.

// Facts from the myths page, one at a time: the objection each one answers, the figure,
// and a link to the sourced answer. Every figure is the myths page's own, with its
// citation there. Only the facts that answer their objection when read alone are shown,
// in this order; the others (the Tennessee Plan, the count of schools) need the full
// answer beside them and stay on the myths page. A fact dropped from that page drops
// from here too.
const FACT_SLIDE_IDS = ['myth-4', 'myth-3', 'myth-5', 'myth-7', 'myth-8']
// The year a figure is for, where the myths page gives it in the answer and not in the
// figure itself (the tax figure: "in fiscal 2025", myths page, Myth 4).
const FACT_SLIDE_YEAR = { 'myth-4': 'Fiscal 2025.' }
const FACT_SLIDES = FACT_SLIDE_IDS
  .map((id) => MYTHS.find((item) => item.id === id))
  .filter((item) => item && item.fact && item.q)
const ROTATE_MS = 8000

function FactCarousel() {
  const [index, setIndex] = useState(0)
  // Rotation stops for good once the reader takes over: a button, the pause control, or
  // keyboard focus landing anywhere on the row (it restarts only from the play button,
  // so it never moves under someone reading with a screen reader). It is held while the
  // pointer is on the row, and never starts for a reader who has asked for less motion.
  const [playing, setPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  // What a press on the pause control is asking for, noted the moment the press starts.
  // A press also moves focus onto the row, which stops the rotation before the click
  // arrives; a plain toggle would then turn that Pause into Play.
  // The note lasts until the click it belongs to, a cancelled press, a key press, or a
  // moment after the press is released: a press dragged off the button and back still
  // ends in a click, and must mean the same.
  const intent = useRef(null)
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!query) return undefined
    const sync = () => setReduced(query.matches)
    sync()
    query.addEventListener?.('change', sync)
    return () => query.removeEventListener?.('change', sync)
  }, [])
  const rotating = playing && !hovered && !reduced && FACT_SLIDES.length > 1
  useEffect(() => {
    if (!rotating) return undefined
    const timer = setInterval(() => setIndex((n) => (n + 1) % FACT_SLIDES.length), ROTATE_MS)
    return () => clearInterval(timer)
  }, [rotating])
  if (FACT_SLIDES.length === 0) return null
  const slide = FACT_SLIDES[index % FACT_SLIDES.length]
  const go = (step) => {
    setPlaying(false)
    setIndex((n) => (n + step + FACT_SLIDES.length) % FACT_SLIDES.length)
  }
  return (
    <section
      className="facts wide-only"
      aria-roledescription="carousel"
      aria-label="Statehood facts"
      // Held under a mouse only: a finger has no hover, and the browser's stand-in for one
      // can stay on the row after a tap.
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered(true) }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHovered(false) }}
      // Focus arriving from outside the row stops it, however it got there (the Tab key,
      // a tap, a screen reader moving focus); focus moving between the row's own controls
      // does not, so the play button can start it again.
      onFocus={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPlaying(false) }}
    >
      {/* The controls come first for the keyboard and for screen readers, pause before
          anything else, and are drawn at the right-hand end (Home.css). */}
      <div className="facts-controls">
        {!reduced && FACT_SLIDES.length > 1 && (
          <button
            type="button"
            className="facts-btn"
            onPointerDown={() => {
              intent.current = !playing
              // A press released anywhere ends here. The click, if there is one, follows the
              // release at once; after that the note is dropped, so it can never answer a
              // later click it does not belong to.
              const note = intent.current
              window.addEventListener('pointerup', () => {
                setTimeout(() => { if (intent.current === note) intent.current = null }, 400)
              }, { once: true })
            }}
            onPointerCancel={() => { intent.current = null }}
            onKeyDown={() => { intent.current = null }}
            onClick={() => {
              const want = intent.current
              intent.current = null
              setPlaying((p) => (want === null ? !p : want))
            }}
            aria-label={playing ? 'Pause the rotation' : 'Start the rotation'}
          >
            <Icon name={playing ? 'pause' : 'play'} size={16} />
          </button>
        )}
        <button type="button" className="facts-btn" onClick={() => go(-1)} aria-label="Previous fact">
          <Icon name="chevron-left" size={18} />
        </button>
        <span className="facts-count">{(index % FACT_SLIDES.length) + 1} of {FACT_SLIDES.length}</span>
        <button type="button" className="facts-btn" onClick={() => go(1)} aria-label="Next fact">
          <Icon name="chevron-right" size={18} />
        </button>
      </div>
      {/* Announced only when the reader moves it, never while it turns by itself. */}
      <div className="facts-slide" aria-live={rotating ? 'off' : 'polite'} aria-atomic="true">
        {/* The objection first, then the figure that answers it, so the figure is never
            read as backing the objection. */}
        <p className="facts-answers">
          <span className="facts-eyebrow">Myth</span>
          <span className="facts-q">{slide.q}</span>
        </p>
        <p className="facts-figure">
          <span className="facts-eyebrow">Fact</span>
          <span className="facts-pair">
            <span className="facts-value">{slide.fact.value}</span>
            <span className="facts-label">
              {slide.fact.label}
              {(slide.fact.detail || FACT_SLIDE_YEAR[slide.id]) && (
                <span className="facts-detail"> {slide.fact.detail || FACT_SLIDE_YEAR[slide.id]}</span>
              )}
            </span>
          </span>
          <Link className="facts-more" to={`/myths#${slide.id}`}>
            Read the answer <Icon name="arrow-right" size={15} />
          </Link>
        </p>
      </div>
    </section>
  )
}

export default FactCarousel
