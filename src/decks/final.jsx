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

/* ---- Drawings. Every picture in this deck is drawn here, in the deck's own
   blue, so nothing is borrowed and nothing can fail to load. ---- */
const Ico = ({ d, size = 30, stroke = '#003087', sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
const ICONS = {
  chat: <><path d="M4 5h16v11H9l-5 4z" /><path d="M9 10h.01M12 10h.01M15 10h.01" /></>,
  tag: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.2" /></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></>,
  wait: <><path d="M7 3h10M7 21h10M8 3c0 5 8 4 8 9s-8 4-8 9M16 3c0 5-8 4-8 9s8 4 8 9" /></>,
  check: <path d="M4 12.5l5 5L20 6.5" />,
  bars: <path d="M5 20V10M12 20V4M19 20v-7" />,
  fix: <><path d="M14.5 6.5a4 4 0 0 0 5 5L11 20l-3.5.5.5-3.5z" /></>,
  cap: <><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11.5V16c2 2 10 2 12 0v-4.5" /></>,
  form: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
  gap: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5h.01" /></>,
}

/* The stranger clip. Put a short, silent recording at public/final/stranger.mp4
   and the live slide plays it first, then shows the counts when it ends. Until
   the file exists the slide simply shows, so the deck never has a hole in it. */
function Film({ children }) {
  const [ok, setOk] = useState(false)
  const [over, setOver] = useState(false)
  const show = ok && !over
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {!show && children}
      {!over && <video src="/final/stranger.mp4" muted autoPlay playsInline onCanPlay={() => setOk(true)} onError={() => setOver(true)} onEnded={() => setOver(true)} onClick={() => setOver(true)}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', background: '#0E1E3A', display: show ? 'block' : 'none' }} />}
    </div>
  )
}

/* ---- The two flyer slides. Both pictures are the real pages, captured at the
   same laptop size: the first from the version five people were shown, the
   second from the page as it is now. ---- */
const Shot = ({ src, alt, w }) => (
  <div style={{ width: w, borderRadius: 12, overflow: 'hidden', background: '#FFFFFF', boxShadow: '0 16px 44px rgba(0,0,0,.35)', flex: 'none' }}>
    <div style={{ display: 'flex', gap: 6, padding: '8px 12px', background: '#E7EAF0' }}>
      {[0, 1, 2].map((i) => <span key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: '#C9CED8' }} />)}
    </div>
    <img src={src} alt={alt} style={{ display: 'block', width: '100%' }} />
  </div>
)
const SF1 = (
  <div style={{ ...base(NAVY, '#C9D6EA'), padding: '30px 60px', gap: 14, alignItems: 'center' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: '100%' }}>
      <span style={{ ...tag('#6FB0EC'), fontSize: 15, letterSpacing: '2.5px' }}><T p="f1.ey">Our first flyer, as it opened on a laptop</T></span>
      <span style={{ fontFamily: SERIF, fontSize: 34, fontWeight: 600, color: '#FFFFFF' }}><T p="f1.h">What would you press?</T></span>
    </div>
    <Shot src="/final/flyer-v1.png" alt="The first version of the flyer" w={1010} />
  </div>
)
const SF2 = (
  <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 14 }}>
    {BAR}
    <Head eyp="f2.ey" ey="What we changed" hp="f2.h2" h="The button was below the screen. We rebuilt it that week." />
    <div style={{ display: 'flex', gap: 26, justifyContent: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        <Shot src="/final/flyer-v1.png" alt="The first version of the flyer" w={560} />
        <div style={{ borderTop: '3px dashed #B45309', paddingTop: 7, fontSize: 17, fontWeight: 700, color: '#9A5B13' }}><T p="f2.a">First version. The only button is down here, out of sight.</T></div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        <Shot src="/final/flyer-v2.png" alt="The rebuilt flyer" w={560} />
        <div style={{ borderTop: '3px solid #15803D', paddingTop: 7, fontSize: 17, fontWeight: 700, color: '#166534' }}><T p="f2.b">Rebuilt. One clear button, and it fits any screen.</T></div>
      </div>
    </div>
    <p style={{ fontSize: 17.5, lineHeight: 1.4, color: '#5B6678', margin: 0 }}>
      <T p="f2.foot" b="#003087">Same offer, same bar. **We fixed the page, not the target**, and took it to people who have never met us.</T>
    </p>
  </div>
)

/* ---- 1 · The moment. No title, no names: the room meets a person first.
   The picture is the appointment that never happened. ---- */
const Missed = (
  <svg width="330" height="350" viewBox="0 0 330 350" aria-hidden="true">
    <rect x="20" y="40" width="290" height="290" rx="26" fill="#15264A" stroke="#2B4A73" strokeWidth="3" />
    <rect x="20" y="40" width="290" height="74" rx="26" fill="#1D3A6E" />
    <rect x="20" y="88" width="290" height="26" fill="#1D3A6E" />
    <rect x="86" y="18" width="16" height="48" rx="8" fill="#8FC3F2" />
    <rect x="228" y="18" width="16" height="48" rx="8" fill="#8FC3F2" />
    <text x="165" y="92" textAnchor="middle" fill="#8FC3F2" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="24" letterSpacing="5">SUMMER</text>
    {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => (
      <rect key={`${r}${c}`} x={46 + c * 50} y={136 + r * 46} width="38" height="34" rx="8"
        fill={r === 2 && c === 3 ? 'none' : '#22355C'} stroke={r === 2 && c === 3 ? '#8FC3F2' : 'none'} strokeWidth="3" strokeDasharray="7 6" />
    )))}
    <path d="M203 235l24 20M227 235l-24 20" stroke="#8FC3F2" strokeWidth="4" strokeLinecap="round" />
  </svg>
)
const S1 = (
  <div style={{ ...base(NAVY, '#EEF3FA'), flexDirection: 'row', alignItems: 'center', gap: 50, padding: '70px 84px' }}>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 28 }}>
      <p style={{ fontFamily: SERIF, fontSize: 54, fontWeight: 600, lineHeight: 1.14, color: '#FFFFFF', margin: 0 }}>
        <T p="m2.l1">This summer, Jordan, who is 21, noticed something wrong with the skin around their eyes.</T>
      </p>
      <p style={{ fontFamily: SERIF, fontSize: 54, fontWeight: 600, lineHeight: 1.14, color: '#8FC3F2', margin: 0 }}>
        <T p="m2.l2">Jordan never got it checked.</T>
      </p>
      <p style={{ fontSize: 19, color: '#8FA6C6', margin: '8px 0 0' }}>
        <T p="m.src">From one of our interviews, October 2026. A working student, insured since childhood.</T>
      </p>
    </div>
    <div style={{ flex: 'none' }}>{Missed}</div>
  </div>
)

/* ---- 2 · Why: insured, and still going without. Health impact.
   Ten people with four filled in is the statistic; the ring is the other. ---- */
const Person = ({ on }) => (
  <svg width="50" height="92" viewBox="0 0 50 92" aria-hidden="true">
    <circle cx="25" cy="16" r="13" fill={on ? '#8FC3F2' : '#2B4A73'} />
    <path d="M4 88V56a21 21 0 0 1 42 0v32z" fill={on ? '#8FC3F2' : '#2B4A73'} />
  </svg>
)
const RingStat = ({ pct }) => {
  const r = 62, c = 2 * Math.PI * r
  return (
    <svg width="160" height="160" viewBox="0 0 160 160" aria-hidden="true">
      <circle cx="80" cy="80" r={r} fill="none" stroke="#2B4A73" strokeWidth="18" />
      <circle cx="80" cy="80" r={r} fill="none" stroke="#8FC3F2" strokeWidth="18" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 80 80)" />
    </svg>
  )
}
const S2 = (
  <div style={{ ...base(NAVY, '#C9D6EA'), gap: 22 }}>
    <span style={{ ...tag('#6FB0EC'), fontSize: 15, letterSpacing: '2.5px' }}><T p="w.ey">Insured, and still going without</T></span>
    <h2 style={{ fontFamily: SERIF, fontSize: 42, fontWeight: 600, lineHeight: 1.12, color: '#FFFFFF', margin: 0, maxWidth: 1080 }}>
      <T p="w2.h2">Jordan’s dad had hurt his shoulder that month. The family’s health money seemed used up, so Jordan decided to wait.</T>
    </h2>
    <div style={{ display: 'flex', gap: 30, flex: 1, alignItems: 'stretch' }}>
      <div style={{ flex: 1.25, background: '#15264A', borderRadius: 18, padding: '22px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
        <div style={{ display: 'flex', gap: 7 }}>{[...Array(10)].map((_, i) => <Person key={i} on={i < 4} />)}</div>
        <p style={{ fontSize: 22, lineHeight: 1.38, color: '#D6E4F7', margin: 0 }}>
          <T p="w3.t1" b="#FFFFFF">**4 in 10 adults under 30** skipped or put off care they needed last year because of cost.</T>
        </p>
        <span style={{ fontSize: 13.5, color: '#8FA6C6' }}><T p="w.s1">KFF, 2026. All adults: 28%.</T></span>
      </div>
      <div style={{ flex: 1, background: '#003087', borderRadius: 18, padding: '26px 30px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12 }}>
        <span style={tag('#8FC3F2')}><T p="w4.ql">The question we spent the semester on</T></span>
        <p style={{ fontFamily: SERIF, fontSize: 38, fontWeight: 600, lineHeight: 1.16, color: '#FFFFFF', margin: 0 }}>
          <T p="w4.q">What if the money for wellbeing were already set aside?</T>
        </p>
      </div>
    </div>
  </div>
)

/* ---- 3 · What they do today. The real competitor. ---- */
const Way = ({ k, ico, h, p }) => (
  <div style={{ ...card, flex: 1, gap: 8, padding: '18px 20px' }}>
    <span style={{ width: 58, height: 58, borderRadius: 16, background: '#E7EEF9', display: 'grid', placeItems: 'center' }}><Ico d={ICONS[ico]} /></span>
    <h3 style={{ fontFamily: SERIF, fontSize: 25, fontWeight: 600, lineHeight: 1.15, color: '#16233E', margin: 0 }}><T p={`t.h${k}`}>{h}</T></h3>
    <p style={{ fontSize: 16.5, lineHeight: 1.42, color: '#5B6678', margin: 0 }}><T p={`t.p${k}`}>{p}</T></p>
  </div>
)
const S3 = (
  <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 18 }}>
    {BAR}
    <Head eyp="t.ey" ey="What they do today" hp="t.h2" h="Our competitor is not another plan. It is going without." />
    <div style={{ display: 'flex', gap: 14 }}>
      <Way k="1b" ico="chat" h="Ask an AI what it might be" p="Jordan did exactly this, meaning to see a doctor later." />
      <Way k="2" ico="tag" h="Find the free version" p="One person backed out of a calorie tracking app the moment it asked for a subscription." />
      <Way k="3" ico="phone" h="Call a parent" p="A new teacher in her first apartment still lets her parents handle all of it." />
      <Way k="4" ico="wait" h="Wait and hope" p="“It kind of feels like something I’ll deal with when the time comes.”" />
    </div>
    <div style={{ flex: 1, background: '#003087', borderRadius: 16, padding: '22px 34px', display: 'flex', alignItems: 'center', gap: 26 }}>
      <span style={{ fontFamily: SERIF, fontSize: 150, lineHeight: 0.7, color: '#8FC3F2', flex: 'none', alignSelf: 'flex-start', marginTop: 34 }} aria-hidden="true">“</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <p style={{ fontFamily: SERIF, fontSize: 30, fontWeight: 600, lineHeight: 1.28, color: '#FFFFFF', margin: 0 }}>
          <T p="t2.quote">Most of it kind of includes families, or some pre-notion of an already established life. We already grew up being pretty much very independent.</T>
        </p>
        <span style={{ fontSize: 16, color: '#AEC2DD' }}><T p="t.who">A young adult on his first employer plan, in one of our 11 interviews</T></span>
      </div>
    </div>
  </div>
)

/* ---- 4 · The comparison: the same day of the month, twice.
   One pot of money where health has to fight for room, against the same pot
   with a second one beside it that nothing else can touch. The widths are a
   picture of the idea, not anyone's budget, and the slide says so. ---- */
const Pot = ({ parts }) => (
  <div style={{ display: 'flex', height: 130, borderRadius: 16, overflow: 'hidden', width: '100%' }}>
    {parts.map(([label, w, bg, fg]) => (
      <span key={label} style={{ width: `${w}%`, background: bg, color: fg, display: 'grid', placeItems: 'center', fontSize: 21, fontWeight: 700, borderRight: '2px solid rgba(255,255,255,.55)' }}>{label}</span>
    ))}
  </div>
)
const S4 = (
  <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 16 }}>
    {BAR}
    <Head eyp="c.ey" ey="The same day, twice" hp="c.h2" h="The 24th of the month. Rent went out last week." />
    <div style={{ display: 'flex', gap: 18, flex: 1 }}>
      <div style={{ ...card, flex: 1, padding: '24px 28px', gap: 20 }}>
        <span style={tag('#9A5B13')}><T p="c.la">Today</T></span>
        <Pot parts={[['Rent', 52, '#C9CED8', '#3B4558'], ['Food', 24, '#DADEE6', '#3B4558'], ['The rest', 24, '#E9ECF1', '#3B4558']]} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ border: '3px dashed #B45309', color: '#9A5B13', borderRadius: 12, padding: '16px 22px', fontSize: 22, fontWeight: 700, flex: 'none' }}><T p="c.q">The appointment?</T></span>
          <span style={{ fontSize: 20, color: '#7A8291' }}><T p="c.qn">has to fit in somewhere, and win.</T></span>
        </div>
        <p style={{ fontFamily: SERIF, fontSize: 31, fontWeight: 600, lineHeight: 1.2, color: '#16233E', margin: 'auto 0 0' }}><T p="c.ea">It loses. The appointment waits.</T></p>
      </div>
      <div style={{ flex: 1, background: '#003087', borderRadius: 16, padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <span style={tag('#8FC3F2')}><T p="c.lb">With a wellbeing allowance</T></span>
        <Pot parts={[['Rent', 52, '#3D5FA8', '#FFFFFF'], ['Food', 24, '#5676B8', '#FFFFFF'], ['The rest', 24, '#7590C7', '#FFFFFF']]} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ background: '#FFFFFF', color: '#003087', borderRadius: 12, padding: '18px 24px', fontSize: 24, fontWeight: 700, flex: 'none' }}><T p="c.a">$300 for wellbeing</T></span>
          <span style={{ fontSize: 20, color: '#D6E4F7' }}><T p="c.an">already set aside. Nothing competes with it.</T></span>
        </div>
        <p style={{ fontFamily: SERIF, fontSize: 31, fontWeight: 600, lineHeight: 1.2, color: '#FFFFFF', margin: 'auto 0 0' }}><T p="c.eb">The decision is already made.</T></p>
      </div>
    </div>
    <p style={{ fontSize: 16.5, lineHeight: 1.4, color: '#7A8291', margin: 0 }}>
      <T p="c2.foot">The bars are a picture of the idea, not real budgets. It does not make care cheap. It takes the monthly argument away, and that is what we set out to test.</T>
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
/* The code for /try, drawn once so the slide needs no network. Regenerate it
   if the site's address ever changes. */
const TRY_QR = (
  <svg width="112" height="112" viewBox="-2 -2 37 37" shapeRendering="crispEdges" role="img" aria-label="QR code to try the prototype">
    <rect x="-2" y="-2" width="37" height="37" fill="#FFFFFF" />
    <path d="M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM8 0h1v1h-1zM13 0h1v1h-1zM14 0h1v1h-1zM16 0h1v1h-1zM18 0h1v1h-1zM22 0h1v1h-1zM26 0h1v1h-1zM27 0h1v1h-1zM28 0h1v1h-1zM29 0h1v1h-1zM30 0h1v1h-1zM31 0h1v1h-1zM32 0h1v1h-1zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM9 1h1v1h-1zM12 1h1v1h-1zM13 1h1v1h-1zM14 1h1v1h-1zM16 1h1v1h-1zM18 1h1v1h-1zM19 1h1v1h-1zM22 1h1v1h-1zM24 1h1v1h-1zM26 1h1v1h-1zM32 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM9 2h1v1h-1zM11 2h1v1h-1zM12 2h1v1h-1zM13 2h1v1h-1zM14 2h1v1h-1zM16 2h1v1h-1zM19 2h1v1h-1zM20 2h1v1h-1zM21 2h1v1h-1zM22 2h1v1h-1zM26 2h1v1h-1zM28 2h1v1h-1zM29 2h1v1h-1zM30 2h1v1h-1zM32 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM10 3h1v1h-1zM12 3h1v1h-1zM14 3h1v1h-1zM16 3h1v1h-1zM18 3h1v1h-1zM19 3h1v1h-1zM21 3h1v1h-1zM22 3h1v1h-1zM23 3h1v1h-1zM24 3h1v1h-1zM26 3h1v1h-1zM28 3h1v1h-1zM29 3h1v1h-1zM30 3h1v1h-1zM32 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM6 4h1v1h-1zM8 4h1v1h-1zM9 4h1v1h-1zM10 4h1v1h-1zM11 4h1v1h-1zM13 4h1v1h-1zM15 4h1v1h-1zM16 4h1v1h-1zM17 4h1v1h-1zM18 4h1v1h-1zM19 4h1v1h-1zM21 4h1v1h-1zM26 4h1v1h-1zM28 4h1v1h-1zM29 4h1v1h-1zM30 4h1v1h-1zM32 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM10 5h1v1h-1zM12 5h1v1h-1zM14 5h1v1h-1zM15 5h1v1h-1zM16 5h1v1h-1zM18 5h1v1h-1zM23 5h1v1h-1zM26 5h1v1h-1zM32 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM27 6h1v1h-1zM28 6h1v1h-1zM29 6h1v1h-1zM30 6h1v1h-1zM31 6h1v1h-1zM32 6h1v1h-1zM10 7h1v1h-1zM11 7h1v1h-1zM13 7h1v1h-1zM15 7h1v1h-1zM16 7h1v1h-1zM18 7h1v1h-1zM20 7h1v1h-1zM22 7h1v1h-1zM0 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM5 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM9 8h1v1h-1zM11 8h1v1h-1zM12 8h1v1h-1zM14 8h1v1h-1zM17 8h1v1h-1zM19 8h1v1h-1zM24 8h1v1h-1zM25 8h1v1h-1zM28 8h1v1h-1zM30 8h1v1h-1zM31 8h1v1h-1zM32 8h1v1h-1zM0 9h1v1h-1zM3 9h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM11 9h1v1h-1zM12 9h1v1h-1zM13 9h1v1h-1zM15 9h1v1h-1zM17 9h1v1h-1zM18 9h1v1h-1zM19 9h1v1h-1zM20 9h1v1h-1zM21 9h1v1h-1zM22 9h1v1h-1zM23 9h1v1h-1zM28 9h1v1h-1zM29 9h1v1h-1zM30 9h1v1h-1zM1 10h1v1h-1zM2 10h1v1h-1zM6 10h1v1h-1zM8 10h1v1h-1zM10 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM15 10h1v1h-1zM20 10h1v1h-1zM22 10h1v1h-1zM23 10h1v1h-1zM24 10h1v1h-1zM25 10h1v1h-1zM28 10h1v1h-1zM29 10h1v1h-1zM30 10h1v1h-1zM31 10h1v1h-1zM32 10h1v1h-1zM0 11h1v1h-1zM1 11h1v1h-1zM2 11h1v1h-1zM3 11h1v1h-1zM8 11h1v1h-1zM9 11h1v1h-1zM13 11h1v1h-1zM18 11h1v1h-1zM20 11h1v1h-1zM22 11h1v1h-1zM23 11h1v1h-1zM24 11h1v1h-1zM26 11h1v1h-1zM27 11h1v1h-1zM30 11h1v1h-1zM31 11h1v1h-1zM32 11h1v1h-1zM1 12h1v1h-1zM2 12h1v1h-1zM4 12h1v1h-1zM6 12h1v1h-1zM8 12h1v1h-1zM9 12h1v1h-1zM11 12h1v1h-1zM12 12h1v1h-1zM13 12h1v1h-1zM15 12h1v1h-1zM17 12h1v1h-1zM23 12h1v1h-1zM24 12h1v1h-1zM26 12h1v1h-1zM27 12h1v1h-1zM31 12h1v1h-1zM32 12h1v1h-1zM0 13h1v1h-1zM2 13h1v1h-1zM4 13h1v1h-1zM5 13h1v1h-1zM7 13h1v1h-1zM14 13h1v1h-1zM18 13h1v1h-1zM21 13h1v1h-1zM23 13h1v1h-1zM29 13h1v1h-1zM30 13h1v1h-1zM0 14h1v1h-1zM2 14h1v1h-1zM3 14h1v1h-1zM5 14h1v1h-1zM6 14h1v1h-1zM9 14h1v1h-1zM14 14h1v1h-1zM15 14h1v1h-1zM19 14h1v1h-1zM21 14h1v1h-1zM26 14h1v1h-1zM27 14h1v1h-1zM28 14h1v1h-1zM29 14h1v1h-1zM30 14h1v1h-1zM0 15h1v1h-1zM2 15h1v1h-1zM5 15h1v1h-1zM8 15h1v1h-1zM10 15h1v1h-1zM11 15h1v1h-1zM13 15h1v1h-1zM16 15h1v1h-1zM23 15h1v1h-1zM24 15h1v1h-1zM25 15h1v1h-1zM29 15h1v1h-1zM30 15h1v1h-1zM32 15h1v1h-1zM6 16h1v1h-1zM7 16h1v1h-1zM8 16h1v1h-1zM9 16h1v1h-1zM14 16h1v1h-1zM15 16h1v1h-1zM16 16h1v1h-1zM20 16h1v1h-1zM22 16h1v1h-1zM23 16h1v1h-1zM25 16h1v1h-1zM26 16h1v1h-1zM27 16h1v1h-1zM28 16h1v1h-1zM29 16h1v1h-1zM0 17h1v1h-1zM1 17h1v1h-1zM2 17h1v1h-1zM8 17h1v1h-1zM9 17h1v1h-1zM10 17h1v1h-1zM12 17h1v1h-1zM13 17h1v1h-1zM14 17h1v1h-1zM15 17h1v1h-1zM17 17h1v1h-1zM18 17h1v1h-1zM19 17h1v1h-1zM20 17h1v1h-1zM22 17h1v1h-1zM25 17h1v1h-1zM26 17h1v1h-1zM28 17h1v1h-1zM30 17h1v1h-1zM31 17h1v1h-1zM32 17h1v1h-1zM0 18h1v1h-1zM1 18h1v1h-1zM2 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM8 18h1v1h-1zM13 18h1v1h-1zM15 18h1v1h-1zM17 18h1v1h-1zM18 18h1v1h-1zM19 18h1v1h-1zM21 18h1v1h-1zM22 18h1v1h-1zM23 18h1v1h-1zM24 18h1v1h-1zM26 18h1v1h-1zM27 18h1v1h-1zM29 18h1v1h-1zM30 18h1v1h-1zM32 18h1v1h-1zM0 19h1v1h-1zM1 19h1v1h-1zM3 19h1v1h-1zM4 19h1v1h-1zM5 19h1v1h-1zM7 19h1v1h-1zM11 19h1v1h-1zM12 19h1v1h-1zM19 19h1v1h-1zM20 19h1v1h-1zM22 19h1v1h-1zM24 19h1v1h-1zM25 19h1v1h-1zM28 19h1v1h-1zM29 19h1v1h-1zM30 19h1v1h-1zM32 19h1v1h-1zM2 20h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM8 20h1v1h-1zM10 20h1v1h-1zM11 20h1v1h-1zM12 20h1v1h-1zM14 20h1v1h-1zM16 20h1v1h-1zM18 20h1v1h-1zM19 20h1v1h-1zM20 20h1v1h-1zM24 20h1v1h-1zM27 20h1v1h-1zM29 20h1v1h-1zM0 21h1v1h-1zM1 21h1v1h-1zM3 21h1v1h-1zM5 21h1v1h-1zM8 21h1v1h-1zM17 21h1v1h-1zM19 21h1v1h-1zM23 21h1v1h-1zM27 21h1v1h-1zM28 21h1v1h-1zM30 21h1v1h-1zM0 22h1v1h-1zM3 22h1v1h-1zM4 22h1v1h-1zM6 22h1v1h-1zM8 22h1v1h-1zM9 22h1v1h-1zM12 22h1v1h-1zM14 22h1v1h-1zM21 22h1v1h-1zM22 22h1v1h-1zM23 22h1v1h-1zM24 22h1v1h-1zM26 22h1v1h-1zM28 22h1v1h-1zM30 22h1v1h-1zM31 22h1v1h-1zM32 22h1v1h-1zM0 23h1v1h-1zM2 23h1v1h-1zM4 23h1v1h-1zM5 23h1v1h-1zM7 23h1v1h-1zM8 23h1v1h-1zM9 23h1v1h-1zM10 23h1v1h-1zM15 23h1v1h-1zM17 23h1v1h-1zM18 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM24 23h1v1h-1zM25 23h1v1h-1zM26 23h1v1h-1zM28 23h1v1h-1zM30 23h1v1h-1zM31 23h1v1h-1zM0 24h1v1h-1zM1 24h1v1h-1zM2 24h1v1h-1zM3 24h1v1h-1zM5 24h1v1h-1zM6 24h1v1h-1zM7 24h1v1h-1zM8 24h1v1h-1zM10 24h1v1h-1zM12 24h1v1h-1zM16 24h1v1h-1zM20 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1zM25 24h1v1h-1zM26 24h1v1h-1zM27 24h1v1h-1zM28 24h1v1h-1zM32 24h1v1h-1zM8 25h1v1h-1zM9 25h1v1h-1zM11 25h1v1h-1zM12 25h1v1h-1zM15 25h1v1h-1zM16 25h1v1h-1zM17 25h1v1h-1zM18 25h1v1h-1zM23 25h1v1h-1zM24 25h1v1h-1zM28 25h1v1h-1zM30 25h1v1h-1zM31 25h1v1h-1zM0 26h1v1h-1zM1 26h1v1h-1zM2 26h1v1h-1zM3 26h1v1h-1zM4 26h1v1h-1zM5 26h1v1h-1zM6 26h1v1h-1zM8 26h1v1h-1zM12 26h1v1h-1zM14 26h1v1h-1zM15 26h1v1h-1zM16 26h1v1h-1zM17 26h1v1h-1zM19 26h1v1h-1zM21 26h1v1h-1zM22 26h1v1h-1zM23 26h1v1h-1zM24 26h1v1h-1zM26 26h1v1h-1zM28 26h1v1h-1zM30 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM8 27h1v1h-1zM11 27h1v1h-1zM13 27h1v1h-1zM14 27h1v1h-1zM15 27h1v1h-1zM17 27h1v1h-1zM18 27h1v1h-1zM22 27h1v1h-1zM23 27h1v1h-1zM24 27h1v1h-1zM28 27h1v1h-1zM29 27h1v1h-1zM30 27h1v1h-1zM0 28h1v1h-1zM2 28h1v1h-1zM3 28h1v1h-1zM4 28h1v1h-1zM6 28h1v1h-1zM8 28h1v1h-1zM9 28h1v1h-1zM10 28h1v1h-1zM11 28h1v1h-1zM14 28h1v1h-1zM15 28h1v1h-1zM16 28h1v1h-1zM17 28h1v1h-1zM20 28h1v1h-1zM22 28h1v1h-1zM23 28h1v1h-1zM24 28h1v1h-1zM25 28h1v1h-1zM26 28h1v1h-1zM27 28h1v1h-1zM28 28h1v1h-1zM32 28h1v1h-1zM0 29h1v1h-1zM2 29h1v1h-1zM3 29h1v1h-1zM4 29h1v1h-1zM6 29h1v1h-1zM8 29h1v1h-1zM10 29h1v1h-1zM12 29h1v1h-1zM13 29h1v1h-1zM16 29h1v1h-1zM17 29h1v1h-1zM18 29h1v1h-1zM19 29h1v1h-1zM21 29h1v1h-1zM24 29h1v1h-1zM25 29h1v1h-1zM27 29h1v1h-1zM29 29h1v1h-1zM30 29h1v1h-1zM31 29h1v1h-1zM32 29h1v1h-1zM0 30h1v1h-1zM2 30h1v1h-1zM3 30h1v1h-1zM4 30h1v1h-1zM6 30h1v1h-1zM9 30h1v1h-1zM15 30h1v1h-1zM17 30h1v1h-1zM19 30h1v1h-1zM20 30h1v1h-1zM24 30h1v1h-1zM27 30h1v1h-1zM28 30h1v1h-1zM29 30h1v1h-1zM31 30h1v1h-1zM32 30h1v1h-1zM0 31h1v1h-1zM6 31h1v1h-1zM10 31h1v1h-1zM12 31h1v1h-1zM14 31h1v1h-1zM19 31h1v1h-1zM20 31h1v1h-1zM23 31h1v1h-1zM26 31h1v1h-1zM27 31h1v1h-1zM28 31h1v1h-1zM29 31h1v1h-1zM30 31h1v1h-1zM31 31h1v1h-1zM32 31h1v1h-1zM0 32h1v1h-1zM1 32h1v1h-1zM2 32h1v1h-1zM3 32h1v1h-1zM4 32h1v1h-1zM5 32h1v1h-1zM6 32h1v1h-1zM8 32h1v1h-1zM9 32h1v1h-1zM10 32h1v1h-1zM13 32h1v1h-1zM14 32h1v1h-1zM15 32h1v1h-1zM16 32h1v1h-1zM17 32h1v1h-1zM19 32h1v1h-1zM20 32h1v1h-1zM23 32h1v1h-1zM24 32h1v1h-1zM27 32h1v1h-1zM28 32h1v1h-1z" fill="#0E1E3A" />
  </svg>
)
const S5 = (
  <div style={{ ...base('#F5F4F0', '#4A5568'), flexDirection: 'row', gap: 44, alignItems: 'center' }}>
    {BAR}
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 15 }}>
      <Head eyp="b.ey" ey="What we built" hp="b.h2" h="$300 a year, set aside for wellbeing. Spend it your way." />
      <Point k="1" h="One tap at enrollment" p="Offered at the moment someone is choosing a plan, with no second form." />
      <Point k="2" h="Three benefits to start, up to five" p="Everyday health, mental wellbeing and physical wellbeing. Our survey decides what else earns a place." />
      <Point k="3" h="Nothing out of pocket" p="A class, a pharmacy run, an app. The balance moves; the bank account does not." />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: '#FFFFFF', border: '1px solid #E2E5EB', borderRadius: 16, padding: '12px 18px 12px 12px' }}>
        {TRY_QR}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontFamily: SERIF, fontSize: 25, fontWeight: 600, color: '#16233E' }}><T p="b2.qr">Scan and try it on your phone.</T></span>
          <span style={{ fontSize: 15, color: '#8A909C', lineHeight: 1.4 }}><T p="b.foot">A student concept. No plan’s name is on it, and no price has been set.</T></span>
        </div>
      </div>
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
      setDone((data || []).filter((e) => e.source && e.source !== 'direct' && e.source !== 'test' && !/^interview|^supervised/.test(e.source)).length)
    })
    return () => { alive = false }
  }, [])
  const r1 = useMemo(() => analyzeResponses(rows, { round: 1 }), [rows])
  const r2 = useMemo(() => analyzeResponses(rows, { round: 2 }), [rows])
  return { r1, r2, done }
}
const Bet = ({ k, ico, lab, n, t, c, t4 }) => (
  <div style={{ ...card, flex: 1, borderTop: `6px solid ${c}`, gap: 10 }}>
    <span style={{ width: 54, height: 54, borderRadius: 14, background: '#F1F3F7', display: 'grid', placeItems: 'center' }}><Ico d={ICONS[ico]} stroke={c} sw={2.4} /></span>
    <span style={tag('#7A8291')}><T p={`p.l${k}`}>{lab}</T></span>
    <span style={{ fontFamily: SERIF, fontSize: 60, fontWeight: 600, lineHeight: 1, color: c }}>{n}</span>
    <p style={{ fontSize: 18.5, lineHeight: 1.42, color: '#16233E', margin: 0 }}><T p={t4 ? `p4.t${k}` : `p.t${k}`} b="#003087">{t}</T></p>
  </div>
)
/* The third card's wording can be set per deck. The path stays p4.t3, so text
   saved on a deck still follows the card. */
const T3 = 'people were handed our first flyer and **none clicked**. The page was the problem, so we rebuilt it within the week. The next two slides show it.'
function ProofSlide({ t3 = T3 }) {
  const { r1, r2 } = useProof()
  const people = r1.n + r2.n
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 18 }}>
      {BAR}
      <Head eyp="p.ey" ey="Proof" hp="p.h2" h="Three bets. We set the bar before each one." />
      <div style={{ display: 'flex', gap: 16, flex: 1 }}>
        <Bet k="1" ico="check" lab="Bet 1 · Do they want the choice?" c="#15803D" n={<T p="p.n1">5 of 5</T>}
          t="chose **money they control** over a bundle someone picked for them. Bar met." />
        <Bet k="2" ico="bars" lab="Bet 2 · What goes in it?" c="#003087" n={people || '–'}
          t="young adults each made **ten trade-offs** between two packages of equal value. That ranked the benefits without asking anyone what they would pay." />
        <Bet k="3" ico="fix" lab="Bet 3 · Will they act on it?" c="#B45309" n={<T p="p4.n3">5 watched</T>}
          t4 t={t3} />
      </div>
      <div style={{ background: '#003087', borderRadius: 12, padding: '14px 24px' }}>
        <p style={{ fontSize: 19, lineHeight: 1.4, color: '#FFFFFF', margin: 0 }}>
          <T p="p4.bar" b="#FFFFFF">**Saying you want something is not the same as doing something.** That is why the third bet mattered most.</T>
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
      <Head eyp="l.ey" ey="Proof · live from our site" hp="l3.h2" h="What people chose, and what they did on their own" />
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
            <span style={tag('#6FB0EC')}><T p="l3.sl">Finished it on their own, from a link</T></span>
            <span style={{ fontFamily: SERIF, fontSize: 96, fontWeight: 600, lineHeight: 1, color: '#FFFFFF' }}>{done == null ? '–' : done}</span>
            <p style={{ fontSize: 17, lineHeight: 1.4, color: '#AEC2DD', margin: 0 }}>
              <T p="l3.st">People outside our team who opened a link and went all the way through. Nobody explained anything.</T>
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

/* ---- 8 · Go to market, and what the partner receives.
   Three stops on one line, so the route reads left to right. ---- */
const Go = ({ k, ico, lab, h, p }) => (
  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 9, position: 'relative' }}>
    <span style={{ width: 66, height: 66, borderRadius: '50%', background: '#FFFFFF', display: 'grid', placeItems: 'center', boxShadow: '0 0 0 6px #0E1E3A' }}><Ico d={ICONS[ico]} size={32} /></span>
    <span style={tag('#6FB0EC')}><T p={`g.l${k}`}>{lab}</T></span>
    <p style={{ fontFamily: SERIF, fontSize: 25, fontWeight: 600, lineHeight: 1.2, color: '#FFFFFF', margin: 0 }}><T p={`g.h${k}`}>{h}</T></p>
    <p style={{ fontSize: 16.5, lineHeight: 1.42, color: '#AEC2DD', margin: 0, paddingRight: 18 }}><T p={`g.p${k}`}>{p}</T></p>
  </div>
)
const S8 = (
  <div style={{ ...base(NAVY, '#C9D6EA'), gap: 18 }}>
    <span style={{ ...tag('#6FB0EC'), fontSize: 15, letterSpacing: '2.5px' }}><T p="g.ey">How it reaches people</T></span>
    <h2 style={{ fontFamily: SERIF, fontSize: 44, fontWeight: 600, lineHeight: 1.06, color: '#FFFFFF', margin: 0 }}>
      <T p="g.h2">Meet them at the one moment they are already choosing</T>
    </h2>
    <div style={{ display: 'flex', gap: 22, position: 'relative', marginTop: 4 }}>
      <span style={{ position: 'absolute', left: 33, right: '22%', top: 32, borderTop: '3px dashed #2B4A73' }} aria-hidden="true" />
      <Go k="1" ico="cap" lab="The trigger" h="The first plan of their own" p="Turning 26, graduating, a first job. A predictable date when a young adult has to decide, often for the first time." />
      <Go k="2" ico="form" lab="The channel" h="Inside enrollment" p="One extra, offered where the plan is chosen. No new app, no separate sign-up to remember." />
      <Go k="3" ico="gap" lab="The opening" h="Nobody builds for this age" p="In our review of national and California plans, we found no supplemental package designed for 18 to 30 year olds." />
    </div>
    <div style={{ flex: 1, background: '#FFFFFF', borderRadius: 14, padding: '18px 26px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
      <span style={tag('#0067A8')}><T p="g3.tl">A question to work on together</T></span>
      <p style={{ fontFamily: SERIF, fontSize: 27, fontWeight: 600, lineHeight: 1.25, color: '#16233E', margin: 0 }}>
        <T p="g3.tp">Jordan is on a parent’s plan. If someone else handles the family’s enrollment, would Jordan ever see this offer?</T>
      </p>
    </div>
  </div>
)

/* ---- 9 · The call. ---- */
const S9 = (
  <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 18 }}>
    {BAR}
    <Head eyp="k.ey" ey="Our recommendation" hp="k3.h2" h="Test a $300 wellbeing allowance at enrollment, with members 18 to 30." />
    <div style={{ display: 'flex', gap: 16 }}>
      <div style={{ ...card, flex: 1 }}>
        <span style={tag('#15803D')}><T p="k.l1">What we would stand behind</T></span>
        <p style={{ fontSize: 18.5, lineHeight: 1.45, color: '#16233E', margin: 0 }}><T p="k.p1">Young adults want money they control, not a fixed bundle. Lead with everyday health. Keep it to five benefits or fewer, and let the data choose them.</T></p>
      </div>
      <div style={{ ...card, flex: 1 }}>
        <span style={tag('#B45309')}><T p="k.l2">What we do not know</T></span>
        <p style={{ fontSize: 18.5, lineHeight: 1.45, color: '#16233E', margin: 0 }}><T p="k3.p2">What it should cost: we never asked, because asking leads people. What happens to money that is not used. And our numbers are small: they show a direction, and a real enrollment test would show the truth.</T></p>
      </div>
    </div>
    <div style={{ flex: 1, background: '#003087', borderRadius: 16, padding: '26px 36px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12 }}>
      <p style={{ fontFamily: SERIF, fontSize: 42, fontWeight: 600, lineHeight: 1.16, color: '#FFFFFF', margin: 0 }}>
        <T p="k3.close">Our ask: thirty minutes with one person who runs enrollment. We will bring the prototype.</T>
      </p>
      <p style={{ fontSize: 19, lineHeight: 1.4, color: '#D6E4F7', margin: 0 }}>
        <T p="k3.sub">Together we pick one group of members and decide what result would be worth a pilot. So the next Jordan has an answer already set aside.</T>
      </p>
    </div>
  </div>
)

/* How many people finished the ten picks on their own from a link we sent:
   read live, leaving out bare visits, test runs and our supervised sessions. */
function useFinished() {
  const [n, setN] = useState(null)
  useEffect(() => {
    if (!isConfigured) return
    let alive = true
    supabase.from('landing_events').select('source').eq('event', 'done').then(({ data, error }) => {
      if (!alive || error) return
      setN((data || []).filter((e) => e.source && e.source !== 'direct' && e.source !== 'test' && !/^interview|^supervised/.test(e.source)).length)
    })
    return () => { alive = false }
  }, [])
  return n
}

/* The third test, told forward: what the first flyer taught us, the rebuild,
   and what people have done with the new one since. */
function FlyerNow() {
  const n = useFinished()
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 14 }}>
      {BAR}
      <Head eyp="fr.ey" ey="Test 3 · Will people act on it?" hp="fr.h2" h="We rebuilt the flyer, and people now finish on their own." />
      <div style={{ display: 'flex', gap: 22, alignItems: 'center', flex: 1 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Shot src="/final/flyer-v1.png" alt="The first version of the flyer" w={440} />
          <span style={{ fontSize: 16, fontWeight: 700, color: '#9A5B13' }}><T p="fr.a">First version: the only button was below the screen.</T></span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Shot src="/final/flyer-v2.png" alt="The rebuilt flyer" w={440} />
          <span style={{ fontSize: 16, fontWeight: 700, color: '#166534' }}><T p="fr.b">Rebuilt: one clear button, and it fits any screen.</T></span>
        </div>
        <div style={{ flex: 1, background: '#15803D', borderRadius: 16, padding: '22px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8 }}>
          <span style={{ ...tag('#D7F5E0') }}><T p="fr.l">Since the rebuild</T></span>
          <span style={{ fontFamily: SERIF, fontSize: 92, fontWeight: 600, lineHeight: 1, color: '#FFFFFF' }}>{n == null ? '–' : n}</span>
          <p style={{ fontSize: 18.5, lineHeight: 1.4, color: '#FFFFFF', margin: 0 }}><T p="fr.t">people opened a link we sent and went all the way through, with nobody there to explain it.</T></p>
        </div>
      </div>
    </div>
  )
}

/* The recommendation, with the package spelled out and the story closed. */
function Rec() {
  const n = useFinished()
  const C = ({ k, lab, children }) => (
    <div style={{ ...card, flex: 1, gap: 10, padding: '20px 22px' }}>
      <span style={tag('#0067A8')}><T p={`rc.l${k}`}>{lab}</T></span>
      {children}
    </div>
  )
  const body = { fontSize: 18.5, lineHeight: 1.42, color: '#16233E', margin: 0 }
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 16 }}>
      {BAR}
      <Head eyp="rc.ey" ey="Our recommendation" hp="rc.h2" h="Pilot the wellbeing allowance with members 18 to 30." />
      <div style={{ display: 'flex', gap: 16, flex: 1 }}>
        <C k="1" lab="The package">
          <p style={body}><T p="rc.p1" b="#003087">**$300 a year**, added with one tap at enrollment. It starts with **everyday health, mental wellbeing and physical wellbeing**, with room for two more that members’ own choices decide.</T></p>
        </C>
        <C k="2" lab="Why we believe it">
          <p style={body}><T p="rc.p2a" b="#003087">**5 of 5** chose money they control over a fixed bundle.</T></p>
          <p style={body}><b style={{ color: '#003087' }}>{n == null ? '–' : n}</b> <T p="rc.p2b">people have finished it on their own from a link, with no one explaining.</T></p>
        </C>
        <C k="3" lab="What the pilot settles">
          <p style={body}><T p="rc.p3">The price and what happens to unused money. We never tested price, on purpose, so those are decided with our partner.</T></p>
        </C>
      </div>
      <div style={{ background: '#003087', borderRadius: 14, padding: '18px 26px' }}>
        <p style={{ fontFamily: SERIF, fontSize: 27, fontWeight: 600, lineHeight: 1.25, color: '#FFFFFF', margin: 0 }}>
          <T p="rc.close">Jordan waited because the family’s health money felt used up. This is money that would be Jordan’s own, already set aside.</T>
        </p>
      </div>
    </div>
  )
}

/* ---- Backup slides: the real site, live, inside a slide. They sit after the
   close so the talk's length does not change; they are there for questions.
   ?embed=1 gives the read-only page with no navigation or team tools. ---- */
const Site = ({ path, k, label }) => (
  <div style={{ ...base(NAVY, '#C9D6EA'), padding: '26px 40px 30px', gap: 14 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <span style={{ ...tag('#6FB0EC'), fontSize: 15, letterSpacing: '2.5px' }}><T p={`s.ey${k}`}>Live from our research site</T></span>
      <span style={{ fontFamily: SERIF, fontSize: 26, fontWeight: 600, color: '#FFFFFF' }}><T p={`s.h${k}`}>{label}</T></span>
    </div>
    <div style={{ flex: 1, borderRadius: 14, overflow: 'hidden', background: '#FFFFFF', display: 'flex', flexDirection: 'column', boxShadow: '0 18px 50px rgba(0,0,0,.35)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 14px', background: '#E7EAF0' }}>
        {['#D7DBE3', '#D7DBE3', '#D7DBE3'].map((c, i) => <span key={i} style={{ width: 11, height: 11, borderRadius: '50%', background: c }} />)}
        <span style={{ marginLeft: 10, fontSize: 13, color: '#5B6678' }}>Benefits Research · view only</span>
      </div>
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <iframe title={label} src={`${path}?embed=1`} style={{ position: 'absolute', left: 0, top: 0, width: '125%', height: '125%', border: 0, transform: 'scale(.8)', transformOrigin: '0 0' }} />
      </div>
    </div>
  </div>
)

const final = {
  id: 'final',
  title: 'Final Showcase · Dec 8',
  slides: [
    /* Notes are the spoken script, word for word, and nothing else. `who` is
       the speaker, shown as a label above the notes and never read out. `nk`
       is the saved-notes key: it changes when the script is rewritten, so an
       older saved version cannot come back over this one. No introductions
       and no announced handoffs: the next person simply starts. */
    { id: 'moment', nk: 'moment5', who: 'Derek', node: S1, notes:
      "I want to start with someone we interviewed. Jordan is 21, works, goes to school, and has had health insurance their whole life.\n\nThis summer, Jordan noticed something wrong with the skin around their eyes. But Jordan's dad had hurt his shoulder that same month, and Jordan felt like the family had already spent too much on health.\n\nSo instead of seeing a doctor, Jordan asked an AI what it might be. And never got it checked." },

    { id: 'why', nk: 'why5', who: 'Derek', node: S2, notes:
      "Jordan had insurance. What stopped Jordan was money.\n\nAnd that's really common. Four in ten adults under thirty put off care they needed last year because of the cost. For all adults, it's closer to three in ten.\n\nSo even with insurance, health has to compete with everything else they pay for.\n\nThat gave us the question for our whole project. What if some money was already set aside, just for their wellbeing?" },

    { id: 'today', nk: 'today5', who: 'Saba', node: S3, notes:
      "So what do people our age do instead? We asked, and across eleven interviews we kept hearing the same four things.\n\nThey ask an AI, like Jordan did. They look for a free version. They call a parent. Or they just wait, and hope it goes away.\n\nOne person, on his first health plan from a job, told us: most of it kind of includes families, or some pre-notion of an already established life. We already grew up being pretty much very independent.\n\nSo what we're up against isn't another health plan. It's people going without." },

    { id: 'compare', nk: 'compare5', who: 'Allie', node: S4, notes:
      "Think about the end of the month, right after rent is paid.\n\nRight now, a doctor's visit or a gym membership comes out of the same money as rent and food. So most of the time, health loses.\n\nOur idea is a wellbeing allowance. It's three hundred dollars a year, on top of your health plan, that you can only spend on your health and wellbeing. Things like cold medicine, a coaching session or a meditation app, a gym membership or a yoga class.\n\nThe money is already there, so you're not choosing between that and groceries." },

    { id: 'built', nk: 'built5', who: 'Saba', node: S5, notes:
      "So we built it. What's playing on the right is our prototype.\n\nThis is what Jordan would see when signing up for a health plan. There's one extra option, the wellbeing allowance, and it's added with one tap.\n\nThat's three hundred dollars for the year, and three ways to use it: everyday health, mental wellbeing and physical wellbeing.\n\nHere, Jordan picks a yoga class and pays with the allowance. Twenty two dollars comes out of the balance, and Jordan pays nothing.\n\nWould it have covered the skin appointment? That depends on what qualifies, and our survey is how we're working that out.\n\nAnd you can try it yourself. Scan the code and tap around on your phone." },

    { id: 'proof', nk: 'proof5', who: 'Derek', node: S6, notes:
      "But building it doesn't mean people want it. So we tested it three times, and each time we decided ahead of time what would count as success.\n\nFirst, we asked five people to choose between a fixed bundle of benefits and money they control. All five chose the money they control. That's why it's an allowance and not a bundle.\n\nSecond, we built a survey where people pick between two packages, ten times. That shows which benefits matter most. It's a small sample, so it's still running.\n\nAnd third, we tested whether people would actually do something with it." },

    { id: 'flyer', nk: 'flyer5', who: 'Allie', node: <FlyerNow />, notes:
      "For that third test, we made a flyer and showed it to five people.\n\nThe first version is on the left. Nobody clicked, and when we looked again we saw why. The only button was below the bottom of the screen.\n\nSo we rebuilt it. On the right, there's one clear button and everything fits.\n\nThen we sent the new one out, with nobody there to explain it. The number in green is how many people have gone all the way through on their own since then." },

    { id: 'live', nk: 'live5', who: 'Derek', node: <Film>{S7}</Film>, notes:
      "And this slide is live from our site right now.\n\nOn the left is what people are choosing in that survey. The dashed line is fifty fifty, and the darker bars are the three in front. It's a small sample, so we read it as a direction.\n\nOn the right is how many people outside our team finished the whole thing from a link, with nobody explaining it.\n\nAnd below that is what Jordan told us they'd want. I would want it to be affordable, and if money isn't used here, it can roll over to the next." },

    { id: 'market', nk: 'market5', who: 'Allie', node: S8, notes:
      "So how would this reach people? There's one moment when a young adult is already deciding about health coverage, and that's getting the first plan of their own. Turning twenty six, graduating, starting a first job.\n\nThat's where this goes. It's one extra option inside enrollment, so there's no new app and nothing to remember.\n\nAnd there's one question we'd like to work on with you. Jordan is on a parent's plan. If someone else handles the family's enrollment, would Jordan ever see this offer?" },

    { id: 'rec', nk: 'rec5', who: 'Saba', node: <Rec />, notes:
      "So here's our recommendation. Pilot the wellbeing allowance with members eighteen to thirty, offered right at enrollment.\n\nStart with the three categories you saw, and let members' own choices decide what gets added.\n\nWe want to be clear about what we don't know. We never tested price, on purpose, and our numbers are small. A pilot is how you'd find out for real.\n\nAnd think back to Jordan. Jordan waited because the family's health money felt used up. With this, there would be money that was Jordan's own, already set aside.\n\nThank you." },

    { id: 'site-choices', nk: 'site-choices1', who: 'Saba', node: <Site path="/bets/2" k="1" label="What people chose, as it comes in" />, notes:
      "This is the actual page on our site, not a screenshot. Every answer lands here as it comes in, and the two rounds are kept apart so they're never mixed. The sample is small, so we read it as a direction." },

    { id: 'site-flyer', nk: 'site-flyer1', who: 'Saba', node: <Site path="/bets/3" k="2" label="The flyer, and what people did with it" />, notes:
      "And this is the flyer test on the same site. It shows the flyer people saw, what we learned from the first version, what we changed, and every step people took after it, by where they came from." },
  ],
}

/* Pieces the shorter mock-pitch deck reuses, so the two cannot drift apart. */
export const PARTS = { S1, S2, S4, S6, ProofSlide, SF2, S9, Shot, Missed, useProof, Point, Head, TRY_QR, base, card, tag, NAVY, SERIF, BAR }

export default final
