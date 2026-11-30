import Icon from './Icon'
import { SHARED_WRITING, longDate } from '../data/reading'

// Other people's statehood writing, as cards that link out (src/data/reading.js). The
// text is never copied here: the button opens the original in a new tab.
function SharedWriting() {
  if (SHARED_WRITING.length === 0) return null
  return (
    <ul className="preview-grid shared-grid">
      {SHARED_WRITING.map((piece) => (
        <li className="preview-card shared-card" key={piece.slug}>
          <span className="reading-card-meta">
            By {piece.author} · {piece.sourceName} · {longDate(piece.date)}
          </span>
          <h3>{piece.title}</h3>
          <p>{piece.dek}</p>
          {/* The name starts with the words on the button and adds the title, so two
              "Read on Substack" buttons are told apart in a screen reader's list of links. */}
          <a
            className="shared-button"
            href={piece.sourceUrl}
            target="_blank"
            rel="noopener"
            aria-label={`Read on ${piece.sourceName}: ${piece.title} (opens in a new tab)`}
          >
            Read on {piece.sourceName} <Icon name="external-link" size={16} />
          </a>
        </li>
      ))}
    </ul>
  )
}

export default SharedWriting
