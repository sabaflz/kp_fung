import { Link } from 'react-router-dom'
import { DECKS, DECK_LIST } from '../decks/index.js'

/* The deck being presented now, then every earlier one, newest first. The
   preview is the deck's real first slide, drawn small, so it can never show
   an out-of-date title. Earlier decks carry the date they were shown, because
   they are kept as a record and some hold positions the project has since
   moved on from. */

// "As presented Nov 13" for a day, "As presented in October" for a month.
const asPresented = (when) => (/\d/.test(when) ? `As presented ${when}` : `As presented in ${when}`)

function DeckCard({ d, earlier }) {
  const deck = DECKS[d.id]
  const w = earlier ? 192 : 320
  const n = deck.slides.length
  const date = earlier ? (d.shown || (d.when ? asPresented(d.when) : '')) : (d.when || '')
  return (
    <Link to={`/present/${d.id}`} className={'pres-card' + (earlier ? ' is-earlier' : '')}>
      <div className="pres-thumb" aria-hidden="true">
        <div style={{ width: 1280, height: 720, transform: `scale(${w / 1280})`, transformOrigin: 'top left', pointerEvents: 'none' }}>
          {deck.slides[0].node}
        </div>
      </div>
      <div className="pres-body">
        <div className="pres-meta">
          <span className="pres-stage">{d.stage}</span>
        </div>
        <h3 className="pres-title">{deck.title}</h3>
        <p className="pres-blurb">{d.blurb}</p>
        <div className="pres-foot">
          <span>{date ? `${date} · ` : ''}{n} {n === 1 ? 'slide' : 'slides'}</span>
          <span className="pres-open">{earlier ? 'Open' : 'Present'} <span aria-hidden="true">&rarr;</span></span>
        </div>
      </div>
    </Link>
  )
}

export default function Presentations() {
  const list = [...DECK_LIST].reverse().filter((d) => DECKS[d.id])
  const current = list.filter((d) => d.current)
  const earlier = list.filter((d) => !d.current)
  return (
    <div className="grid" style={{ gap: 18 }}>
      <div>
        <div className="eyebrow">Decks</div>
        <h1 style={{ fontFamily: 'var(--serif)', fontWeight: 600, fontSize: 'clamp(24px,4vw,32px)', margin: '4px 0 6px' }}>
          Presentations
        </h1>
        <p className="lede" style={{ margin: 0 }}>
          The deck we are presenting now, then every earlier one, newest first. Open one to present it full screen.
        </p>
      </div>

      {current.length > 0 && (
        <section className="pres-group" aria-labelledby="pres-current">
          <h2 id="pres-current" className="pres-group-h">Current</h2>
          <div className="pres-list">
            {current.map((d) => <DeckCard key={d.id} d={d} />)}
          </div>
        </section>
      )}

      {earlier.length > 0 && (
        <section className="pres-group" aria-labelledby="pres-earlier">
          <h2 id="pres-earlier" className="pres-group-h">Earlier presentations</h2>
          <div className="pres-list">
            {earlier.map((d) => <DeckCard key={d.id} d={d} earlier />)}
          </div>
        </section>
      )}
    </div>
  )
}
