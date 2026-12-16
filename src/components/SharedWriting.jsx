import { Link } from 'react-router-dom'
import Icon from './Icon'
import { ESSAY_CARDS, longDate, readingRoute } from '../data/reading'

// Statehood essays as cards (src/data/reading.js). Other people's pieces link out: the
// text is never copied here, and the button opens the original in a new tab. A piece this
// site publishes, with its author's yes, has no sourceUrl and opens on this site.
function SharedWriting() {
  if (ESSAY_CARDS.length === 0) return null
  return (
    <ul className="preview-grid shared-grid">
      {ESSAY_CARDS.map((piece) => (
        <li className="preview-card shared-card" key={piece.slug}>
          <span className="reading-card-meta">
            By {piece.author}
            {piece.sourceUrl && <> · {piece.sourceName}</>} · {longDate(piece.date)}
          </span>
          <h3>{piece.title}</h3>
          <p>{piece.dek}</p>
          {/* The name starts with the words on the button and adds the title, so two
              "Read on Substack" buttons are told apart in a screen reader's list of links. */}
          {piece.sourceUrl ? (
            <a
              className="shared-button"
              href={piece.sourceUrl}
              target="_blank"
              rel="noopener"
              aria-label={`Read on ${piece.sourceName}: ${piece.title} (opens in a new tab)`}
            >
              Read on {piece.sourceName} <Icon name="external-link" size={16} />
            </a>
          ) : (
            <Link
              className="shared-button"
              to={readingRoute(piece.slug)}
              aria-label={`Read the essay: ${piece.title}`}
            >
              Read the essay <Icon name="arrow-right" size={16} />
            </Link>
          )}
        </li>
      ))}
    </ul>
  )
}

export default SharedWriting
