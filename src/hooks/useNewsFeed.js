import { useEffect, useState } from 'react'

// This site's own news feed, for the home page card. Same pattern as the News page's
// loader: fetched on arrival and again every ten minutes, so a tab left open learns that
// a summary was replaced or withheld, and keeps what it last read if a later fetch fails.
const NEWS_URL = '/api/news.json'
const REFRESH_MS = 10 * 60 * 1000

/** { feed, status }: status is 'loading', 'ready' or 'error'. No fallback content. */
export function useNewsFeed() {
  const [state, setState] = useState({ feed: null, status: 'loading' })
  useEffect(() => {
    let cancelled = false
    // Requests are numbered, and an answer is used only if no later request has already
    // been answered. Otherwise a slow old request could land after a newer one and put
    // back a summary the newer feed had withdrawn.
    let sent = 0
    let applied = 0
    const load = () => {
      const mine = ++sent
      const current = () => !cancelled && mine > applied
      return fetch(NEWS_URL, { cache: 'no-store' })
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`)
          return r.json()
        })
        .then((feed) => {
          if (!current()) return
          applied = mine
          setState({ feed, status: 'ready' })
        })
        // A failed refresh keeps the feed already on the page; its age is judged at
        // render, so a summary still drops off at 72 hours (see useClockTick in Home).
        .catch(() => current() && setState((prev) => (prev.feed ? prev : { feed: null, status: 'error' })))
    }
    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [])
  return state
}
