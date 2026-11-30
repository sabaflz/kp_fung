import { useEffect, useMemo, useState } from 'react'
import { T } from './content.jsx'
import { supabase, isConfigured } from '../lib/supabase.js'
import { R2_BY_ID, analyzeResponses } from '../data/packages.js'
import Prototype from '../pages/Prototype.jsx'

/* Final Showcase, Dec 8. Nine slides, seven and a half minutes.

   Built on the six beats from the Nov 17 class: the moment, what people do
   today, the comparison, what we built, proof of use, and the call. Judges
   see the project for the first time and score innovation, presentation,
   technical use, health impact and go to market, so each of those has a
   slide where it is the point.

   The opening is a real interview (Oct 15). "Jordan" is not the person's
   real name; the team chose it to protect them. Everything else about the
   story is as they told it. Nothing in this deck is invented. Where a
   number is not in yet, the slide reads it live or says so.

   The prototype on slide 5 is the real component playing itself, so there is
   no video file to fail. No partner logo appears anywhere. */

const SANS = "'Inter', system-ui, sans-serif"
const SERIF = "'Newsreader', Georgia, serif"
const NAVY = '#0E1E3A'
const BAR = <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: 12, background: '#003087' }} />
const base = (bg, fg) => ({
  width: '100%', height: '100%', boxSizing: 'border-box', position: 'relative', overflow: 'hidden',
  fontFamily: SANS, background: bg, color: fg, padding: '54px 68px', display: 'flex', flexDirection: 'column',
})
const card = { background: '#FFFFFF', border: '1px solid #E4E2DB', borderRadius: 14, padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 8 }
const tag = (c) => ({ fontSize: 13.5, fontWeight: 700, letterSpacing: '1.6px', color: c, textTransform: 'uppercase' })
const pill = { fontSize: 15, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: '#FFFFFF', background: '#003087', padding: '7px 15px', borderRadius: 999, alignSelf: 'flex-start', margin: 0 }
const h2 = { fontFamily: SERIF, fontSize: 42, fontWeight: 600, lineHeight: 1.06, color: '#16233E', margin: '2px 0 0' }
const Head = ({ ey, eyp, h, hp }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
    <p style={pill}><T p={eyp}>{ey}</T></p>
    <h2 style={h2}><T p={hp}>{h}</T></h2>
  </div>
)

/* ---- 1 · The moment. No title, no names: the room meets a person first. ---- */
const S1 = (
  <div style={{ ...base(NAVY, '#EEF3FA'), justifyContent: 'center', gap: 30, padding: '70px 96px' }}>
    <p style={{ fontFamily: SERIF, fontSize: 58, fontWeight: 600, lineHeight: 1.14, color: '#FFFFFF', margin: 0 }}>
      <T p="m2.l1">This summer, Jordan, who is 21, noticed something wrong with the skin around their eyes.</T>
    </p>
    <p style={{ fontFamily: SERIF, fontSize: 58, fontWeight: 600, lineHeight: 1.14, color: '#8FC3F2', margin: 0 }}>
      <T p="m2.l2">Jordan never got it checked.</T>
    </p>
    <p style={{ fontSize: 19, color: '#8FA6C6', margin: '14px 0 0' }}>
      <T p="m.src">From one of our interviews, October 2026. A working student, insured since childhood.</T>
    </p>
  </div>
)

/* ---- 2 · Why: insured, and still going without. Health impact. ---- */
const Big = ({ k, n, t, s }) => (
  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
    <span style={{ fontFamily: SERIF, fontSize: 104, fontWeight: 600, lineHeight: 0.95, color: '#FFFFFF' }}><T p={`w.n${k}`}>{n}</T></span>
    <p style={{ fontSize: 21, lineHeight: 1.4, color: '#D6E4F7', margin: 0 }}><T p={`w.t${k}`} b="#FFFFFF">{t}</T></p>
    <span style={{ fontSize: 13.5, color: '#8FA6C6' }}><T p={`w.s${k}`}>{s}</T></span>
  </div>
)
const S2 = (
  <div style={{ ...base(NAVY, '#C9D6EA'), gap: 26 }}>
    <span style={{ ...tag('#6FB0EC'), fontSize: 15, letterSpacing: '2.5px' }}><T p="w.ey">Insured, and still going without</T></span>
    <h2 style={{ fontFamily: SERIF, fontSize: 46, fontWeight: 600, lineHeight: 1.1, color: '#FFFFFF', margin: 0, maxWidth: 1050 }}>
      <T p="w2.h2">Jordan’s dad had hurt his shoulder that month. The family’s health money seemed used up, so Jordan decided to wait.</T>
    </h2>
    <div style={{ display: 'flex', gap: 46, flex: 1, alignItems: 'center' }}>
      <Big k="1" n="40%" t="of adults under 30 **skipped or put off care they needed** last year because of cost." s="KFF, 2026. All adults: 28%." />
      <Big k="2" n="67%" t="of 18 to 34 year olds feel **“consumed” by worries about money**." s="American Psychological Association, Stress in America 2023." />
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #2B4A73', paddingTop: 14, fontSize: 18, color: '#AEC2DD' }}>
      <span><T p="w.team">Saba Feilizadeh · Derek Hernandez Alonso · Alexandra Arcaro</T></span>
      <span><T p="w.proj">Supplemental benefits for 18 to 30 year olds</T></span>
    </div>
  </div>
)

/* ---- 3 · What they do today. The real competitor. ---- */
const Way = ({ k, h, p }) => (
  <div style={{ ...card, flex: 1, gap: 6, padding: '18px 20px' }}>
    <h3 style={{ fontFamily: SERIF, fontSize: 25, fontWeight: 600, lineHeight: 1.15, color: '#16233E', margin: 0 }}><T p={`t.h${k}`}>{h}</T></h3>
    <p style={{ fontSize: 16.5, lineHeight: 1.42, color: '#5B6678', margin: 0 }}><T p={`t.p${k}`}>{p}</T></p>
  </div>
)
const S3 = (
  <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 18 }}>
    {BAR}
    <Head eyp="t.ey" ey="What they do today" hp="t.h2" h="Our competitor is not another plan. It is going without." />
    <div style={{ display: 'flex', gap: 14 }}>
      <Way k="1b" h="Ask an AI what it might be" p="Jordan did exactly this, meaning to see a doctor later." />
      <Way k="2" h="Find the free version" p="One person backed out of a calorie tracking app the moment it asked for a subscription." />
      <Way k="3" h="Call a parent" p="A new teacher in her first apartment still lets her parents handle all of it." />
      <Way k="4" h="Wait and hope" p="“It kind of feels like something I’ll deal with when the time comes.”" />
    </div>
    <div style={{ ...card, flex: 1, borderLeft: '7px solid #003087', justifyContent: 'center', gap: 10 }}>
      <p style={{ fontFamily: SERIF, fontSize: 31, fontWeight: 600, lineHeight: 1.28, color: '#16233E', margin: 0 }}>
        <T p="t.quote">“Most of it kind of includes families, or some pre-notion of an already established life. We already grew up being pretty much very independent.”</T>
      </p>
      <span style={{ fontSize: 16, color: '#7A8291' }}><T p="t.who">A young adult on his first employer plan, in one of our 11 interviews</T></span>
    </div>
  </div>
)

/* ---- 4 · The comparison: the same day of the month, twice. ---- */
const Col = ({ k, lab, c, bg, fg, rows, end }) => (
  <div style={{ flex: 1, background: bg, borderRadius: 16, padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 14, border: bg === '#FFFFFF' ? '1px solid #E4E2DB' : 'none' }}>
    <span style={tag(c)}><T p={`c.l${k}`}>{lab}</T></span>
    {rows.map((r, i) => (
      <p key={i} style={{ fontSize: 22, lineHeight: 1.36, color: fg, margin: 0 }}><T p={`c.r${k}${i}`}>{r}</T></p>
    ))}
    <p style={{ fontFamily: SERIF, fontSize: 31, fontWeight: 600, lineHeight: 1.2, color: bg === '#FFFFFF' ? '#16233E' : '#FFFFFF', margin: 'auto 0 0' }}><T p={`c.e${k}`}>{end}</T></p>
  </div>
)
const S4 = (
  <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 18 }}>
    {BAR}
    <Head eyp="c.ey" ey="The same day, twice" hp="c.h2" h="The 24th of the month. Rent went out last week." />
    <div style={{ display: 'flex', gap: 18, flex: 1 }}>
      <Col k="a" lab="Today" c="#9A5B13" bg="#FFFFFF" fg="#4A5568"
        rows={['Every health cost comes out of the same money as rent and food.', 'So each one is a new decision, and it has to win.']}
        end="It loses. The appointment waits." />
      <Col k="b" lab="With a wellbeing allowance" c="#8FC3F2" bg="#003087" fg="#D6E4F7"
        rows={['$300 a year is already set aside, and it can only be spent on wellbeing.', 'There is nothing to weigh it against.']}
        end="The decision is already made." />
    </div>
    <p style={{ fontSize: 17, lineHeight: 1.4, color: '#7A8291', margin: 0 }}>
      <T p="c.foot">It does not make care cheap. It takes the monthly argument away. That is the idea we set out to test.</T>
    </p>
  </div>
)

/* ---- 5 · What we built: the prototype, playing itself. Innovation. ---- */
const Point = ({ k, h, p }) => (
  <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
    <span style={{ fontFamily: SERIF, fontSize: 34, fontWeight: 600, color: '#0A6BB0', width: 28, flex: 'none', lineHeight: 1.1 }}>{k}</span>
    <div>
      <h3 style={{ fontSize: 22, fontWeight: 700, color: '#16233E', margin: 0 }}><T p={`b.h${k}`}>{h}</T></h3>
      <p style={{ fontSize: 17.5, color: '#5B6678', margin: '3px 0 0', lineHeight: 1.4 }}><T p={`b.p${k}`}>{p}</T></p>
    </div>
  </div>
)
const S5 = (
  <div style={{ ...base('#F5F4F0', '#4A5568'), flexDirection: 'row', gap: 44, alignItems: 'center' }}>
    {BAR}
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Head eyp="b.ey" ey="What we built" hp="b.h2" h="$300 a year, set aside for wellbeing. Spend it your way." />
      <Point k="1" h="One tap at enrollment" p="Offered at the moment someone is choosing a plan, with no second form." />
      <Point k="2" h="Three benefits to start, up to five" p="Everyday health, mental wellbeing and physical wellbeing. Our survey decides what else earns a place." />
      <Point k="3" h="Nothing out of pocket" p="A class, a pharmacy run, an app. The balance moves; the bank account does not." />
      <p style={{ fontSize: 15.5, color: '#8A909C', margin: 0 }}>
        <T p="b.foot">A student concept. No plan’s name is on it, and no price has been set.</T>
      </p>
    </div>
    <div style={{ flex: 'none', transform: 'scale(.9)', transformOrigin: 'center' }}>
      <Prototype embed name="Jordan" />
    </div>
  </div>
)

/* ---- 6 · Proof, part one: three bets, including the one we missed. ---- */
function useProof() {
  const [rows, setRows] = useState([])
  const [done, setDone] = useState(null)
  useEffect(() => {
    if (!isConfigured) return
    let alive = true
    supabase.from('bet2_responses').select('age, choices').then(({ data, error }) => { if (alive && !error) setRows(data || []) })
    // Finished runs that arrived through a link we handed to a stranger:
    // not an interview session, not a bare visit with no tag.
    supabase.from('landing_events').select('source').eq('event', 'done').then(({ data, error }) => {
      if (!alive || error) return
      setDone((data || []).filter((e) => e.source && e.source !== 'direct' && !/^interview|^supervised/.test(e.source)).length)
    })
    return () => { alive = false }
  }, [])
  const r1 = useMemo(() => analyzeResponses(rows, { round: 1 }), [rows])
  const r2 = useMemo(() => analyzeResponses(rows, { round: 2 }), [rows])
  return { r1, r2, done }
}
const Bet = ({ k, lab, n, t, c }) => (
  <div style={{ ...card, flex: 1, borderTop: `6px solid ${c}`, gap: 10 }}>
    <span style={tag('#7A8291')}><T p={`p.l${k}`}>{lab}</T></span>
    <span style={{ fontFamily: SERIF, fontSize: 60, fontWeight: 600, lineHeight: 1, color: c }}>{n}</span>
    <p style={{ fontSize: 18.5, lineHeight: 1.42, color: '#16233E', margin: 0 }}><T p={`p.t${k}`} b="#003087">{t}</T></p>
  </div>
)
function ProofSlide() {
  const { r1, r2 } = useProof()
  const people = r1.n + r2.n
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 18 }}>
      {BAR}
      <Head eyp="p.ey" ey="Proof" hp="p.h2" h="Three bets. We set the bar before each one." />
      <div style={{ display: 'flex', gap: 16, flex: 1 }}>
        <Bet k="1" lab="Bet 1 · Do they want the choice?" c="#15803D" n={<T p="p.n1">5 of 5</T>}
          t="chose **money they control** over a bundle someone picked for them. Bar met." />
        <Bet k="2" lab="Bet 2 · What goes in it?" c="#003087" n={people || '–'}
          t="young adults each made **ten trade-offs** between two packages of equal value. That ranked the benefits without asking anyone what they would pay." />
        <Bet k="3" lab="Bet 3 · Will they act on it?" c="#B45309" n={<T p="p.n3">0 of 5</T>}
          t="clicked our first flyer. **We missed our own bar.** It read like a poster and hid its button, so we rebuilt it within the week." />
      </div>
      <div style={{ background: '#003087', borderRadius: 12, padding: '14px 24px' }}>
        <p style={{ fontSize: 19, lineHeight: 1.4, color: '#FFFFFF', margin: 0 }}>
          <T p="p.bar" b="#FFFFFF">**Why we show the miss:** it is the reason the next slide can be trusted. We did not move the bar. We fixed what failed and tested again.</T>
        </p>
      </div>
    </div>
  )
}
const S6 = <ProofSlide />

/* ---- 7 · Proof, part two: live results, and strangers. Technical use. ---- */
function LiveSlide() {
  const { r1, r2: a, done } = useProof()
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 14 }}>
      {BAR}
      <Head eyp="l.ey" ey="Proof · live from our site" hp="l.h2" h="What people chose, and what strangers did" />
      <div style={{ display: 'flex', gap: 22, flex: 1, minHeight: 0 }}>
        <div style={{ ...card, flex: 1.5, justifyContent: 'center', gap: 9 }}>
          <span style={tag('#7A8291')}>How often each benefit was in the package people picked · round 2 · {a.n} aged 18 to 30</span>
          {a.n === 0 ? <p style={{ fontSize: 20, margin: 0 }}>Round 2 is collecting. Round 1 closed with {r1.n}.</p> : a.benefits.map((b, i) => (
            <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ width: 222, flex: 'none', fontSize: 17.5, fontWeight: i < 3 ? 700 : 600, color: i < 3 ? '#003087' : '#4A5568' }}>{R2_BY_ID[b.id].name}</span>
              <span style={{ flex: 1, height: 22, background: '#E7E5DE', borderRadius: 999, position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 999, width: `${b.mean * 100}%`, background: i < 3 ? '#003087' : '#8FA6C6' }} />
                <span style={{ position: 'absolute', left: '50%', top: -4, bottom: -4, borderLeft: '2px dashed #A9A79F' }} />
              </span>
              <span style={{ width: 52, flex: 'none', textAlign: 'right', fontSize: 18, fontWeight: 700, color: i < 3 ? '#003087' : '#6A7383', fontVariantNumeric: 'tabular-nums' }}>{Math.round(b.mean * 100)}%</span>
            </div>
          ))}
          <span style={{ fontSize: 14, color: '#8A909C' }}>The dashed line is a coin flip. {a.n > 0 && a.n < 10 ? `With ${a.n} people this is a direction, not a ranking.` : ''}</span>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ flex: 1, background: NAVY, borderRadius: 16, padding: '20px 26px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
            <span style={tag('#6FB0EC')}><T p="l.sl">Strangers who finished it on their own</T></span>
            <span style={{ fontFamily: SERIF, fontSize: 96, fontWeight: 600, lineHeight: 1, color: '#FFFFFF' }}>{done == null ? '–' : done}</span>
            <p style={{ fontSize: 17, lineHeight: 1.4, color: '#AEC2DD', margin: 0 }}>
              <T p="l.st">People we found ourselves, handed a card and left alone. Nobody explained anything.</T>
            </p>
          </div>
          <div style={{ ...card, gap: 6 }}>
            <span style={tag('#0067A8')}><T p="l.vl">In their words</T></span>
            <p style={{ fontFamily: SERIF, fontSize: 22, fontWeight: 600, lineHeight: 1.3, color: '#16233E', margin: 0 }}>
              <T p="l.vq">“I would want it to be affordable. If money isn’t used here, it can roll over to the next.”</T>
            </p>
            <span style={{ fontSize: 14, color: '#7A8291' }}><T p="l2.vw">Jordan, on what a benefit like this should be</T></span>
          </div>
        </div>
      </div>
    </div>
  )
}
const S7 = <LiveSlide />

/* ---- 8 · Go to market, and what the partner receives. ---- */
const Go = ({ k, lab, h, p }) => (
  <div style={{ flex: 1, background: '#15264A', borderRadius: 14, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 8 }}>
    <span style={tag('#6FB0EC')}><T p={`g.l${k}`}>{lab}</T></span>
    <p style={{ fontFamily: SERIF, fontSize: 25, fontWeight: 600, lineHeight: 1.2, color: '#FFFFFF', margin: 0 }}><T p={`g.h${k}`}>{h}</T></p>
    <p style={{ fontSize: 16.5, lineHeight: 1.42, color: '#AEC2DD', margin: 0 }}><T p={`g.p${k}`}>{p}</T></p>
  </div>
)
const S8 = (
  <div style={{ ...base(NAVY, '#C9D6EA'), gap: 18 }}>
    <span style={{ ...tag('#6FB0EC'), fontSize: 15, letterSpacing: '2.5px' }}><T p="g.ey">How it reaches people</T></span>
    <h2 style={{ fontFamily: SERIF, fontSize: 44, fontWeight: 600, lineHeight: 1.06, color: '#FFFFFF', margin: 0 }}>
      <T p="g.h2">Meet them at the one moment they are already choosing</T>
    </h2>
    <div style={{ display: 'flex', gap: 14 }}>
      <Go k="1" lab="The trigger" h="The first plan of their own" p="Turning 26, graduating, a first job. A predictable date when a young adult has to decide, often for the first time." />
      <Go k="2" lab="The channel" h="Inside enrollment" p="One extra, offered where the plan is chosen. No new app, no separate sign-up to remember." />
      <Go k="3" lab="The opening" h="Nobody builds for this age" p="In our review of national and California plans, we found no supplemental package designed for 18 to 30 year olds." />
    </div>
    <div style={{ flex: 1, background: '#FFFFFF', borderRadius: 14, padding: '18px 26px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
      <span style={tag('#0067A8')}><T p="g.tl">What we hand over is working software, not only slides</T></span>
      <p style={{ fontSize: 19.5, lineHeight: 1.42, color: '#16233E', margin: 0 }}>
        <T p="g.tp" b="#003087">A live research site we built ourselves: **the choice survey** that ranks any set of benefits, **the flyer and page** that measure whether people act, **a dashboard** that updates as answers arrive, and **the clickable prototype**. Point it at another age group and it runs again.</T>
      </p>
    </div>
  </div>
)

/* ---- 9 · The call. ---- */
const S9 = (
  <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 18 }}>
    {BAR}
    <Head eyp="k.ey" ey="Our recommendation" hp="k.h2" h="Pilot a $300 wellbeing allowance, offered at enrollment, for members 18 to 30." />
    <div style={{ display: 'flex', gap: 16 }}>
      <div style={{ ...card, flex: 1 }}>
        <span style={tag('#15803D')}><T p="k.l1">What we would stand behind</T></span>
        <p style={{ fontSize: 18.5, lineHeight: 1.45, color: '#16233E', margin: 0 }}><T p="k.p1">Young adults want money they control, not a fixed bundle. Lead with everyday health. Keep it to five benefits or fewer, and let the data choose them.</T></p>
      </div>
      <div style={{ ...card, flex: 1 }}>
        <span style={tag('#B45309')}><T p="k.l2">What we do not know</T></span>
        <p style={{ fontSize: 18.5, lineHeight: 1.45, color: '#16233E', margin: 0 }}><T p="k.p2">What it should cost. We never asked, because asking leads people. And our numbers are small: they show a direction, and a pilot would show the truth.</T></p>
      </div>
    </div>
    <div style={{ flex: 1, background: '#003087', borderRadius: 16, padding: '26px 36px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12 }}>
      <p style={{ fontFamily: SERIF, fontSize: 42, fontWeight: 600, lineHeight: 1.16, color: '#FFFFFF', margin: 0 }}>
        <T p="k.close">We took this idea to real people. This is what they did. Now you decide.</T>
      </p>
      <p style={{ fontSize: 19, lineHeight: 1.4, color: '#D6E4F7', margin: 0 }}>
        <T p="k2.sub">So that the next Jordan does not have to ask whether they can afford to find out.</T>
      </p>
    </div>
  </div>
)

const final = {
  id: 'final',
  title: 'Final Showcase · Dec 8',
  slides: [
    /* Who speaks: Derek opens and covers go to market (about 2:05), Allie
       takes today, the comparison and what we built (about 2:15), Saba takes
       the proof and the call (about 3:10).

       No spoken introductions and no announced handoffs: the next person
       simply starts on their slide.

       SPOKEN SCRIPT. About 7:30 at a calm pace. The name in brackets is who
       speaks; everything after it is said out loud. Slides 6 and 7 read live
       numbers, so say what is on the screen. */

    { id: 'moment', node: S1, notes:
      "[DEREK, 0:00. No greeting. Wait two seconds, then start.]\n\nIn October I sat down with Jordan. Jordan is 21, works, goes to school, and has had health insurance their whole life.\n\nThis summer Jordan noticed something wrong with the skin around their eyes. It was worrying.\n\nJordan never got it checked." },

    { id: 'why', node: S2, notes:
      "[DEREK, 0:25]\n\nHere's why. Jordan's dad had hurt his shoulder earlier that month. Jordan believed the family's health money was used up, and was scared of a bill they couldn't pay. So Jordan decided it could wait, and told me it felt like neglecting their own health.\n\nAnd Jordan isn't unusual. Forty percent of adults under thirty skipped or put off care they needed last year because of cost. Two thirds of people our age say they feel consumed by worries about money.\n\nThis is someone with insurance. That is the problem we spent this semester on." },

    { id: 'today', node: S3, notes:
      "[ALLIE, 1:10]\n\nSo what do people our age actually do instead? We asked, in eleven interviews.\n\nThey ask an AI what it might be, which is what Jordan did. They look for the free version. They call a parent. Or they wait and hope it goes away.\n\nOne person, on his first plan from his job, told us this: most of it kind of includes families, or some pre-notion of an already established life. We already grew up being pretty much very independent.\n\nSo our competitor isn't another health plan. It's going without." },

    { id: 'compare', node: S4, notes:
      "[ALLIE, 1:50]\n\nPicture the same day twice. It's the 24th. Rent went out last week.\n\nToday, every health cost comes out of the same money as rent and food. So each one is a brand new decision, and it has to win. It loses. The appointment waits.\n\nNow imagine three hundred dollars a year that's already set aside, and can only be spent on your wellbeing. There's nothing to weigh it against. The decision is already made.\n\nIt doesn't make care cheap. It takes away the monthly argument. That's the idea we set out to test." },

    { id: 'built', node: S5, notes:
      "[ALLIE, 2:35. Let the phone play and point at it.]\n\nSo this is what we built, and it's running live on the right.\n\nWhen someone enrolls in their plan, they see one extra, and they add it with one tap. Three hundred dollars a year, set aside for wellbeing.\n\nIt starts with three things: everyday health, mental wellbeing and physical wellbeing. Up to two more can earn a place, and our survey decides which.\n\nWatch what happens when Jordan books the class. Twenty two dollars from the allowance. Zero from her pocket.\n\nThis is a student concept. There's no plan's name on it and no price, on purpose." },

    { id: 'proof', node: S6, notes:
      "[SABA, 3:25]\n\nNow, a nice idea is not evidence. So we ran three bets, and we set the bar before each one.\n\nBet one: do people even want the choice? Five out of five chose money they control over a bundle picked for them.\n\nBet two: what should go in it? Instead of asking people to rate benefits, we made them trade. Two packages, same value, pick one, ten times. That gave us a ranking without ever asking what they'd pay.\n\nBet three: will they act on it? We made a flyer and handed it to five people. Zero clicked. We missed our own bar.\n\nIt read like a poster, and the button was below the screen. So we rebuilt it that week. I'm showing you the miss because it's the reason you can trust what comes next. We didn't move the bar. We fixed what failed." },

    { id: 'live', node: S7, notes:
      "[SABA, 4:35. Read the numbers off the screen.]\n\nThis slide is live from our site right now.\n\nOn the left is what people chose in the second round, after our partners told us to drop dental and vision. The dashed line is a coin flip, and the darker bars are the three in front right now.\n\nOn the right is the number that matters most. These are strangers. People we found ourselves, handed a card, and walked away from. Nobody explained anything. That's how many finished it on their own.\n\nAnd this is Jordan, telling us what they'd want: I would want it to be affordable, and if money isn't used here, it can roll over to the next. That's money that's theirs, set aside. It's what we built." },

    { id: 'market', node: S8, notes:
      "[DEREK, 5:35]\n\nSo how does this reach people? There's one moment when a young adult is already making this decision: the first plan of their own. Turning twenty six, graduating, a first job.\n\nThat's where it goes. Inside enrollment, as one extra. No new app, nothing to remember.\n\nAnd in our review of national and California plans, we found no supplemental package designed for this age group. That's the opening.\n\nOne more thing. What we're handing over isn't only slides. We built a working research site: the survey, the flyer, a live dashboard and this prototype. Point it at a different age group and it runs again." },

    { id: 'call', node: S9, notes:
      "[SABA, 6:30]\n\nSo here's our call. Pilot a three hundred dollar wellbeing allowance, offered at enrollment, for members eighteen to thirty.\n\nHere's what we'd stand behind. Young adults want money they control. Lead with everyday health. Keep it to five benefits or fewer, and let the data pick them.\n\nAnd here's what we don't know. We don't know what it should cost, because we never asked. Asking leads people. And our numbers are small. They show a direction. A pilot would show the truth.\n\n[Slow down.]\n\nWe took this idea to real people. This is what they did. Now you decide.\n\nSo that the next Jordan doesn't have to ask whether they can afford to find out.\n\nThank you." },
  ],
}

export default final
