import { Link } from 'react-router-dom'
import { BETS } from '../data/bets.js'
import BetNav from '../components/BetNav.jsx'

/* The journey, oldest first: what each bet claimed, what happened, and what
   we took from it into the next one. The Goal page says where the project is
   today and lists the bets in a line each; this page is the story between
   them. Every word comes from BETS, so it cannot drift from the bet pages. */

export default function Bets() {
  return (
    <div className="grid" style={{ gap: 18 }}>
      <BetNav />

      <div className="bets-intro">
        <div>
          <div className="eyebrow">Journey</div>
          <h1 style={{ fontFamily: 'var(--serif)', fontWeight: 600, fontSize: 'clamp(24px,4vw,32px)', margin: '4px 0 6px' }}>
            Our bets
          </h1>
          <p className="lede" style={{ margin: 0 }}>
            Each week we place one small, testable bet and use what we learn to sharpen the package.
            Read down to see how each one led to the next. Open a bet for the full picture.
          </p>
        </div>
      </div>

      <ol className="bet-path">
        {BETS.map((b) => {
          const story = [
            ['The bet', b.hypothesis],
            [b.result ? 'What happened' : 'Where it stands', b.result || b.summary],
            ['What we learned', b.learning],
          ].filter(([, text]) => text)
          return (
            <li key={b.id} className="bet-step">
              <span className="bet-step-n" aria-hidden="true">{b.id}</span>
              <div className="bet-card">
                <div className="bet-card-head">
                  <span className="bet-week">{b.week}</span>
                  <span className={'bet-status s-' + b.status.toLowerCase().replace(/\s+/g, '-')}>{b.status}</span>
                </div>
                <h2 className="bet-title">{b.title}</h2>
                <dl className="bet-story">
                  {story.map(([k, text]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
                <Link className="bet-more" to={`/bets/${b.id}`}>Open Bet #{b.id} &rarr;</Link>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
