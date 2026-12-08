import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase, isConfigured } from '../lib/supabase.js'
import { R2_BY_ID, analyzeResponses } from '../data/packages.js'
import BenefitIcon from '../components/BenefitIcon.jsx'

/* A clickable picture of the package as a member would meet it.

   It is NOT a copy of any real insurer's site or app. The plan in the mock
   has no name, logo or borrowed layout, and the page says so, because the
   point is to let a partner imagine the experience in their own product, not
   to imitate that product. The blue is the project's own, used at the
   partners' request.

   Everything with a dollar sign besides the allowance is an example price,
   labelled as such on screen. The allowance itself has no price to the
   member anywhere: we have never tested one.

   Two ways to use it: Story walks one person through a month, one step per
   click, for presenting. Explore leaves the phone free to tap. */

const START = 300

// What each of the fixed three could be spent on. Examples came from the
// partners; prices are illustrative round numbers, not quotes.
const SHELF = {
  everyday: [
    ['Allergy relief, 30 day supply', 14],
    ['Sunscreen and first aid restock', 18],
    ['Vitamins, 3 months', 21],
  ],
  mental: [
    ['Mindfulness app, 3 months', 30],
    ['Coaching session for a career change', 60],
    ['Sleep support program', 25],
  ],
  fitness: [
    ['Yoga class, drop in', 22],
    ['Gym membership, one month', 65],
    ['Sports massage', 60],
  ],
  // The survey's other four, so whichever two lead can be opened too.
  pt: [['Physical therapy session', 45], ['Mobility program, one month', 25]],
  transport: [['Ride to an appointment', 18], ['Ride to the pharmacy', 12]],
  derm: [['Dermatology visit', 50], ['Acne treatment, one month', 20]],
  nutrition: [['Session with a dietitian', 45], ['Meal planning program, one month', 20]],
}
const NAMES = { everyday: 'Everyday health', mental: 'Mental wellbeing', fitness: 'Physical wellbeing' }
const LABEL = new Proxy(NAMES, { get: (t, k) => t[k] || R2_BY_ID[k]?.name || k })
const FIXED = ['everyday', 'mental', 'fitness']

/* The story. Each step names the screen the phone shows and anything that
   has already been spent by that point, so stepping back and forth is exact. */
const STORY = [
  { screen: 'enroll', added: false, spent: [],
    k: 'Meet Jordan', h: 'Jordan is 21, works, goes to school, and has had health insurance their whole life.',
    p: 'Jordan is on a parent’s plan. Money is tight, and anything that is not rent or food is the first thing to go.' },
  { screen: 'enroll', added: true, spent: [],
    k: 'One tap', h: 'At enrollment there is one extra, and it is added with one tap.',
    p: 'No second form, no separate account. It is offered where the plan is already being chosen, by whoever enrolls the household.' },
  { screen: 'home', added: true, spent: [],
    k: 'It lives with their care', h: '$300 is set aside for Jordan’s wellbeing, and only for that.',
    p: 'It sits in the same place as appointments and the member card, so nobody has to remember it exists.' },
  { screen: 'shelf', cat: 'fitness', added: true, spent: [],
    k: 'The 24th', h: 'Rent went out last week. The yoga class Jordan likes is $22.',
    p: 'Most months this is where Jordan skips it. Not for lack of wanting to go, but because it has to compete with everything else.' },
  { screen: 'paid', cat: 'fitness', item: 0, added: true, spent: [['fitness', 0]],
    k: 'Jordan goes', h: 'Nothing leaves Jordan’s bank account.',
    p: 'The money was never part of the monthly fight, so the class did not have to win it.' },
  { screen: 'activity', added: true, spent: [['fitness', 0], ['everyday', 0], ['mental', 0], ['fitness', 0]],
    k: 'A few months on', h: 'Two classes, allergy season, and an app that helps with sleep.',
    p: 'Small things, all of them the kind Jordan used to put off. The summary shows where it went and what is left, and it is different for every member.' },
]

function useExtras() {
  // The two open slots are whatever leads round 2 beyond the fixed three.
  const [rows, setRows] = useState([])
  useEffect(() => {
    if (!isConfigured) return
    let alive = true
    supabase.from('bet2_responses').select('age, choices')
      .then(({ data, error }) => { if (alive && !error) setRows(data || []) })
    return () => { alive = false }
  }, [])
  return useMemo(() => {
    const a = analyzeResponses(rows, { round: 2 })
    // With nothing readable (always the case signed out, on /try) the slots stay
    // open. A list in its default order is not a survey result.
    const extra = a.n ? a.benefits.filter((b) => !FIXED.includes(b.id)).slice(0, 2) : []
    return { n: a.n, extra }
  }, [rows])
}

function Money({ value }) {
  // Counts toward the new balance so a payment is seen, not just reported.
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const a = from.current, b = value
    if (a === b) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { from.current = b; setShown(b); return }
    let raf; const t0 = performance.now()
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 600)
      setShown(Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = b
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); from.current = b }
  }, [value])
  return <>${shown}</>
}

function Ring({ left }) {
  const r = 52, c = 2 * Math.PI * r
  return (
    <svg className="pt-ring" viewBox="0 0 128 128" aria-hidden="true">
      <circle cx="64" cy="64" r={r} className="pt-ring-bg" />
      <circle cx="64" cy="64" r={r} className="pt-ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - left / START)} transform="rotate(-90 64 64)" />
    </svg>
  )
}

// What the phone's caption says at each step when it plays inside a slide.
const EMBED_CAPS = ['At enrollment', 'One tap adds it', '$300 set aside', 'The 24th of the month', '$0 from pocket', 'A few months on']

/* Driven from a clicker inside a slide: one press of Next per step, so the
   phone never runs ahead of the person talking. Each step ends on a known
   screen; the press that starts it shows the tap first, then the result.
   1: the switch goes on, then the home screen. 2: physical wellbeing opens.
   3: the gym membership is paid for. */
const DRIVE_END = [
  { screen: 'enroll', cat: 'fitness', item: 1, added: false, spent: [] },
  { screen: 'home', cat: 'fitness', item: 1, added: true, spent: [] },
  { screen: 'shelf', cat: 'fitness', item: 1, added: true, spent: [] },
  { screen: 'paid', cat: 'fitness', item: 1, added: true, spent: [['fitness', 1]] },
]
function useDrive(drive) {
  const on = drive != null
  const end = (k) => DRIVE_END[Math.max(0, Math.min(DRIVE_END.length - 1, k))]
  const [st, setSt] = useState(() => ({ ...end(drive || 0), tap: null }))
  const first = useRef(true)
  useEffect(() => {
    if (!on) return undefined
    // The first paint, or a step back, lands on the finished screen at once.
    if (first.current) { first.current = false; setSt({ ...end(drive), tap: drive === 2 ? 'use' : null }); return undefined }
    const timers = []
    const at = (ms, fn) => timers.push(setTimeout(fn, ms))
    const from = end(drive - 1)
    if (drive === 1) {
      setSt({ ...from, tap: 'switch' })
      at(650, () => setSt({ ...from, added: true, tap: null }))
      at(1500, () => setSt({ ...from, added: true, tap: 'continue' }))
      at(2150, () => setSt({ ...end(1), tap: null }))
    } else if (drive === 2) {
      setSt({ ...from, tap: 'tile' })
      at(750, () => setSt({ ...end(2), tap: null }))
      at(1500, () => setSt({ ...end(2), tap: 'use' }))
    } else if (drive === 3) {
      setSt({ ...from, tap: 'use' })
      at(600, () => setSt({ ...end(3), tap: null }))
    } else setSt({ ...end(drive), tap: null })
    return () => timers.forEach(clearTimeout)
  }, [on, drive])
  return on ? st : null
}

export default function Prototype({ embed = false, full = false, hands = false, name = 'Jordan', drive }) {
  const { n, extra } = useExtras()
  const driven = useDrive(drive)
  const tapOn = (k) => (driven?.tap === k ? ' pt-tap' : '')
  // On a real phone there is no story panel: it opens at enrollment, ready to tap.
  const [mode, setMode] = useState(full || hands ? 'explore' : 'story')
  const [step, setStep] = useState(0)
  // Explore mode keeps its own state so the story can always be replayed clean.
  const [free, setFree] = useState(full || hands
    ? { screen: 'enroll', cat: 'fitness', item: 0, added: false, spent: [] }
    : { screen: 'home', cat: 'fitness', item: 0, added: true, spent: [] })

  const s = driven || (mode === 'story' ? STORY[step] : free)
  const spentTotal = s.spent.reduce((t, [c, i]) => t + SHELF[c][i][1], 0)
  const left = START - spentTotal
  const story = mode === 'story'
  /* The phone always works. Tapping it during the story hands over to
     Explore from exactly where the story stands, so nothing on it is ever
     a dead button. */
  const live = () => (story ? { cat: 'fitness', item: 0, ...STORY[step], spent: [...STORY[step].spent] } : free)
  const go = (patch) => { setFree({ ...live(), ...patch }); if (story) setMode('explore') }
  const buy = (cat, item) => {
    if (SHELF[cat][item][1] > left) return
    const f = live()
    setFree({ ...f, screen: 'paid', cat, item, spent: [...f.spent, [cat, item]] })
    if (story) setMode('explore')
  }

  // Embedded in a slide, the story plays itself on a loop: a recording that
  // cannot fail to load. The last step holds a little longer.
  useEffect(() => {
    if (!embed) return
    const t = setTimeout(() => setStep((x) => (x + 1) % STORY.length), step === STORY.length - 1 ? 5200 : 3400)
    return () => clearTimeout(t)
  }, [embed, step])

  // Arrow keys step the story, so it can be driven from a clicker.
  useEffect(() => {
    if (!story || embed) return
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setStep((x) => Math.min(STORY.length - 1, x + 1))
      if (e.key === 'ArrowLeft') setStep((x) => Math.max(0, x - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [story])

  const Tile = ({ id }) => (
    <button type="button" className={'pt-tile' + (id === 'fitness' ? tapOn('tile') : '')} onClick={() => go({ screen: 'shelf', cat: id })}>
      <span className="pt-tile-ico"><BenefitIcon name={R2_BY_ID[id].icon} size={20} /></span>
      <span>{LABEL[id]}</span>
    </button>
  )

  const screen = (() => {
    if (s.screen === 'enroll') return (
      <div className="pt-body">
        <div className="pt-steps">Step 3 of 4 · Extras</div>
        <h3 className="pt-h">Anything to add to your plan?</h3>
        <div className={'pt-offer' + (s.added ? ' on' : '')}>
          <div className="pt-offer-top">
            <div>
              <div className="pt-offer-name">Wellbeing allowance</div>
              <div className="pt-offer-sub">$300 a year. Spend it your way.</div>
            </div>
            <button type="button" className={'pt-switch' + (s.added ? ' on' : '') + tapOn('switch')} role="switch" aria-checked={s.added}
              aria-label="Add the wellbeing allowance" onClick={() => go({ added: !s.added })}><span /></button>
          </div>
          <div className="pt-chips">{FIXED.map((id) => <span key={id}><BenefitIcon name={R2_BY_ID[id].icon} size={13} />{LABEL[id]}</span>)}</div>
          <p className="pt-small">For the everyday things a plan usually leaves out. You decide how to split it.</p>
        </div>
        <div className="pt-offer pt-muted">
          <div className="pt-offer-name">Other extras</div>
          <div className="pt-offer-sub">Shown here as they are today.</div>
        </div>
        <button type="button" className={'pt-btn' + tapOn('continue')} onClick={() => go({ screen: 'home' })}>
          {s.added ? 'Continue with the allowance' : 'Continue'}
        </button>
      </div>
    )
    if (s.screen === 'home') return (
      <div className="pt-body">
        <div className="pt-hi">Hi, {name}</div>
        <div className="pt-balance">
          <Ring left={left} />
          <div className="pt-balance-n"><b><Money value={left} /></b><span>left of ${START} this year</span></div>
        </div>
        <div className="pt-lab">Spend it on</div>
        <div className="pt-tiles">
          {FIXED.map((id) => <Tile key={id} id={id} />)}
          {[0, 1].map((i) => extra[i]
            ? <button type="button" key={i} className="pt-tile pt-tile-open" onClick={() => go({ screen: 'shelf', cat: extra[i].id })}><span className="pt-tile-ico"><BenefitIcon name={R2_BY_ID[extra[i].id].icon} size={20} /></span><span>{R2_BY_ID[extra[i].id].name}</span><em>leading our survey</em></button>
            : <div key={i} className="pt-tile pt-tile-open"><span className="pt-tile-ico">+</span><span>Open slot</span><em>decided by our survey</em></div>)}
        </div>
        <button type="button" className="pt-link" onClick={() => go({ screen: 'activity' })}>See your summary</button>
      </div>
    )
    if (s.screen === 'shelf') return (
      <div className="pt-body">
        <button type="button" className="pt-back" onClick={() => go({ screen: 'home' })}>&larr; Back</button>
        <h3 className="pt-h"><BenefitIcon name={R2_BY_ID[s.cat].icon} size={20} /> {LABEL[s.cat]}</h3>
        <div className="pt-left"><Money value={left} /> left</div>
        <ul className="pt-list">
          {SHELF[s.cat].map(([name, price], i) => (
            <li key={name} className={(driven ? i === 1 : story && i === 0) && s.cat === 'fitness' ? 'hot' : ''}>
              <div><b>{name}</b><span>${price} · example price</span></div>
              <button type="button" className={'pt-use' + (i === 1 ? tapOn('use') : '')} onClick={() => buy(s.cat, i)} disabled={price > left}>Use allowance</button>
            </li>
          ))}
        </ul>
      </div>
    )
    if (s.screen === 'paid') {
      const [name, price] = SHELF[s.cat][s.item]
      return (
        <div className="pt-body pt-center">
          <div className="pt-check" aria-hidden="true">&#10003;</div>
          <h3 className="pt-h">Paid with your allowance</h3>
          <p className="pt-paid-item">{name}</p>
          <div className="pt-paid-row"><span>From your allowance</span><b>${price}</b></div>
          <div className="pt-paid-row"><span>From your pocket</span><b>$0</b></div>
          <div className="pt-paid-row pt-paid-left"><span>Left this year</span><b><Money value={left} /></b></div>
          <button type="button" className="pt-btn" onClick={() => go({ screen: 'home' })}>Done</button>
        </div>
      )
    }
    /* The summary. Everything on it is worked out from what this person has
       actually spent, so it reads differently for everyone who uses it. */
    const byCat = {}
    for (const [c, i] of s.spent) byCat[c] = (byCat[c] || 0) + SHELF[c][i][1]
    const cats = Object.entries(byCat).sort((x, y) => y[1] - x[1])
    const unused = FIXED.filter((id) => !byCat[id])
    const line = s.spent.length === 0
      ? 'Nothing spent yet. Your $300 is waiting for whatever you need first.'
      : cats.length === 1
        ? `So far it has all gone to ${LABEL[cats[0][0]].toLowerCase()}.`
        : cats[0][1] === cats[1][1]
          ? `You have split it evenly between ${LABEL[cats[0][0]].toLowerCase()} and ${LABEL[cats[1][0]].toLowerCase()}.`
          : `Most of it has gone to ${LABEL[cats[0][0]].toLowerCase()}.`
    const nudge = s.spent.length === 0 ? '' : left < 40
      ? 'You have used nearly all of this year\u2019s allowance.'
      : unused.length
        ? `You have not touched ${unused.map((id) => LABEL[id].toLowerCase()).join(' or ')} yet.`
        : `You still have $${left} for the rest of the year.`
    return (
      <div className="pt-body">
        <button type="button" className="pt-back" onClick={() => go({ screen: 'home' })}>&larr; Back</button>
        <h3 className="pt-h">Your year so far</h3>
        <div className="pt-balance pt-balance-sm">
          <Ring left={left} />
          <div className="pt-balance-n"><b><Money value={left} /></b><span>left of ${START} · ${spentTotal} used</span></div>
        </div>
        <div className="pt-insight"><b>{line}</b>{nudge && <span>{nudge}</span>}</div>
        {cats.length > 0 && (
          <>
            <div className="pt-lab">Where it went</div>
            <ul className="pt-split">
              {cats.map(([c, amt]) => (
                <li key={c}>
                  <span className="pt-tile-ico sm"><BenefitIcon name={R2_BY_ID[c].icon} size={15} /></span>
                  <span className="pt-split-main">
                    <span className="pt-split-top"><span>{LABEL[c]}</span><b>${amt}</b></span>
                    <span className="pt-split-bar"><span style={{ width: `${(amt / spentTotal) * 100}%` }} /></span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="pt-lab">{s.spent.length} {s.spent.length === 1 ? 'purchase' : 'purchases'}</div>
            <ul className="pt-act">
              {s.spent.map(([c, i], k) => (
                <li key={k}><span>{SHELF[c][i][0]}</span><b>${SHELF[c][i][1]}</b></li>
              ))}
            </ul>
          </>
        )}
        <div className="pt-paid-row"><span>From your pocket, all year</span><b>$0</b></div>
      </div>
    )
  })()

  // The phone on its own, filling a real phone's screen. No frame, no story.
  if (full) return (
    <div className="pt-full">
      <div className="pt-phone pt-phone-full" role="group" aria-label="Prototype">
        <div className="pt-bar"><span className="pt-logo" aria-hidden="true" /> Your health plan<span className="pt-tag">concept</span></div>
        {screen}
        <div className="pt-full-foot">
          <span>A student research concept. Not a real plan or offer. Prices are examples.</span>
          <button type="button" onClick={() => setFree({ screen: 'enroll', cat: 'fitness', item: 0, added: false, spent: [] })}>Start over</button>
        </div>
      </div>
    </div>
  )

  // Inside a slide, but driven by hand: the presenter taps it live. Nothing
  // plays by itself, and Start over puts it back at enrollment.
  if (driven) return (
    <div className="pt-phone pt-hands pt-driven" role="group" aria-label="The prototype, stepping through one purchase">
      <div className="pt-bar"><span className="pt-logo" aria-hidden="true" /> Your health plan<span className="pt-tag">concept</span></div>
      {screen}
    </div>
  )
  if (hands) return (
    <div className="pt-phone pt-hands" role="group" aria-label="The prototype, live">
      <div className="pt-bar"><span className="pt-logo" aria-hidden="true" /> Your health plan<span className="pt-tag">concept</span></div>
      {screen}
      <button type="button" className="pt-hands-reset" onClick={() => setFree({ screen: 'enroll', cat: 'fitness', item: 0, added: false, spent: [] })}>Start over</button>
    </div>
  )

  if (embed) return (
    <div className="pt-phone pt-embed" aria-label="The prototype, playing through one month">
      <div className="pt-bar"><span className="pt-logo" aria-hidden="true" /> Your health plan<span className="pt-tag">concept</span></div>
      {screen}
      <div className="pt-embed-cap">{EMBED_CAPS[step]}</div>
    </div>
  )

  return (
    <div className="grid" style={{ gap: 18 }}>
      {/* The phone sits beside the title so the whole of it is on screen while presenting. */}
      <div className="pt-stage">
        <div className="pt-side">
          <div>
            <div className="eyebrow">Concept prototype</div>
            <h1 style={{ fontFamily: 'var(--serif)', fontWeight: 600, fontSize: 'clamp(24px,4vw,32px)', margin: '4px 0 6px' }}>
              The package, as a member would meet it
            </h1>
            <p className="lede" style={{ margin: 0 }}>
              A clickable sketch of the experience inside a health plan&rsquo;s own app: adding the allowance at enrollment,
              seeing the balance, and spending it. The plan here has no name on purpose. Picture it in yours.
            </p>
          </div>

          <div className="pt-note">
            <b>A student research concept.</b> This is not a Kaiser Permanente product, design or screen, and nothing here has been priced or approved.
            Item prices are examples.
          </div>

          <div className="pt-modes" role="group" aria-label="How to use the prototype">
            <button type="button" className={story ? 'on' : ''} aria-pressed={story} onClick={() => setMode('story')}>Story</button>
            <button type="button" className={!story ? 'on' : ''} aria-pressed={!story} onClick={() => setMode('explore')}>Explore</button>
          </div>

          {story ? (
            <div className="pt-story" aria-live="polite">
              <div className="pt-story-k">{step + 1} of {STORY.length} · {STORY[step].k}</div>
              <h2>{STORY[step].h}</h2>
              <p>{STORY[step].p}</p>
              <p className="pt-hint">Or tap the phone at any point to take over.</p>
              <div className="pt-nav">
                <button type="button" className="btn ghost sm" onClick={() => setStep((x) => Math.max(0, x - 1))} disabled={step === 0}>&larr; Back</button>
                {step < STORY.length - 1
                  ? <button type="button" className="btn sm" onClick={() => setStep((x) => x + 1)}>Next &rarr;</button>
                  : <button type="button" className="btn sm" onClick={() => { setFree({ screen: 'home', cat: 'fitness', item: 0, added: true, spent: [] }); setMode('explore') }}>Try it yourself &rarr;</button>}
              </div>
              <div className="pt-dots" aria-hidden="true">{STORY.map((_, i) => <span key={i} className={i === step ? 'on' : i < step ? 'done' : ''} />)}</div>
            </div>
          ) : (
            <div className="pt-story">
              <div className="pt-story-k">Explore</div>
              <h2>Tap around the phone.</h2>
              <p>Everything on the phone works. Open a category, use the allowance on anything, and watch the balance move. Nothing ever comes out of pocket.</p>
              <div className="pt-nav">
                <button type="button" className="btn ghost sm" onClick={() => setFree({ screen: 'enroll', cat: 'fitness', item: 0, added: false, spent: [] })}>Start at enrollment</button>
                <button type="button" className="btn ghost sm" onClick={() => setFree({ screen: 'home', cat: 'fitness', item: 0, added: true, spent: [] })}>Reset the balance</button>
              </div>
            </div>
          )}

          <div className="pt-try">
            <div>
              <b>Try it on a real phone</b>
              <span>The same prototype, full screen, with nothing around it. Good for handing someone your phone or recording the screen.</span>
            </div>
            <a className="btn ghost sm" href="/try" target="_blank" rel="noreferrer">Open the phone version</a>
          </div>

          <ul className="pt-points">
            <li><b>Three benefits are fixed:</b> everyday health, mental wellbeing and physical wellbeing.</li>
            <li><b>Up to two more are earned.</b> The open slots on the home screen show whatever is leading round 2 of our choice survey{n ? `, from ${n} ${n === 1 ? 'person' : 'people'} so far` : ''}.</li>
            <li><b>No price to the member is shown,</b> because we have not tested one.</li>
          </ul>
        </div>

        <div className="pt-phone-wrap">
          <div className="pt-phone" role="group" aria-label="Prototype phone screen">
            <div className="pt-bar"><span className="pt-logo" aria-hidden="true" /> Your health plan<span className="pt-tag">concept</span></div>
            {screen}
          </div>
        </div>
      </div>
    </div>
  )
}
