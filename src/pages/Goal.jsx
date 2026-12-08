import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, isConfigured } from '../lib/supabase.js'
import { useFindings } from '../lib/findings.js'
import { BETS } from '../data/bets.js'
import { R2_BY_ID, analyzeResponses } from '../data/packages.js'
import BenefitIcon from '../components/BenefitIcon.jsx'

/* The page a partner lands on. It has to say where the project landed without
   anyone narrating, so the recommendation is written by hand, in the words of
   the showcase deck, and only the numbers are live. Which benefit leads is
   never written here: the chart below says it from the data. */

function useRound2() {
  const [rows, setRows] = useState([])
  useEffect(() => {
    if (!isConfigured) return
    let alive = true
    supabase.from('bet2_responses').select('age, choices')
      .then(({ data, error }) => { if (alive && !error) setRows(data || []) })
    return () => { alive = false }
  }, [])
  return useMemo(() => ({ r1: analyzeResponses(rows, { round: 1 }), r2: analyzeResponses(rows, { round: 2 }) }), [rows])
}

export default function Goal() {
  const { counts } = useFindings()
  const { r1, r2 } = useRound2()

  return (
    <div className="grid" style={{ gap: 18 }}>
      <div className="goal-hero">
        <div className="eyebrow">Our goal</div>
        <h1>Find the supplemental package 18 to 30 year olds would actually choose.</h1>
        <p className="lede">
          A student research project. Every interview, survey and bet feeds one question: which benefits, in what mix,
          would young adults pick for themselves. Nothing shown here is a real offer.
        </p>
      </div>

      <div>
        <div className="eyebrow">Where we landed</div>
        <div className="goal-rec">
          <span className="goal-rec-k">Our recommendation</span>
          <h2>Pilot the wellbeing allowance with members 18 to 30.</h2>
          <p>
            A set amount each year, on top of the health plan, that can only be spent on health and wellbeing. We
            tested it at $300, with three ways to spend it: everyday health, mental wellbeing and physical wellbeing.
          </p>
          <p>
            Offer it at enrollment, let members use it, and learn from what they do. We leave price to the pilot,
            because we chose not to test it.
          </p>
          <div className="goal-rec-links">
            <Link className="btn sm" to="/present/showcase2">See the showcase deck</Link>
            <Link className="btn ghost sm" to="/prototype">Try the prototype</Link>
          </div>
        </div>
      </div>

      {/* Chart and counts share a row on a wide screen: the chart is the
          thing to read, the counts are context beside it. */}
      <div className="goal-split">
      <div className="goal-best card">
        <div className="hd">
          <h2>Round 2 of the choice survey, so far</h2>
          <span className="note">{r2.n} aged 18 to 30 · live</span>
        </div>
        <div className="bd">
          {r2.n === 0 ? (
            <div className="empty">No round 2 answers in range yet. Round 1 closed with {r1.n}.</div>
          ) : (
            <>
              <ul className="goal-r2">
                {r2.benefits.map((b) => (
                  <li key={b.id}>
                    <span className="goal-r2-name"><BenefitIcon name={R2_BY_ID[b.id].icon} size={15} />{R2_BY_ID[b.id].name}</span>
                    <span className="goal-r2-track">
                      <span className="goal-r2-fill" style={{ width: `${b.mean * 100}%` }} />
                      <span className="goal-r2-half" />
                    </span>
                    <span className="goal-r2-pct">{Math.round(b.mean * 100)}%</span>
                  </li>
                ))}
              </ul>
              <p className="b2-fine" style={{ margin: '12px 0 0' }}>
                How often a person picked the package with that benefit in it. The dashed line is a coin flip.
                {r2.n < 10 ? ` With ${r2.n} ${r2.n === 1 ? 'person' : 'people'} this is an early direction, not a ranking.` : ''}
              </p>
            </>
          )}
          <Link className="btn ghost sm" to="/bets/2" style={{ marginTop: 14 }}>Open the full results</Link>
        </div>
      </div>
      <div className="tiles goal-tiles">
        <div className="tile"><div className="n">{counts.interviews}</div><div className="l">interviews</div></div>
        <div className="tile"><div className="n">{counts.survey}</div><div className="l">first survey responses</div></div>
        <div className="tile"><div className="n">{r1.n}</div><div className="l">choice survey round 1, aged 18 to 30</div></div>
        <div className="tile"><div className="n">{r2.n}</div><div className="l">choice survey round 2, aged 18 to 30</div></div>
        <div className="tile"><div className="n">{BETS.length}</div><div className="l">bets run</div></div>
      </div>
      </div>

      <div>
        <div className="eyebrow">How we got here</div>
        <h2 style={{ fontFamily: 'var(--serif)', fontWeight: 600, fontSize: 20, margin: '4px 0 10px' }}>The bets so far</h2>
        <div className="goal-bets">
          {BETS.map((b) => (
            <Link key={b.id} to={`/bets/${b.id}`} className="goal-bet">
              <span className="goal-bet-top">
                <span className="goal-bet-week">{b.week}</span>
                <span className={'goal-bet-status s-' + b.status.toLowerCase().replace(/\s+/g, '-')}>{b.status}</span>
              </span>
              <span className="goal-bet-title">{b.title}</span>
            </Link>
          ))}
        </div>
        <Link className="btn ghost sm" to="/bets" style={{ marginTop: 12 }}>Read how each bet led to the next</Link>
      </div>
    </div>
  )
}
