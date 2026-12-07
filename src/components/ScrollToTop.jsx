import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// BrowserRouter doesn't reset scroll position on navigation the way a real
// page load does — without this, clicking a link while scrolled down lands
// you at the same pixel offset on the new page instead of the top.
function ScrollToTop() {
  const location = useLocation()

  useEffect(() => {
    if (location.hash) {
      // The target is the element with that id, or one marked data-anchor with the same
      // name where a page keeps two copies of a section for two layouts (the home page's
      // paths). Of those, the one that is displayed.
      let id = location.hash.slice(1)
      try { id = decodeURIComponent(id) } catch { /* keep the raw text */ }
      const marked = [...document.querySelectorAll('[data-anchor]')].filter((node) => node.dataset.anchor === id)
      const found = [document.getElementById(id), ...marked].filter(Boolean)
      const el = found.find((node) => node.getClientRects().length > 0) || found[0]
      if (el) {
        // A reader who has asked for less motion gets an immediate jump.
        const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        el.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [location])

  return null
}

export default ScrollToTop
