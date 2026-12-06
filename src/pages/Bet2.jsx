import { useCallback, useEffect, useMemo, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { supabase, isConfigured } from '../lib/supabase.js'
import { BENEFIT_BY_ID as R1_BY_ID, R2_BY_ID, benefitsFor, rowRound, tallyResponses, analyzeResponses, summarize, AGREEMENT_BAR } from '../data/packages.js'
import BenefitIcon from '../components/BenefitIcon.jsx'
import { copyText, useToast } from '../components/ui.jsx'
import { useAuth } from '../lib/auth.jsx'
import { isOwner, isViewer } from '../lib/team.js'
import { SURVEY_LINK } from '../lib/site.js'

function fmtWhen(iso) {
  if (!iso) return 'Unknown time'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'Unknown time'
  return d.toLocaleString(undefined, {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  })
}

/* Bet #2 results: live win rates from the public package-choice survey. */
export default function Bet2({ embedded = false }) {
  const [rows, setRows] = useState([])
  const [state, setState] = useState('loading') // loading | ok | error | unconfigured
  // Closing follow-ups. Readable by the team only, so this stays empty for
  // invited viewers and the block below simply does not render for them.
  const [followups, setFollowups] = useState([])
  const [openId, setOpenId] = useState(null)   // which individual response is expanded
  const [showEmails, setShowEmails] = useState(false) // off by default: this page gets screen-shared
  const [limit, setLimit] = useState(50)
  const toast = useToast()
  const { session } = useAuth()
  const owner = isOwner(session?.user?.email || '')
  // True for an invited viewer and for any page shown inside a slide (?embed=1).
  const readOnly = isViewer(session?.user?.email || '')
  // Opens on the bullseye. "Everyone" is one click away, and the toggle says so.
  const [bullseyeOnly, setBullseyeOnly] = useState(true)
  // Round 1 is the original six, with dental and vision. Round 2 (from Nov 16)
  // swaps those two for rides to care and physical therapy. Never mixed.
  const [round, setRound] = useState(1)
  const openedRound = useRef(false)
  const BENEFIT_BY_ID = round === 2 ? R2_BY_ID : R1_BY_ID
  const BENEFITS = benefitsFor(round)
  const [allPackages, setAllPackages] = useState(false)

  const refresh = useCallback(async () => {
    if (!isConfigured) { setState('unconfigured'); return }
    const { data, error } = await supabase
      .from('bet2_responses').select('*').order('created_at', { ascending: false })
    if (error) { setState('error'); return }
    setRows(data || [])
    // Open on the current round once it has answers. Only on first load, so a
    // reader who switches back to round 1 is not moved again by a refresh.
    if (!openedRound.current) { openedRound.current = true; if ((data || []).some((r) => rowRound(r) === 2)) setRound(2) }
    setState('ok')
    // Separate query, and deliberately forgiving: if the table is not there yet
    // or this account cannot read it, the results above still show.
    const fu = await supabase
      .from('bet2_followups')
      .select('respondent, email, enabler, wants_results')
      .order('created_at', { ascending: false })
    setFollowups(fu.error ? [] : (fu.data || []))
  }, [])

  useEffect(() => {
    refresh()
    if (!isConfigured) return
    const ch = supabase.channel('bet2-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bet2_responses' }, refresh)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [refresh])

  const { ranking, topCombos, respondents, screens } = useMemo(() => tallyResponses(rows, { round }), [rows, round])
  const winners = ranking.slice(0, 3)
  // Everything on the page describes one round at a time.
  const roundRows = useMemo(() => rows.filter((r) => rowRound(r) === round), [rows, round])

  // Deeper read of the same rows. Recomputed on every change, so it is always current.
  const analysis = useMemo(() => analyzeResponses(rows, { bullseyeOnly, round }), [rows, bullseyeOnly, round])
  // Age groups big enough to say anything about. Under three people a win
  // rate is noise wearing a percentage sign, so those groups are not shown.
  const readableAges = useMemo(() => analysis.ages.filter((g) => g.n >= 3), [analysis])
  const findings = useMemo(() => summarize(analysis, { bullseyeOnly }), [analysis, bullseyeOnly])
  // These judge BET #2's declared signal, which had two parts:
  //
  //   A. at least 4 of 5 users consistently favouring the same one or two
  //      benefits, and
  //   B. one benefit clearly outperforming the alternatives, rather than
  //      win rates clustering near 50/50 with no clear leader.
  //
  // An earlier version tested only A, so the page reported plain failure
  // while B was being met. Both are reported now, because meeting one and
  // not the other is the likeliest outcome and is worth saying precisely.
  //
  // Note all three bets set a bar of "4 of 5" and they measure different
  // things. Bet #1: 4 of 5 name a benefit they would prioritise, met.
  // Bet #2: part A below. Bet #3: 4 of 5 click through from the flyer.
  // Never write "our 4-of-5 bar" here without the bet number.
  const VERDICTS = {
    supported: [
      "Bet #2's signal is met",
      'Both halves: one benefit is clearly ahead of the alternatives, and at least 4 of 5 people favor the same one. That is a defensible basis for naming a strongest package.',
    ],
    leader: [
      'Clear leader, not yet 4 of 5',
      'Half the signal is met. One benefit is clearly outperforming the alternatives rather than the win rates clustering near 50/50, which is the outcome we said in advance would mean we were wrong. What has not happened yet is 4 of 5 people favoring the same one.',
    ],
    agreement: [
      '4 of 5 agree, no clear leader yet',
      'The other half. People are converging on the same benefit, but its margin of error still crosses a coin flip, so we cannot yet say it outperforms the alternatives.',
    ],
    'not-supported': [
      "Bet #2's signal is not met",
      'Win rates are clustering near a coin flip with no benefit clearly ahead, and no benefit is favored by 4 of 5 people. That is the outcome we said in advance would mean preference is too individual to package around. It says nothing about Bet #1, which was met, or Bet #3, which measured a different step.',
    ],
    'not-yet': ['Too early to call', 'We need at least 5 people in this group before judging.'],
  }
  // One file with every response, for analysis outside the app. Email
  // addresses are left out on purpose: the file is meant to be handed on.
  const downloadResults = () => {
    const out = {
      exported_at: new Date().toISOString(),
      note: 'Bet #2 package survey. Email addresses are deliberately not included.',
      benefits: BENEFITS.map((b) => ({ id: b.id, name: b.name })),
      response_count: rows.length,
      responses: rows.map((r) => ({
        respondent: r.respondent, created_at: r.created_at, age: r.age || null,
        choices: (r.choices || []).map((c) => ({ left: c.left, right: c.right, chosen: c.chosen })),
      })),
      followups: followups.map((f) => ({
        respondent: f.respondent, enabler: f.enabler || null, joined_interest_list: !!f.wants_results,
      })),
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    const d = new Date()
    a.download = `bet2-results-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast(`Downloaded ${rows.length} responses`)
  }

  const copySummary = async () => {
    const head = `Bet #2 package survey, ${bullseyeOnly ? 'bullseye 18 to 30 only' : 'all respondents'}, as of ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
    const table = analysis.benefits.map((b) =>
      `${BENEFIT_BY_ID[b.id].name}: ${Math.round(b.mean * 100)}%` +
      (b.moe != null ? ` (±${Math.round(b.moe * 100)})` : '') + `, favored by ${b.favored} of ${b.n}`).join('\n')
    const text = [head, VERDICTS[analysis.verdict][0], '', ...findings.map((f) => '- ' + f), '', table].join('\n')
    toast((await copyText(text)) ? 'Summary copied' : 'Copy failed')
  }
  const ageCounts = useMemo(() => {
    const m = {}
    for (const r of roundRows) { const a = r.age || 'Not given'; m[a] = (m[a] || 0) + 1 }
    const order = ['Under 18', '18–20', '21–23', '24–26', '27–30', 'Over 30', 'Not given']
    return order.map((a) => [a, m[a] || 0]).filter(([, n]) => n > 0)
  }, [roundRows])
  const ageMax = Math.max(1, ...ageCounts.map(([, n]) => n))

  // Opt-in rate and what people said would make them use their top benefit.
  // No addresses here on purpose: this page gets presented on a shared screen.
  const fuStats = useMemo(() => {
    if (!followups.length) return null
    const optIns = followups.filter((r) => r.wants_results).length
    const withEmail = followups.filter((r) => r.wants_results && r.email).length
    // Kept so the answers from the earlier closing question are still readable.
    const m = {}
    for (const r of followups) { const e = (r.enabler || '').trim(); if (e) m[e] = (m[e] || 0) + 1 }
    const enablers = Object.entries(m).sort((a, b) => b[1] - a[1])
    return {
      answered: followups.length,
      optIns,
      withEmail,
      keenRate: followups.length ? optIns / followups.length : 0,
      rate: respondents ? optIns / respondents : 0,
      enablers,
      max: Math.max(1, ...enablers.map(([, n]) => n)),
    }
  }, [followups, respondents])

  // Follow-up keyed by respondent id, so an individual response can show the
  // answer that came with it. Newest wins if somehow there are two.
  const fuByRespondent = useMemo(() => {
    const m = {}
    for (const f of followups) {
      if (f.respondent && !m[f.respondent]) m[f.respondent] = f
    }
    return m
  }, [followups])

  // The interest list: everyone who left an email, de-duplicated.
  const interestEmails = useMemo(() => {
    const seen = new Set()
    for (const f of followups) {
      const e = (f.email || '').trim().toLowerCase()
      if (f.wants_results && e) seen.add(e)
    }
    return [...seen]
  }, [followups])
  // Addresses are for the team, at their own desk. A viewer never receives
  // them from the database, and a page inside a slide is on a projector, so
  // neither is offered the control that reveals them. This is a second lock:
  // the database rule in supabase_access.sql is the first.
  const anyEmails = interestEmails.length > 0 && !readOnly

  return (
    <div className="b2">
      <div className="b2-head">
        <div>
          <h2 className="b2-title">Bet #2 &middot; Package preference</h2>
          <p className="b2-desc">
            Live results from the public choice survey. Each person makes 10 head-to-head picks between
            two $300 packages, so every benefit is tested against every other an equal number of times.
            A win rate above 50% means people picked packages containing that benefit more often than not.
          </p>
        </div>
        <div className="b2-count">
          <span className="b2-count-n">{respondents}</span>
          <span className="b2-count-l">{respondents === 1 ? 'response' : 'responses'}</span>
        </div>
      </div>

      {state === 'unconfigured' && (
        <div className="b2-empty">Connect Supabase to see live results. The survey link still works.</div>
      )}
      {state === 'error' && (
        <div className="b2-empty">Could not load results. Make sure the bet2_responses table exists (run supabase_bet2_survey.sql).</div>
      )}
      {state === 'ok' && respondents === 0 && (
        <div className="b2-empty">No responses yet. Share the survey link and results will appear here live.</div>
      )}

      {owner && (
        <div className="b2-share">
          <span>Only you see this:</span>
          <Link className="btn ghost sm" to="/survey-test">Test the survey without saving</Link>
          <button type="button" className="btn ghost sm" onClick={downloadResults} disabled={state !== 'ok'}>
            Download results ({rows.length})
          </button>
        </div>
      )}

      {state === 'ok' && respondents > 0 && (
        <>
          <div className="b2-winner">
            <span className="b2-winner-label">Winning package so far</span>
            <div className="b2-winner-chips">
              {winners.map((w) => (
                <span key={w.id} className="b2-chip">
                  <BenefitIcon name={BENEFIT_BY_ID[w.id].icon} size={16} />
                  {BENEFIT_BY_ID[w.id].name}
                </span>
              ))}
            </div>
            <span className="b2-winner-note">The three benefits with the highest win rates.</span>
          </div>

          <div className="b2-card">
            <div className="b2-resp-head">
              <h3 className="b2-h3">What the data says right now</h3>
              <div className="b2-seg" role="group" aria-label="Which round">
                <button type="button" aria-pressed={round === 1} onClick={() => setRound(1)}>
                  Round 1 · closed ({rows.filter((r) => rowRound(r) === 1).length})
                </button>
                <button type="button" aria-pressed={round === 2} onClick={() => setRound(2)}>
                  Round 2 · current ({rows.filter((r) => rowRound(r) === 2).length})
                </button>
              </div>
              <div className="b2-seg" role="group" aria-label="Who to include">
                <button type="button" aria-pressed={!bullseyeOnly} onClick={() => setBullseyeOnly(false)}>
                  Everyone ({analysis.totalAll})
                </button>
                <button type="button" aria-pressed={bullseyeOnly} onClick={() => setBullseyeOnly(true)}>
                  Bullseye 18 to 30 ({analysis.bullseyeCount})
                </button>
              </div>
            </div>
            <p className="b2-fine" style={{ margin: '0 0 12px' }}>Round 1 included dental and vision. Round 2 replaced them with physical therapy, rides to care and dermatology. The two are never mixed.</p>

            {analysis.n === 0 ? (
              <p className="b2-fine" style={{ marginTop: 0 }}>Nobody in this group has answered yet.</p>
            ) : (
              <>
                <div className={'b2-verdict is-' + analysis.verdict}>
                  <b>{VERDICTS[analysis.verdict][0]}</b>
                  <span>{VERDICTS[analysis.verdict][1]}</span>
                </div>
                <ul className="b2-findings">
                  {findings.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
                <button type="button" className="btn ghost sm" onClick={copySummary}>Copy this summary</button>

                <h4 className="b2-resp-h4" style={{ marginTop: 26 }}>Each benefit, with its margin of error</h4>
                <div className="b2-ci-wrap">
                  <table className="b2-ci">
                    <thead>
                      <tr>
                        <th>Benefit</th>
                        <th>Average pick rate</th>
                        <th className="num">Rate</th>
                        <th className="num">Favored by</th>
                        <th>Read</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analysis.benefits.map((b) => (
                        <tr key={b.id}>
                          <td className="b2-ci-name">
                            <BenefitIcon name={BENEFIT_BY_ID[b.id].icon} size={15} />
                            {BENEFIT_BY_ID[b.id].name}
                          </td>
                          <td>
                            <span className="b2-ci-track">
                              <span className="b2-ci-mid" />
                              {b.lo != null && (
                                <span className="b2-ci-band" style={{ left: `${b.lo * 100}%`, width: `${Math.max((b.hi - b.lo) * 100, 1)}%` }} />
                              )}
                              <span className="b2-ci-dot" style={{ left: `${b.mean * 100}%` }} />
                            </span>
                          </td>
                          <td className="num">
                            {Math.round(b.mean * 100)}%
                            {b.moe != null && <span className="b2-ci-moe"> ±{Math.round(b.moe * 100)}</span>}
                          </td>
                          <td className="num">{b.favored} of {b.n}</td>
                          <td>
                            <span className={'b2-call is-' + b.call}>
                              {b.call === 'ahead' ? 'Clearly ahead' : b.call === 'behind' ? 'Clearly behind' : 'Too close to call'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="b2-fine">
                  The dot is the average person&rsquo;s pick rate and the band is the 95% range around it. A band
                  that crosses the 50% line means we cannot yet say the benefit beats a coin flip. Each person
                  counts once, however many screens they answered. &ldquo;Favored by&rdquo; counts people who picked
                  that benefit more often than not, and Bet #2's agreement bar is {Math.round(AGREEMENT_BAR * 100)}%. One caution:
                  the rates always average 50%, so a runaway leader pulls the others down.
                  &ldquo;Behind&rdquo; means behind the field, not unwanted.
                </p>

                <h4 className="b2-resp-h4" style={{ marginTop: 26 }}>All 20 possible packages, ranked</h4>
                <ul className="b2-combos">
                  {analysis.packages.slice(0, allPackages ? 20 : 5).map((c, idx) => (
                    <li key={c.ids.join('+')} className="b2-combo">
                      <span className="b2-combo-chips">
                        <span className="b2-pick-n">{idx + 1}</span>
                        {c.ids.map((id) => (
                          <span key={id} className="b2-chip b2-chip-sm">
                            <BenefitIcon name={BENEFIT_BY_ID[id].icon} size={14} />
                            {BENEFIT_BY_ID[id].name}
                          </span>
                        ))}
                      </span>
                      <span className="b2-combo-n">{c.picked} of {c.shown} ({Math.round(c.rate * 100)}%)</span>
                    </li>
                  ))}
                </ul>
                <button type="button" className="btn ghost sm" style={{ marginTop: 12 }} onClick={() => setAllPackages(!allPackages)}>
                  {allPackages ? 'Show top 5 only' : 'Show all 20'}
                </button>
                <p className="b2-fine">
                  Every person sees each of the 20 three-benefit packages exactly once, so this is a fair
                  ranking of whole packages, not just single benefits.
                </p>

                {/* A group of one or two produces a percentage that looks like a
                    result and is not one, so those groups are left out rather
                    than shown with a note explaining them away. Below two
                    readable groups there is nothing to compare, so the whole
                    section stays hidden. */}
                {readableAges.length > 1 && (
                  <>
                    <h4 className="b2-resp-h4" style={{ marginTop: 26 }}>Who leads in each age group</h4>
                    <ul className="b2-ages">
                      {readableAges.map((g) => (
                        <li key={g.age}>
                          <span className="b2-ages-age">{g.age}</span>
                          <span className="b2-ages-n">{g.n} {g.n === 1 ? 'person' : 'people'}</span>
                          <span className="b2-ages-top">
                            <BenefitIcon name={BENEFIT_BY_ID[g.top.id].icon} size={14} />
                            {BENEFIT_BY_ID[g.top.id].name} {Math.round(g.top.mean * 100)}%
                            <span className="b2-ages-then">then {BENEFIT_BY_ID[g.second.id].name} {Math.round(g.second.mean * 100)}%</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </>
            )}
          </div>

          {/* Two to a row on a wide screen, one on a phone. The headline
              read stays full width above; these are the supporting cuts. */}
          <div className="b2-cols">
          <div className="b2-card">
            <h3 className="b2-h3">Benefit win rates</h3>
            <ul className="b2-bars">
              {ranking.map((r) => {
                const pct = Math.round(r.rate * 100)
                return (
                  <li key={r.id} className="b2-bar">
                    <span className="b2-bar-name">
                      <BenefitIcon name={BENEFIT_BY_ID[r.id].icon} size={16} />
                      {BENEFIT_BY_ID[r.id].name}
                    </span>
                    <span className="b2-bar-track">
                      <span className="b2-bar-fill" style={{ width: `${Math.max(pct, 2)}%` }} />
                      <span className="b2-bar-mid" />
                    </span>
                    <span className="b2-bar-pct">{pct}%</span>
                  </li>
                )
              })}
            </ul>
            <p className="b2-fine">The dashed line marks 50%. {screens} total choices across {respondents} {respondents === 1 ? 'person' : 'people'}.</p>
          </div>
          <div className="b2-card">
            <h3 className="b2-h3">Who answered</h3>
            <ul className="b2-bars">
              {ageCounts.map(([a, n]) => (
                <li key={a} className="b2-bar">
                  <span className="b2-bar-name">{a}</span>
                  <span className="b2-bar-track"><span className="b2-bar-fill" style={{ width: `${Math.max((n / ageMax) * 100, 3)}%` }} /></span>
                  <span className="b2-bar-pct">{n}</span>
                </li>
              ))}
            </ul>
            <p className="b2-fine">Age of the {respondents} {respondents === 1 ? 'person' : 'people'} who took the survey.</p>
          </div>
          </div>

          <div className="b2-cols">
          {topCombos.length > 0 && (
            <div className="b2-card">
              <h3 className="b2-h3">Most-picked exact packages</h3>
              <ul className="b2-combos">
                {topCombos.map((c, idx) => (
                  <li key={idx} className="b2-combo">
                    <span className="b2-combo-chips">
                      {c.ids.map((id) => (
                        <span key={id} className="b2-chip b2-chip-sm">
                          <BenefitIcon name={BENEFIT_BY_ID[id].icon} size={14} />
                          {BENEFIT_BY_ID[id].name}
                        </span>
                      ))}
                    </span>
                    <span className="b2-combo-n">{c.n} {c.n === 1 ? 'pick' : 'picks'}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {fuStats && (
            <div className="b2-card">
              <h3 className="b2-h3">Closing follow-up</h3>
              <p className="b2-desc" style={{ marginBottom: 14 }}>
                At the end of the survey people are asked whether they want to hear more about a
                plan like this, and if so for an email. {fuStats.optIns} of {fuStats.answered}{' '}
                {fuStats.answered === 1 ? 'person who answered' : 'people who answered'} said yes
                ({Math.round(fuStats.keenRate * 100)}%), and {fuStats.withEmail} left an email.
              </p>
              {fuStats.enablers.length > 0 && (
                <>
                  <ul className="b2-bars">
                    {fuStats.enablers.map(([label, n]) => (
                      <li key={label} className="b2-bar">
                        <span className="b2-bar-name">{label}</span>
                        <span className="b2-bar-track">
                          <span className="b2-bar-fill" style={{ width: `${Math.max((n / fuStats.max) * 100, 3)}%` }} />
                        </span>
                        <span className="b2-bar-pct">{n}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="b2-fine">
                    From an earlier version of the closing question, which asked what would make
                    people use their top benefit. That question has been replaced, so this covers
                    only the responses collected before the change.
                  </p>
                </>
              )}
            </div>
          )}
          </div>

          <details className="b2-card b2-more">
            <summary><span className="b2-h3">Individual responses</span><span className="b2-more-n">{roundRows.length} in this round · open to read each one</span></summary>
            <div className="b2-resp-head">
              
              {anyEmails && (
                <label className="b2-reveal">
                  <input
                    type="checkbox"
                    checked={showEmails}
                    onChange={(e) => setShowEmails(e.target.checked)}
                  />
                  Show email addresses
                </label>
              )}
              {anyEmails && showEmails && (
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={async () => toast((await copyText(interestEmails.join(', '))) ? `${interestEmails.length} emails copied` : 'Copy failed')}
                >
                  Copy interest list ({interestEmails.length})
                </button>
              )}
            </div>
            <p className="b2-desc" style={{ marginBottom: 16 }}>
              Every response, newest first. Click one to see the ten picks behind it and what that
              person said at the end.
              {anyEmails && ' Email addresses stay hidden until you ask for them, so this page is safe to share on a screen.'}
            </p>

            <ul className="b2-resp">
              {roundRows.slice(0, limit).map((r) => {
                const open = openId === r.id
                const own = tallyResponses([r], { round: rowRound(r) })
                const top = own.ranking.find((x) => x.appear > 0)
                const fu = fuByRespondent[r.respondent]
                const picks = r.choices || []
                return (
                  <li key={r.id} className={'b2-resp-item' + (open ? ' is-open' : '')}>
                    <button
                      type="button"
                      className="b2-resp-row"
                      aria-expanded={open}
                      onClick={() => setOpenId(open ? null : r.id)}
                    >
                      <span className="b2-resp-when">{fmtWhen(r.created_at)}</span>
                      <span className="b2-resp-age">{r.age || 'Age not given'}</span>
                      <span className="b2-resp-top">
                        {top ? (
                          <>
                            <BenefitIcon name={BENEFIT_BY_ID[top.id].icon} size={14} />
                            {BENEFIT_BY_ID[top.id].name}
                          </>
                        ) : '—'}
                      </span>
                      <span className="b2-resp-tags">
                        {fu?.wants_results && (
                          <span className="b2-resp-flag">{fu.email ? 'interested + email' : 'interested'}</span>
                        )}
                        <span className="b2-resp-caret" aria-hidden="true">{open ? '−' : '+'}</span>
                      </span>
                    </button>

                    {open && (
                      <div className="b2-resp-body">
                        <h4 className="b2-resp-h4">Their ten picks</h4>
                        <ol className="b2-picks">
                          {picks.map((ch, i) => {
                            const chosen = ch.chosen === 'right' ? ch.right : ch.left
                            const other = ch.chosen === 'right' ? ch.left : ch.right
                            return (
                              <li key={i} className="b2-pick">
                                <span className="b2-pick-n">{i + 1}</span>
                                <span className="b2-pick-side">
                                  {(chosen || []).map((id) => (
                                    <span key={id} className="b2-chip b2-chip-sm b2-chip-won">
                                      <BenefitIcon name={BENEFIT_BY_ID[id]?.icon} size={13} />
                                      {BENEFIT_BY_ID[id]?.name || id}
                                    </span>
                                  ))}
                                </span>
                                <span className="b2-pick-vs">over</span>
                                <span className="b2-pick-side b2-pick-lost">
                                  {(other || []).map((id) => (
                                    <span key={id} className="b2-chip b2-chip-sm">
                                      <BenefitIcon name={BENEFIT_BY_ID[id]?.icon} size={13} />
                                      {BENEFIT_BY_ID[id]?.name || id}
                                    </span>
                                  ))}
                                </span>
                              </li>
                            )
                          })}
                        </ol>
                        {picks.length !== 10 && (
                          <p className="b2-fine">
                            {picks.length} of 10 screens answered, so this one is partial.
                          </p>
                        )}

                        <h4 className="b2-resp-h4">How often they picked each benefit</h4>
                        <ul className="b2-bars">
                          {own.ranking.filter((x) => x.appear > 0).map((x) => (
                            <li key={x.id} className="b2-bar">
                              <span className="b2-bar-name">
                                <BenefitIcon name={BENEFIT_BY_ID[x.id].icon} size={16} />
                                {BENEFIT_BY_ID[x.id].name}
                              </span>
                              <span className="b2-bar-track">
                                <span className="b2-bar-fill" style={{ width: `${Math.max(x.rate * 100, 2)}%` }} />
                                <span className="b2-bar-mid" />
                              </span>
                              <span className="b2-bar-pct">{x.wins}/{x.appear}</span>
                            </li>
                          ))}
                        </ul>

                        <h4 className="b2-resp-h4">At the end of the survey</h4>
                        {fu ? (
                          <dl className="b2-resp-fu">
                            <dt>Wants to hear more</dt>
                            <dd>{fu.wants_results ? 'Yes' : 'No'}</dd>
                            {fu.enabler && (
                              <>
                                <dt>What would make them use it</dt>
                                <dd>{fu.enabler} <span className="b2-mask">(earlier version of the question)</span></dd>
                              </>
                            )}
                            {fu.wants_results && fu.email && anyEmails && (
                              <>
                                <dt>Email</dt>
                                <dd>
                                  {showEmails
                                    ? fu.email
                                    : <span className="b2-mask">hidden, tick “Show email addresses” above</span>}
                                </dd>
                              </>
                            )}
                          </dl>
                        ) : (
                          <p className="b2-fine" style={{ marginTop: 0 }}>
                            They finished the picks but did not answer the closing question.
                          </p>
                        )}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>

            {roundRows.length > limit && (
              <button type="button" className="btn ghost sm" style={{ marginTop: 14 }} onClick={() => setLimit(limit + 50)}>
                Show more ({roundRows.length - limit} left)
              </button>
            )}
          </details>

          <div className="b2-share">
            <span>Survey link to share:</span>
            <code>{SURVEY_LINK}</code>
          </div>
        </>
      )}
    </div>
  )
}
