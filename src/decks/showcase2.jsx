import { LINKEDIN_QR, PROTO_QR } from './linkedin-qr.js'
import { cloneElement, useEffect, useRef, useState } from 'react'
import { T, useDeckContent } from './content.jsx'
import { useFindings } from '../lib/findings.js'
import { BENEFIT_BY_ID, R2_BY_ID } from '../data/packages.js'
import Prototype from '../pages/Prototype.jsx'
import { PARTS as P } from './final.jsx'
import { MOCK_PARTS as M } from './mock.jsx'
import { Person, Face, Peep, Bust } from './cast.jsx'
import sabaPhoto from './team/saba.jpg'
import derekPhoto from './team/derek.jpg'
import alliePhoto from './team/allie.jpg'

/* Keeping Jordan well. The Dec 8 showcase, told as one person's story.

   How the talk is built:
   - It opens on a person, not a brief. Jordan walks on (a real interview from
     Oct 15, name changed, drawing made up), and then one night goes wrong:
     he is about to join a gym, his dad has an accident, he closes the tab.
     That night is a story we wrote, agreed with our partner, and the slide
     and the script both say "our story, not our data".
   - The room does two things: a show of hands, and the prototype on their own
     phones. Neither is reported as data.
   - The idea comes before the evidence: the night, frozen, with $300 set
     aside. Then the site we built to test it, the market, and the journey in
     four steps: what we tried, what happened, what we kept and what we
     changed. The first flyer is told as a step (the button was too hard to
     find, so we moved it), not as a score left on the screen.
   - Then back to the same person: how Jordan is doing a few weeks on, a
     friend showing him the switch in his plan, and the prototype paying for
     the gym he gave up. Who gets to turn it on is a question for a pilot; the
     three-moments slide carries what our partners told us about that.
   - Wherever a slide can show something, it shows it. Words on a slide are
     what the picture cannot say: a name, a number, a source, a limit.

   Rules this file keeps: every count that can be read live is read live;
   the two survey rounds are never added into one rate; the concept is marked
   as a student concept wherever it is shown; nothing here is a decision by
   our partner. It borrows only data hooks and the QR code from the earlier
   decks, so they are untouched. */

const SANS = "'Inter', system-ui, sans-serif"
const SERIF = "'Newsreader', Georgia, serif"
const MONO = "'IBM Plex Mono', ui-monospace, monospace"

// The look: Kaiser Permanente's own blues, read from the stylesheets of their
// public sites. Colour only: no logo and no wordmark, so every slide that
// shows the concept still says in words that it is a student concept. Orange
// marks what goes wrong: the night the gym goes, and the button nobody reached.
const NAVY = '#003B71'
const NAVY2 = '#0B4C8A'
const LINE = '#2C6CA6'
const FOG = '#B7D3E8'
const MIST = '#F0F7FA'
const TINT = '#E6F2F7'
const CARD = '#FFFFFF'
const RULE = '#D3D6DC'
const TEXT = '#0D1C3D'
const MUTE = '#5B6577'
const SKY = '#92CCF0'
const KPB = '#0078B3'
const BLUE = '#006BA6'
const FLAME = '#F36C0D'
const FLAME_D = '#D1480C'

const page = (bg, fg, extra) => ({
  width: '100%', height: '100%', boxSizing: 'border-box', position: 'relative', overflow: 'hidden',
  fontFamily: SANS, background: bg, color: fg, padding: '54px 72px', display: 'flex', flexDirection: 'column', ...extra,
})
const mono = (c, size = 14) => ({ fontFamily: MONO, fontSize: size, fontWeight: 500, letterSpacing: '1.8px', textTransform: 'uppercase', color: c })
const big = (size, c) => ({ fontFamily: SANS, fontSize: size, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.025em', color: c, margin: 0 })
const serif = (size, c) => ({ fontFamily: SERIF, fontSize: size, fontWeight: 600, lineHeight: 1.08, color: c, margin: 0 })
const num = (size, c) => ({ fontFamily: MONO, fontSize: size, fontWeight: 500, lineHeight: 1, letterSpacing: '-0.04em', color: c, fontVariantNumeric: 'tabular-nums' })
const count = (size, c) => ({ fontFamily: SANS, fontSize: size, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.03em', color: c, whiteSpace: 'nowrap' })
const paperCard = { background: CARD, border: `1px solid ${RULE}`, borderRadius: 18 }
const dash = (v) => (v || v === 0 ? v : '–')

/* A line that waits for its click. It keeps its space, so nothing jumps. */
const Rev = ({ on, children, style }) => (
  <div style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(14px)', transition: 'opacity .55s ease, transform .55s cubic-bezier(.2,.7,.2,1)', ...style }}>{children}</div>
)

/* The ring is the deck's one picture: money that is already set aside. It is
   empty where nothing is, full where the allowance is, and a clock once. */
function Ring({ size = 200, sw = 14, pct = 1, color = SKY, track = LINE, dashed = false, children }) {
  const r = (size - sw) / 2
  const c = 2 * Math.PI * r
  return (
    <div style={{ width: size, height: size, position: 'relative', flex: 'none' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" style={{ display: 'block' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={dashed ? sw * 0.5 : sw} strokeDasharray={dashed ? '2 11' : undefined} strokeLinecap="round" />
        <circle className="s2-ring-fg" cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" opacity={pct > 0 ? 1 : 0}
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(1, pct)))} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 4 }}>{children}</div>
    </div>
  )
}

const Top = ({ ey, eyp, h, hp, size = 42, c = TEXT, ec = BLUE }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    <span className="s2-rise" style={mono(ec)}><T p={eyp}>{ey}</T></span>
    <h2 className="s2-rise s2-d1" style={big(size, c)}><T p={hp}>{h}</T></h2>
  </div>
)

/* The three of us: names, fields and links, for the closing slide. A link
   shows once there is a real one. */
const LINK_TO_FILL = 'linkedin.com/in/…'
const PEOPLE = [
  { id: 'saba', first: 'Saba', name: 'Saba Feilizadeh', study: 'Computer Science', photo: sabaPhoto, link: 'linkedin.com/in/saba-feilizadeh' },
  { id: 'derek', first: 'Derek', name: 'Derek Hernandez Alonso', study: 'Integrative Biology', photo: derekPhoto, link: 'linkedin.com/in/derek-hdz-alonso' },
  { id: 'allie', first: 'Allie', name: 'Alexandra Arcaro', study: 'Neuroscience · Public Policy', photo: alliePhoto, link: 'linkedin.com/in/\nalexandra-arcaro-5457a4352' },
]
const Photo = ({ src, name, size = 200, ring = KPB, gap = CARD }) => (
  <img src={src} alt={name} width={size} height={size} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', display: 'block', flex: 'none', boxShadow: `0 0 0 ${Math.max(3, size / 40)}px ${gap}, 0 0 0 ${Math.max(6, size / 18)}px ${ring}` }} />
)

/* Who is speaking: a small head-and-shoulders of the speaker's own character,
   holding a mic, with their first name under it. Bottom left on every slide.
   It is for the three of us on the day, so it is left out of edit mode and
   print. */
function Who({ n }) {
  const { editing } = useDeckContent()
  if (editing) return null
  return (
    <span className="s2-who" aria-hidden="true" style={{ position: 'absolute', left: 6, bottom: 7, zIndex: 5, width: 62, display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none' }}>
      <span style={{ width: 62, height: 90, borderRadius: 26, overflow: 'hidden', background: 'rgba(255,255,255,.96)', boxShadow: '0 0 0 1px rgba(0,59,113,.16), 0 6px 16px rgba(0,30,70,.22)', display: 'block' }}>
        <Bust who={n.toLowerCase()} w={62} />
      </span>
      <span style={{ marginTop: -6, position: 'relative', background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '2px 10px 3px', fontFamily: SANS, fontSize: 13, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 0 0 2px rgba(255,255,255,.92)' }}>{n}</span>
    </span>
  )
}
const says = (who, el) => <>{el}<Who n={who} /></>

/* The middle of the talk is a journey in four steps. This is the trail in the
   corner of those four slides: where we are on it. */
function Trail({ k, dark }) {
  const on = dark ? SKY : KPB
  const off = dark ? LINE : '#B9C3D1'
  return (
    <div className="s2-rise" aria-hidden="true" style={{ position: 'absolute', right: 72, top: 38, display: 'flex', alignItems: 'center' }}>
      {[1, 2, 3, 4].map((i) => (
        <span key={i} style={{ display: 'flex', alignItems: 'center' }}>
          {i > 1 && <span style={{ width: 30, borderTop: `3px ${i <= k ? 'solid' : 'dashed'} ${i <= k ? on : off}` }} />}
          <span style={{ width: i === k ? 36 : 16, height: i === k ? 36 : 16, borderRadius: '50%', boxSizing: 'border-box', background: i <= k ? on : 'transparent', border: `3px solid ${i <= k ? on : off}`, color: dark ? NAVY : '#FFFFFF', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: 18, fontWeight: 500 }}>{i === k ? i : ''}</span>
        </span>
      ))}
    </div>
  )
}

/* True straight away on a slide at rest, and after a beat on a live one, so
   an arm can be seen going up. */
function useBeat(ms, live) {
  const [on, setOn] = useState(!live)
  useEffect(() => {
    if (!live) { setOn(true); return undefined }
    const t = setTimeout(() => setOn(true), ms)
    return () => clearTimeout(t)
  }, [ms, live])
  return on
}

/* Counts up to `n`, one every `ms`, once `on` is true: for things that should
   light up in turn while one paragraph is being said. Off the live slide it
   is simply all of them. */
function useStagger(on, n, ms, live) {
  const [k, setK] = useState(on ? n : 0)
  useEffect(() => {
    if (!on) { setK(0); return undefined }
    if (!live) { setK(n); return undefined }
    setK(1)
    const ts = Array.from({ length: n - 1 }, (_, i) => setTimeout(() => setK(i + 2), ms * (i + 1)))
    return () => ts.forEach(clearTimeout)
  }, [on, n, ms, live])
  return k
}
/* True a moment after `on` becomes true, and false again at once. */
function useAfter(on, ms, live) {
  const [v, setV] = useState(on && !live)
  useEffect(() => {
    if (!on) { setV(false); return undefined }
    if (!live) { setV(true); return undefined }
    const t = setTimeout(() => setV(true), ms)
    return () => clearTimeout(t)
  }, [on, ms, live])
  return v
}
/* A QR code from a prepared path. On the dark slides it sits on pale blue
   instead of white, with navy squares: softer on the eye, and still plenty
   of contrast for a phone to read. */
const SOFT = '#CFE8F7'
const Qr = ({ code, size = 100, pad = 2, bg = '#FFFFFF', fg = '#0D1C3D', style }) => (
  <svg width={size} height={size} viewBox={`${-pad} ${-pad} ${code[0] + pad * 2} ${code[0] + pad * 2}`} role="img" aria-label="QR code" shapeRendering="crispEdges" style={{ display: 'block', background: bg, borderRadius: typeof size === 'number' ? Math.round(size / 14) : 10, ...style }}>
    <path fill={fg} d={code[1]} />
  </svg>
)
/* The prototype's code, carried from one slide to the next: it starts where
   it was on the slide before and travels to its place on this one. */
function FlyQr({ from, to, live, label, bg = SOFT, dark = true }) {
  const there = useBeat(120, live)
  const p = there ? to : from
  return (
    <div style={{ position: 'absolute', left: p.x, top: p.y, width: p.s, zIndex: 4, transition: 'left 1s cubic-bezier(.4,0,.2,1), top 1s cubic-bezier(.4,0,.2,1), width 1s cubic-bezier(.4,0,.2,1)' }}>
      <Qr code={PROTO_QR} size="100%" bg={bg} fg={NAVY} style={{ height: 'auto', aspectRatio: '1', boxShadow: '0 10px 26px rgba(0,20,50,.3)' }} />
      {label && <span style={{ display: 'block', textAlign: 'center', marginTop: 7, fontSize: Math.max(13, Math.round(to.s / 8.5)), fontWeight: 800, color: dark ? '#FFFFFF' : NAVY, whiteSpace: 'nowrap', opacity: there ? 1 : 0, transition: 'opacity .4s ease .8s' }}><T p={label[0]}>{label[1]}</T></span>}
    </div>
  )
}
// Where the code rests on each of the last slides, so the next can pick it up.
const QR_AT = { demo: { x: 941, y: 233, s: 236 }, ask: { x: 1104, y: 40, s: 96 }, end: { x: 1010, y: 446, s: 176 }, team: { x: 1122, y: 26, s: 86 }, both: { x: 962, y: 372, s: 230 }, ad: { x: 846, y: 196, s: 300 } }

/* Three dots taking turns, in a thought cloud. */
const Thinking = ({ on, style, c = '#FFFFFF', dot = NAVY }) => (
  <Pop on={on} style={{ position: 'absolute', transformOrigin: '50% 100%', ...style }}>
    <div style={{ position: 'relative', background: c, borderRadius: 999, padding: '14px 22px', display: 'flex', gap: 9, boxShadow: '0 10px 26px rgba(0,25,60,.3)' }}>
      {[0, 0.2, 0.4].map((d) => <span key={d} className="s2-think" style={{ width: 13, height: 13, borderRadius: '50%', background: dot, display: 'block', animationDelay: `${d}s` }} />)}
      <span aria-hidden="true" style={{ position: 'absolute', left: '42%', bottom: -16, width: 15, height: 15, borderRadius: '50%', background: c }} />
      <span aria-hidden="true" style={{ position: 'absolute', left: '36%', bottom: -30, width: 9, height: 9, borderRadius: '50%', background: c }} />
    </div>
  </Pop>
)

/* Something that pops in on its click and keeps its place before it. */
const Pop = ({ on, delay = 0, children, style }) => (
  <div style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'scale(.6)', transition: `opacity .35s ease ${delay}s, transform .5s cubic-bezier(.3,1.5,.5,1) ${delay}s`, ...style }}>{children}</div>
)

/* 4 · The challenge, in the words of the brief. The brief's own contrast is
   drawn: an older member beside a full ring, and Jordan beside an empty one.
   That ring is the deck's one picture, and it is his from here to the end. */
function Challenge({ at = 1, live = false }) {
  // A few seconds in, while the question hangs, everyone is thinking.
  const think = useAfter(at === 0, 1800, live) && at === 0 && live
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { padding: '56px 80px' })}>
      <div aria-hidden="true" style={{ position: 'absolute', left: 734, top: 420, width: 546, height: 300, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 600, height: 600, borderRadius: '50%', background: TINT }} />
      </div>
      <span className="s2-rise" style={{ ...mono(SKY, 15), position: 'relative' }}><T p="c.ey2">The challenge · September 2026</T></span>
      <p className="s2-rise s2-d1" style={{ ...serif(64, '#FFFFFF'), lineHeight: 1.08, marginTop: 22, position: 'relative' }}>
        <T p="c.q2" b={SKY}>{'The **equivalent**\nfor 18 to 30 year olds?'}</T>
      </p>
      <span className="s2-rise s2-d2" style={{ fontSize: 16, lineHeight: 1.45, color: FOG, marginTop: 16, position: 'relative' }}><T p="c.src2">The question in Kaiser Permanente’s brief to us</T></span>

      <div className="s2-rise s2-d3" style={{ position: 'absolute', left: 84, bottom: 0, width: 316, height: 356 }}>
        <div style={{ position: 'absolute', left: 0, bottom: 0 }}><Person who="elder" h={286} look={1} delay={0.3} /></div>
        <div style={{ position: 'absolute', left: 174, top: 0 }}>
          <Ring size={142} sw={12}>
            <span style={count(35, '#FFFFFF')}><T p="c.r1">65+</T></span>
            <span style={{ fontSize: 14.5, fontWeight: 600, color: FOG }}><T p="c.r1s">extra benefits</T></span>
          </Ring>
        </div>
      </div>
      <div className="s2-rise s2-d4" style={{ position: 'absolute', left: 394, bottom: 0, width: 316, height: 356 }}>
        <div style={{ position: 'absolute', left: 0, bottom: 0 }}><Person who="jordan" h={286} look={think ? 0 : 1} mood={think ? 'sad' : 'calm'} tilt={think ? 7 : 0} delay={1} /></div>
        <div style={{ position: 'absolute', left: 174, top: 0 }}>
          <Ring size={142} sw={12} pct={0} track={SKY} dashed>
            <span style={count(52, SKY)}><T p="c.r2l">?</T></span>
            <span style={{ fontSize: 14.5, fontWeight: 600, color: SKY }}><T p="c.r2">18 to 30</T></span>
          </Ring>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 800, bottom: 0 }} className="s2-up s2-d2"><Person who="derek" h={280} look={think ? 0 : -1} think={think} tilt={think ? -6 : 0} delay={0.6} /></div>
      <div style={{ position: 'absolute', left: 1036, bottom: 0 }} className="s2-up s2-d3"><Person who="allie" h={280} look={think ? 0 : -1} think={think} tilt={think ? 6 : 0} delay={1.4} /></div>
      <div style={{ position: 'absolute', left: 908, bottom: 0 }} className="s2-up s2-d1"><Person who="saba" h={300} look={think ? 0 : -1} think={think} tilt={think ? 5 : 0} /></div>
      <Thinking on={think} style={{ left: 952, top: 356 }} />
      <Pop on={at >= 1} style={{ position: 'absolute', left: 810, top: 288, transformOrigin: '50% 100%' }}>
        <div style={{ position: 'relative', background: KPB, borderRadius: 28, padding: '16px 32px 18px', boxShadow: '0 16px 40px rgba(0,25,60,.35)' }}>
          <span style={{ ...big(54, '#FFFFFF'), whiteSpace: 'nowrap', display: 'block' }}><T p="c.a">So we asked.</T></span>
          <span aria-hidden="true" style={{ position: 'absolute', left: 204, bottom: -15, width: 32, height: 32, background: KPB, transform: 'rotate(45deg)', borderRadius: 6 }} />
        </div>
      </Pop>
    </div>
  )
}

/* 1 · Jordan walks on. The interview is real and the name is changed; the
   drawing is made up. He comes in from the left wearing a name tag, puts on
   what he does (an apron for work, a backpack and a book for school, a plan
   card for being insured), takes it off again, says what he wants, and walks
   off to the right. The three wants are editable so they can be matched,
   word for word, to the interview record. */
const WANTS = ['Sleep better', 'Manage stress', 'Stay active']
const ICON = {
  sleep: <path fill="#FFFFFF" d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6z" />,
  calm: <path fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15.5c3-3 6 3 9 0s6 3 9 0" />,
  food: <g><path fill="#FFFFFF" d="M12 8.6c-2.2-2-7-1-7 4s3 8 5 8c.9 0 1.1-.6 2-.6s1.1.6 2 .6c2 0 5-3 5-8s-4.8-6-7-4z" /><path fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" d="M12 8c0-2 1-3.6 3-4" /></g>,
  move: <path fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" d="M4 9.5v5M7.5 7v10M16.5 7v10M20 9.5v5M7.5 12h9" />,
  other: <path fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" d="M12 4v16M4 12h16" />,
  work: <path fill="#FFFFFF" d="M9 4.5h6a1.5 1.5 0 0 1 1.5 1.5v2H19a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h2.5V6A1.5 1.5 0 0 1 9 4.5zm.5 3.5h5V6.5h-5z" />,
  school: <path fill="#FFFFFF" d="M12 4L1.5 9.5 12 15l8-4.2V16h2V9.5zM6 13.7V17c0 1.5 2.9 2.9 6 2.9s6-1.4 6-2.9v-3.3l-6 3.1z" />,
  plan: <path fill="#FFFFFF" fillRule="evenodd" d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6zM10.8 8v2.8H8v2.4h2.8V16h2.4v-2.8H16v-2.4h-2.8V8z" />,
}
const iconFor = (t) => {
  const s = String(t).toLowerCase()
  if (/sleep|rest/.test(s)) return ICON.sleep
  if (/stress|calm|anx|mind|mental/.test(s)) return ICON.calm
  if (/eat|food|nutri|diet|cook/.test(s)) return ICON.food
  if (/activ|exerc|fit|gym|mov/.test(s)) return ICON.move
  return ICON.other
}
const Chip = ({ icon, children, mark, off }) => (
  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, background: CARD, borderRadius: 999, padding: '9px 26px 9px 10px', boxShadow: '0 10px 28px rgba(0,59,113,.16)' }}>
    <span style={{ width: 44, height: 44, borderRadius: '50%', background: off ? '#9AA3B2' : KPB, display: 'grid', placeItems: 'center', flex: 'none', transition: 'background .4s ease' }}>
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>
    </span>
    <span style={{ fontSize: 28, fontWeight: 700, color: off ? MUTE : NAVY, whiteSpace: 'nowrap', transition: 'color .4s ease' }}>{children}</span>
    {mark}
  </div>
)
const tick = <path fill="none" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" d="M5 12.6l4.4 4.4L19 7.4" />
const cross = <path fill="none" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
// Where each label sits around Jordan, who stands in the middle of the slide.
const FACTS = [
  ['Works', 'work', { right: 716, top: 548 }],
  ['Goes to school', 'school', { right: 812, top: 414 }],
  ['Insured his whole life', 'plan', { left: 828, top: 420 }],
]
const WANT_AT = [{ left: 150, top: 200 }, { left: 806, top: 252 }, { left: 112, top: 356 }]
function Meet({ at = 3, live = false }) {
  const { overrides } = useDeckContent()
  const [here, setHere] = useState(!live)
  const [moving, setMoving] = useState(live)
  const gone = at >= 4
  useEffect(() => {
    if (!live) { setHere(true); return undefined }
    const t = setTimeout(() => setHere(true), 80)
    return () => clearTimeout(t)
  }, [live])
  useEffect(() => {
    if (!live) { setMoving(false); return undefined }
    setMoving(true)
    const t = setTimeout(() => setMoving(false), gone ? 1500 : 1900)
    return () => clearTimeout(t)
  }, [live, gone])
  const x = !here ? -800 : gone ? 930 : 0
  const pose = moving ? { walking: true, look: 1 } : at === 0 ? { raise: 'l', wave: true } : at === 1 ? { l: 38, r: 38 } : {}
  const told = at >= 2 && !gone
  return (
    <div className="s2" style={page(TINT, TEXT, { padding: '48px 72px' })}>
      <span className="s2-rise" style={mono(BLUE)}><T p="jd.ey3">One of our interviews · In October</T></span>

      <div aria-hidden="true" style={{ position: 'absolute', left: 424, bottom: 42, transform: `translateX(${x}px) rotate(${moving ? 2.5 : 0}deg)`, transformOrigin: '50% 100%', transition: gone ? 'transform 1.5s cubic-bezier(.5,0,.8,.6)' : 'transform 1.8s cubic-bezier(.2,.5,.3,1)' }}>
        <Person who="jordan" h={520} tag="Jordan" age="21" kit gear={at <= 0 ? 0 : at === 1 ? 1 : 2} hold="card" holdL="book" {...pose} />
      </div>

      {FACTS.map(([f, ico, pos], i) => (
        <Pop key={i} on={at === 1} delay={at === 1 ? 0.5 + i * 0.95 : 0} style={{ position: 'absolute', ...pos }}>
          <div className="s2-float" style={{ animationDelay: `${i * 0.9}s` }}><Chip icon={ICON[ico]}><T p={`jd.f${i}`}>{f}</T></Chip></div>
        </Pop>
      ))}

      <Pop on={told} delay={told ? 0.5 : 0} style={{ position: 'absolute', left: 742, top: 146 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, background: KPB, borderRadius: 999, padding: '8px 24px 8px 9px', transform: 'rotate(-4deg)', boxShadow: `0 0 0 5px ${TINT}, 0 8px 20px rgba(0,59,113,.25)` }}>
          <span style={{ width: 42, height: 42, borderRadius: '50%', background: '#FFFFFF', display: 'grid', placeItems: 'center', flex: 'none' }}>
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke={KPB} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" d="M5 12.6l4.4 4.4L19 7.4" /></svg>
          </span>
          <span style={{ fontSize: 31, fontWeight: 800, color: '#FFFFFF', whiteSpace: 'nowrap' }}><T p="mt.ok">Healthy</T></span>
        </div>
      </Pop>
      {WANTS.map((w, i) => (
        <Pop key={i} on={told} delay={told ? 2.2 + i * 0.9 : 0} style={{ position: 'absolute', ...WANT_AT[i] }}>
          <div className="s2-float" style={{ animationDelay: `${i * 0.9}s` }}>
            <Chip icon={iconFor(overrides?.[`jd.w${i}`] ?? w)} mark={
              <span aria-hidden="true" style={{ position: 'absolute', right: -13, top: -13, width: 36, height: 36, borderRadius: '50%', background: FLAME_D, color: '#FFFFFF', display: 'grid', placeItems: 'center', fontSize: 20, fontWeight: 800, boxShadow: `0 0 0 3px ${TINT}`, opacity: at >= 3 ? 1 : 0, transform: at >= 3 ? 'none' : 'scale(.4)', transition: `opacity .3s ease ${0.1 + i * 0.14}s, transform .45s cubic-bezier(.3,1.5,.5,1) ${0.1 + i * 0.14}s` }}>$</span>
            }><T p={`jd.w${i}`}>{w}</T></Chip>
          </div>
        </Pop>
      ))}
      <Rev on={at === 3} style={{ position: 'absolute', left: 806, top: 418, width: 396 }}>
        <div style={{ background: NAVY, borderRadius: 22, padding: '22px 26px 24px', boxShadow: '0 16px 40px rgba(0,59,113,.25)' }}>
          <p style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.26, color: FOG, margin: 0 }}>
            <T p="jd.q2" b="#FFFFFF">{'Not a doctor’s visit.\n**So Jordan pays himself.**'}</T>
          </p>
        </div>
      </Rev>
      <Rev on={gone} style={{ position: 'absolute', left: 0, right: 0, top: 286, textAlign: 'center' }}>
        <p style={serif(76, NAVY)}><T p="mt.l4">One night…</T></p>
      </Rev>
    </div>
  )
}

/* 2 · One night. The scene is drawn once and used twice: here as it happens,
   and on the idea slide as a frozen frame. Jordan is a real interview; this
   night is a story we wrote, with our partner's agreement, and the slide
   says so. Nothing in it is a finding. */
const WARM = '#FCEBE2'
const Dumbbell = ({ size = 24, c = KPB }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: 'block', flex: 'none' }}><path fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" d="M4 9.5v5M7.5 7v10M16.5 7v10M20 9.5v5M7.5 12h9" /></svg>
)
/* A pile of bills: each sheet sits a little off the one under it. */
const TILT = [-7, 6, -3, 8, -5, 4]
function Bills({ n = 3 }) {
  const h = 96 + (n - 1) * 9
  return (
    <svg width="92" height={h} viewBox={`-16 ${-(n - 1) * 9 - 10} 92 ${h}`} aria-hidden="true" style={{ display: 'block' }}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(0 ${-i * 9}) rotate(${TILT[i % TILT.length]} 30 40)`}>
          <path fill="#FFFFFF" stroke="#E0B9A6" strokeWidth="1.4" strokeLinejoin="round" d="M0 0H60V76l-7.5-6-7.5 6-7.5-6-7.5 6-7.5-6-7.5 6-7.5-6L0 76Z" />
          <path fill="none" stroke={FLAME_D} strokeWidth="4" strokeLinecap="round" d="M10 16H50M10 30H50M10 44H32" />
        </g>
      ))}
    </svg>
  )
}
const Coins = () => (
  <svg width="64" height="62" viewBox="0 0 64 62" aria-hidden="true" style={{ display: 'block' }}>
    {[46, 34, 22].map((y) => (<g key={y}><ellipse cx="32" cy={y + 6} rx="26" ry="9" fill="#D9A21B" /><ellipse cx="32" cy={y} rx="26" ry="9" fill="#FEC941" /></g>))}
    <text x="32" y="27" textAnchor="middle" fontFamily={SANS} fontSize="13" fontWeight="800" fill="#8A6508">$</text>
  </svg>
)
/* `at` 0: the gym's page is open and the money is saved. 1: the message, and
   the bills. 2: the tab is closed and the money has gone to the bills. */
function NightScene({ at = 2, kept = false, intro = 3, enter = 2 }) {
  // `enter` 0: not here yet. 1: walking in from the right. 2: standing.
  // `kept`: the same night with money already set aside. The bills still get
  // paid, but the tab stays open and Jordan is fine.
  const spent = at >= 2
  const closed = spent && !kept
  return (
    <div style={{ width: 1136, height: 600, position: 'relative' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 600, height: 404, borderRadius: 16, overflow: 'hidden', background: '#FFFFFF', boxShadow: '0 18px 50px rgba(0,59,113,.2)', opacity: intro >= 1 ? 1 : 0, transform: intro < 1 ? 'scale(.86) translateY(26px)' : closed ? 'scale(.95) rotate(-1.2deg)' : 'none', transformOrigin: '30% 60%', transition: 'transform .6s cubic-bezier(.3,1.2,.5,1), opacity .4s ease' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', padding: '0 14px', background: '#DDE1E7', height: 44, boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', gap: 6, alignSelf: 'center' }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 11, height: 11, borderRadius: '50%', background: '#B4BAC6' }} />)}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, background: closed ? '#EEF0F3' : '#FFFFFF', borderRadius: '10px 10px 0 0', padding: '7px 10px 8px 12px', marginLeft: 16, transition: 'background .4s ease' }}>
            <Dumbbell size={18} c={closed ? '#9AA3B2' : KPB} />
            <span style={{ fontSize: 15, fontWeight: 700, color: closed ? '#9AA3B2' : TEXT, whiteSpace: 'nowrap' }}><T p="nt.tab">Gym membership</T></span>
            <span style={{ width: 22, height: 22, borderRadius: '50%', background: closed ? FLAME_D : 'transparent', display: 'grid', placeItems: 'center', marginLeft: 8, transition: 'background .3s ease' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke={closed ? '#FFFFFF' : '#7B8496'} strokeWidth="3.8" strokeLinecap="round" d="M6 6l12 12M18 6L6 18" /></svg>
            </span>
          </div>
        </div>
        <div style={{ height: 360, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: closed ? 0.16 : 1, filter: closed ? 'grayscale(1)' : 'none', transition: 'opacity .5s ease, filter .5s ease' }}>
          <span style={{ width: 84, height: 84, borderRadius: '50%', background: TINT, display: 'grid', placeItems: 'center' }}><Dumbbell size={52} /></span>
          <span style={big(46, NAVY)}><T p="nt.join">Join today</T></span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={{ ...num(kept ? 34 : 52, kept ? '#9AA3B2' : KPB), textDecoration: kept ? 'line-through' : 'none', textDecorationColor: FLAME_D, textDecorationThickness: 4, transition: 'font-size .5s ease, color .5s ease' }}><T p="nt.price">$65</T></span>
            {kept && <span className="s2-tip" style={num(56, KPB)}><T p="nt.price0">$0</T></span>}
            <span style={{ fontSize: 24, fontWeight: 600, color: MUTE }}>{kept ? <T p="nt.per0">from his pocket</T> : <T p="nt.per">a month</T>}</span>
          </div>
          <div style={{ position: 'relative', marginTop: 8 }}>
            <span style={{ display: 'block', background: KPB, color: '#FFFFFF', borderRadius: 999, padding: '13px 54px', fontSize: 27, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: intro >= 2 && at === 0 ? `0 0 0 6px ${SKY}` : '0 0 0 0 transparent', transition: 'box-shadow .4s ease 1s' }}><T p="nt.btn">Sign up</T></span>
          </div>
        </div>
        {/* the pointer: it comes in to the button, and goes up to the x when he gives up */}
        <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, zIndex: 2, transform: closed ? 'translate(254px, 16px)' : intro >= 2 ? 'translate(380px, 318px)' : 'translate(150px, 430px)', opacity: intro >= 1 ? 1 : 0, transition: 'transform 1s cubic-bezier(.3,.1,.2,1), opacity .3s ease' }}><path fill="#0D1C3D" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" d="M5 3l14 8.5-6 1.6 3.4 6.6-2.7 1.4-3.4-6.6L5 19z" /></svg>
        <Pop on={closed} delay={closed ? 0.75 : 0} style={{ position: 'absolute', left: 0, right: 0, top: 176, display: 'flex', justifyContent: 'center' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: FLAME_D, color: '#FFFFFF', borderRadius: 999, padding: '11px 28px 11px 12px', fontSize: 30, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(209,72,12,.35)' }}>
            <span style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,.22)', display: 'grid', placeItems: 'center', flex: 'none' }}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">{cross}</svg></span>
            <T p="nt.closed">Tab closed</T>
          </span>
        </Pop>
      </div>

      <div style={{ position: 'absolute', left: 620, bottom: 0, transform: enter === 0 ? 'translateX(640px)' : 'none', transition: 'transform 1.5s cubic-bezier(.2,.5,.3,1)' }}>
        <Person who="jordan" h={470} hold="phoneb" walking={enter === 1} r={at === 1 ? 62 : undefined} look={kept ? -1 : at === 0 ? -1 : at === 1 ? 1 : 0} mood={kept ? 'happy' : at === 0 ? 'happy' : at === 1 ? 'worried' : 'sad'} tilt={closed ? 8 : 0} raise={kept && spent ? 'l' : undefined} />
      </div>

      <Pop on={at >= 1 && !kept} style={{ position: 'absolute', left: 902, top: 168, width: 234, transformOrigin: '20% 100%' }}>
        <div className={at === 1 ? 's2-buzz' : undefined} style={{ position: 'relative', background: CARD, borderRadius: 20, padding: '14px 18px 16px', boxShadow: '0 12px 30px rgba(120,40,0,.18)' }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: 40, bottom: -9, width: 22, height: 22, background: CARD, transform: 'rotate(45deg)', borderRadius: 4 }} />
          <span style={{ ...mono(FLAME_D, 12.5), display: 'block', position: 'relative' }}><T p="nt.from">Message · Mom</T></span>
          <p style={{ ...big(24, TEXT), lineHeight: 1.2, marginTop: 6, position: 'relative' }}><T p="nt.msg">Dad’s been in an accident. Call me.</T></p>
        </div>
      </Pop>

      <Pop on={at >= 1} delay={at === 1 ? 0.5 : 0} style={{ position: 'absolute', left: 1046, bottom: 6 }}><Bills n={5} /></Pop>
      {/* the night it happens: a window, with the moon in it */}
      <div aria-hidden="true" style={{ position: 'absolute', left: 936, top: -12, width: 168, height: 156, borderRadius: 16, background: '#132B57', border: '9px solid #FFFFFF', boxSizing: 'border-box', boxShadow: '0 12px 30px rgba(0,59,113,.2)', overflow: 'hidden', opacity: intro >= 1 ? 1 : 0, transition: 'opacity .6s ease' }}>
        <svg width="150" height="138" viewBox="0 0 150 138" style={{ display: 'block' }}>
          <path fill="#FEC941" d="M112 58A30 30 0 0 1 73 19a30 30 0 1 0 39 39z" />
          {[[24, 26, 2.6], [46, 62, 2], [120, 22, 2.2], [102, 98, 2.6], [30, 104, 2], [66, 112, 1.8], [132, 74, 1.8]].map(([x, y, r], i) => <circle key={i} className="s2-think" cx={x} cy={y} r={r} fill="#FFFFFF" style={{ animationDelay: `${i * 0.35}s`, animationDuration: '2.6s' }} />)}
          <path fill="none" stroke="#FFFFFF" strokeWidth="6" d="M75 0V138M0 69H150" />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 940, bottom: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: intro >= 3 ? 1 : 0, transform: spent ? 'translate(112px,-34px)' : intro >= 3 ? 'none' : 'translateY(-40px)', transition: 'transform .9s cubic-bezier(.4,0,.2,1) .25s, opacity .4s ease' }}>
        <span style={{ background: CARD, color: NAVY, borderRadius: 999, padding: '4px 12px', fontSize: 15, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(0,59,113,.14)', opacity: spent ? 0 : 1, transition: 'opacity .3s ease' }}><T p="nt.saved">$65 saved up</T></span>
        <Coins />
      </div>
    </div>
  )
}
function Night({ at = 2, live = false }) {
  // Before anything goes wrong: the page opens, the pointer finds the button,
  // and the money he saved is there.
  const intro = useStagger(true, 3, 1100, live)
  const came = useBeat(150, live)
  const stood = useAfter(came, 1500, live)
  return (
    <div className="s2" style={page(at >= 1 ? WARM : TINT, TEXT, { padding: '44px 72px', transition: 'background .8s ease' })}>
      <span className="s2-rise" style={mono(BLUE)}><T p="nt.ey">One night · this part is our story, not our data</T></span>
      <div className="s2-rise s2-d1" style={{ position: 'absolute', left: 72, top: 96 }}><NightScene at={at} intro={intro} enter={!came ? 0 : stood ? 2 : 1} /></div>
      <Rev on={at >= 2} style={{ position: 'absolute', left: 72, top: 532, width: 650 }}>
        <p style={{ ...serif(40, NAVY), lineHeight: 1.12 }}><T p="nt.line2">First to go: what keeps him well.</T></p>
      </Rev>
    </div>
  )
}

/* 3 · The room's turn. The only slide on bright blue, so it reads as a change
   of mode. We put our own hands up first. The second step says plainly which
   part is evidence. */
function Room({ at = 1, live = false }) {
  const { counts } = useFindings()
  // our own hands go up a few seconds in, once the question has been heard
  const up = useBeat(3000, live)
  return (
    <div className="s2" style={page(KPB, '#FFFFFF', { padding: '56px 80px' })}>
      <span className="s2-rise" style={mono('#FFFFFF', 15)}><T p="rm.ey2">Your turn</T></span>
      <p className="s2-rise s2-d1" style={{ ...big(136, '#FFFFFF'), lineHeight: 0.98, marginTop: 14 }}><T p="rm.q3">Hands up</T></p>
      {/* the question as a staircase: one step per line, so each option is heard */}
      <div className="s2-rise s2-d2" style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 22 }}>
        {[['if you ever gave up', 0], ['a gym membership', 1], ['or a subscription', 1], ['to save money?', 0]].map(([t, strong], k) => (
          <span key={k} style={{ marginLeft: k * 46, fontSize: 41, lineHeight: 1.1, letterSpacing: '-0.015em', fontWeight: strong ? 800 : 500, color: strong ? '#FFFFFF' : '#D3EAF7', whiteSpace: 'nowrap' }}><T p={`rm.st${k}`}>{t}</T></span>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 706, bottom: 0 }} className="s2-up s2-d2"><Person who="derek" h={360} raise={up ? 'l' : undefined} mood={up ? 'calm' : 'happy'} high delay={0.5} /></div>
      <div style={{ position: 'absolute', left: 1030, bottom: 0 }} className="s2-up s2-d3"><Person who="allie" h={360} raise={up ? 'r' : undefined} mood={up ? 'calm' : 'happy'} high delay={1.3} /></div>
      <div style={{ position: 'absolute', left: 866, bottom: 0 }} className="s2-up s2-d1"><Person who="saba" h={390} raise={up ? 'l' : undefined} mood={up ? 'calm' : 'happy'} high /></div>
      <Rev on={at >= 1} style={{ position: 'absolute', left: 80, bottom: 50, width: 600 }}>
        <div style={{ background: NAVY, borderRadius: 20, padding: '18px 28px', display: 'flex', alignItems: 'center', gap: 24, boxShadow: '0 16px 40px rgba(0,30,70,.3)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: 'none', minWidth: 104 }}>
            <span style={num(60, SKY)}>{dash(counts.interviews)}</span>
            <span style={mono(FOG, 12)}><T p="rm.nl">interviews</T></span>
          </div>
          <p style={{ fontSize: 25, lineHeight: 1.26, color: '#DCE9F4', margin: 0, fontWeight: 500 }}>
            <T p="rm.say2" b="#FFFFFF">{'Same story in our interviews:\n**cost gets in the way.**'}</T>
          </p>
        </div>
      </Rev>
    </div>
  )
}

/* 5 · The word "equivalent", answered with two people and two rings. Figures
   are from the team's market review; the source says two thirds of plans, so
   the slide says plans. */
function Equivalent({ at = 2, live = false }) {
  const ask = at >= 1
  const sum = at >= 2
  // The Medicare side plays as the slide opens: the ring fills, then the
  // amount lands. The ten we reviewed arrive one at a time on the click.
  const fill = useBeat(700, live)
  const worth = useBeat(1900, live)
  const ten = useStagger(ask, 10, 130, live)
  const none = useAfter(ask, 1700, live)
  return (
  <div className="s2" style={page(MIST, TEXT, { gap: 18, padding: '46px 72px 44px' })}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <span className="s2-rise" style={mono(BLUE)}><T p="eq.ey">The equivalent of what?</T></span>
      <h2 className="s2-rise s2-d1" style={big(62, KPB)}><T p="eq.h3">An allowance.</T></h2>
    </div>
    <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 18, margin: '-4px 0 -6px' }}>
      <Pop on={sum} style={{ flex: 1, paddingLeft: 6, transformOrigin: '10% 60%' }}><span style={big(31, NAVY)}><T p="eq.hl">Not new to health plans.</T></span></Pop>
      <Pop on={sum} delay={sum ? 1.3 : 0} style={{ flex: 1, paddingLeft: 6, transformOrigin: '10% 60%' }}><span style={big(31, KPB)}><T p="eq.hr">New to our generation.</T></span></Pop>
    </div>
    <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 18, flex: 1, minHeight: 0 }}>
      <div style={{ flex: 1, background: NAVY, borderRadius: 22, padding: '22px 30px 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={mono(FOG, 13)}><T p="eq.ml">Medicare Advantage · for people on Medicare</T></span>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flex: 1, minHeight: 0 }}>
          <Person who="elder" h={300} look={1} delay={0.4} raise={worth && !ask ? 'l' : undefined} wave style={{ marginLeft: -30 }} />
          <div style={{ flex: 1, alignSelf: 'center', display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 14 }}>
            <Ring size={176} sw={18} pct={fill ? 0.66 : 0.02}>
              <span style={{ ...num(48, '#FFFFFF'), opacity: fill ? 1 : 0.25, transition: 'opacity .6s ease' }}><T p="eq.n1">66%</T></span>
            </Ring>
            <span style={{ fontSize: 20, lineHeight: 1.26, color: '#FFFFFF', fontWeight: 600 }}><T p="eq.n1l2" b={SKY}>{'of plans: an over-the-counter **allowance**'}</T></span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, borderTop: `2px solid ${LINE}`, paddingTop: 10, opacity: worth ? 1 : 0, transform: worth ? 'none' : 'translateY(12px)', transition: 'opacity .4s ease, transform .5s cubic-bezier(.3,1.5,.5,1)' }}>
              <span style={num(32, SKY)}><T p="eq.n2">≈$276</T></span>
              <span style={{ fontSize: 15, lineHeight: 1.3, color: FOG }}><T p="eq.n2l">{'a year,\nabout $23 a month'}</T></span>
            </div>
          </div>
        </div>
      </div>
      <div style={{ ...paperCard, borderRadius: 22, flex: 1, padding: '22px 30px 0', display: 'flex', flexDirection: 'column', gap: 4, position: 'relative' }}>
        {/* one click: Jordan asks the question the slide is about */}
        <Pop on={none} style={{ position: 'absolute', left: 22, top: 86, zIndex: 2, transformOrigin: '30% 100%' }}>
          <div style={{ position: 'relative', background: FLAME_D, borderRadius: 22, padding: '10px 22px 12px', boxShadow: '0 12px 28px rgba(209,72,12,.3)', transform: 'rotate(-3deg)' }}>
            <span aria-hidden="true" style={{ position: 'absolute', left: 62, bottom: -9, width: 22, height: 22, background: FLAME_D, transform: 'rotate(45deg)', borderRadius: 4 }} />
            <span style={{ ...big(30, '#FFFFFF'), whiteSpace: 'nowrap', position: 'relative' }}><T p="eq.say">What about us?!</T></span>
          </div>
        </Pop>
        <span style={mono(BLUE, 13)}><T p="eq.yl">For members 18 to 30 · our market review</T></span>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flex: 1, minHeight: 0 }}>
          <div style={{ width: 219, flex: 'none', display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
            <Person who="jordan" h={none ? 252 : 300} look={none ? 0 : ask ? 1 : -1} mood={none ? 'sad' : 'calm'} tilt={none ? 7 : 0} delay={1.1} style={{ marginLeft: -30, transition: 'height .4s ease, width .4s ease' }} />
          </div>
          <div style={{ flex: 1, alignSelf: 'center', display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 14, opacity: ask ? 1 : 0.18, transition: 'opacity .5s ease' }}>
            <Ring size={176} sw={18} pct={1} color="#C3D2E2" track="#C3D2E2">
              <span style={num(48, TEXT)}>{live ? Math.max(ask ? 1 : 0, ten) || '?' : <T p="eq.n4">10</T>}</span>
            </Ring>
            <span style={{ fontSize: 20, lineHeight: 1.26, color: TEXT, fontWeight: 600 }}><T p="eq.n4l2" b={none ? KPB : TEXT}>{'offerings reviewed.\n**None built for 18 to 30.**'}</T></span>
            {/* the ten we reviewed, and the space nobody has filled */}
            <div aria-hidden="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 33px)', gap: 6, borderTop: `2px solid ${RULE}`, paddingTop: 12 }}>
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} style={{ height: 24, borderRadius: 7, background: '#C3D2E2', opacity: ten > i ? 1 : 0, transform: ten > i ? 'none' : 'scale(.4)', transition: 'opacity .2s ease, transform .3s cubic-bezier(.3,1.6,.5,1)' }} />
              ))}
              <span className={none ? 's2-ping' : undefined} style={{ opacity: none ? 1 : 0, transition: 'opacity .4s ease', gridColumn: 'span 2', height: 24, borderRadius: 7, border: `2px dashed ${KPB}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', fontSize: 11.5, fontWeight: 800, color: KPB, whiteSpace: 'nowrap' }}>18 to 30</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <span className="s2-rise s2-d3" style={{ fontSize: 13.5, lineHeight: 1.4, color: MUTE, paddingLeft: 6 }}><T p="eq.src4">Sources: KFF 2026 and Milliman 2026 for Medicare Advantage. Our own review of ten offerings, five national and five in California.</T></span>
  </div>
  )
}

/* 6 · The idea, asked as a question over a frozen frame of the night: what if
   the money had already been set aside? One click fills the ring. */
/* A number that runs up to its value once it is switched on. */
function useCount(on, to, ms, live) {
  const [v, setV] = useState(on ? to : 0)
  useEffect(() => {
    if (!on) { setV(0); return undefined }
    if (!live) { setV(to); return undefined }
    let raf = 0
    const t0 = performance.now()
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / ms)
      setV(Math.round(to * (1 - Math.pow(1 - k, 3)) / 5) * 5)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [on, to, ms, live])
  return v
}
/* `at` 0: the night, frozen: grey, paused, and nothing set aside. 1: what if
   there was? Colour comes back, coins drop into the ring as it counts up to
   $300, the tab is open again and Jordan is fine. */
function WhatIf({ at = 1, live = false }) {
  const on = at >= 1
  const frozen = useBeat(500, live) && !on
  const n = useCount(on, 300, 1500, live)
  const done = useAfter(on, 1500, live)
  return (
    <div className="s2" style={page(on ? TINT : '#E4E7EC', TEXT, { padding: 0, transition: 'background .9s ease' })}>
      <span className="s2-rise" style={{ position: 'absolute', left: 84, top: 44, ...mono(BLUE) }}><T p="wi.ey2">Our idea · a student concept</T></span>

      {/* the night, as a frame: paused and grey, then alive again */}
      <div className="s2-rise s2-d1" aria-hidden="true" style={{ position: 'absolute', left: 64, top: 132, width: 716, height: 420, borderRadius: 26, background: on ? '#DCEFF8' : WARM, border: '9px solid #FFFFFF', boxSizing: 'border-box', boxShadow: '0 22px 56px rgba(0,59,113,.22)', overflow: 'hidden', transform: on ? 'rotate(0deg) scale(1.02)' : 'rotate(-2deg)', filter: frozen ? 'grayscale(.92) brightness(.93)' : 'none', transition: 'transform .8s cubic-bezier(.3,1.4,.5,1), filter .9s ease, background .8s ease' }}>
        <div style={{ position: 'absolute', left: 16, top: 18, transform: 'scale(.6)', transformOrigin: '0 0' }}><NightScene at={2} kept={on} /></div>
      </div>
      {/* the pause button over it */}
      <div aria-hidden="true" style={{ position: 'absolute', left: 64 + 358 - 62, top: 132 + 210 - 62, width: 124, height: 124, borderRadius: '50%', background: 'rgba(13,28,61,.86)', display: 'grid', placeItems: 'center', boxShadow: '0 0 0 8px rgba(255,255,255,.55)', opacity: frozen ? 1 : 0, transform: frozen ? 'none' : 'scale(1.5)', transition: 'opacity .4s ease, transform .5s cubic-bezier(.3,1.4,.5,1)' }}>
        <svg width="54" height="54" viewBox="0 0 24 24"><path fill="#FFFFFF" d="M5.5 3.5h4.6v17H5.5zM13.9 3.5h4.6v17h-4.6z" /></svg>
      </div>
      <span style={{ position: 'absolute', left: 84, top: 574, display: 'inline-flex', alignItems: 'center', gap: 10, ...mono(on ? BLUE : MUTE, 14) }}>
        {on ? <T p="wi.fr2">The same night · with money set aside</T> : <T p="wi.fr">Freeze · the night he closed the tab</T>}
      </span>

      {/* the problem, said once */}
      <div style={{ position: 'absolute', left: 836, top: 150, width: 400, opacity: on ? 0 : 1, transform: on ? 'translateY(-20px)' : 'none', transition: 'opacity .35s ease, transform .4s ease' }}>
        <h2 className="s2-rise s2-d1" style={{ ...big(74, FLAME_D), lineHeight: 1.02 }}><T p="wi.h3">{'Nothing\nset aside?!'}</T></h2>
      </div>

      {/* the ring: empty and blinking, then counting up as coins drop in */}
      <div style={{ position: 'absolute', left: on ? 906 : 836, top: on ? 110 : 340, transition: 'left .8s cubic-bezier(.4,0,.2,1), top .8s cubic-bezier(.4,0,.2,1)' }}>
        <div className={frozen ? 's2-blink' : undefined} style={{ transform: on ? 'scale(1)' : 'scale(.74)', transformOrigin: '0 0', transition: 'transform .8s cubic-bezier(.3,1.3,.5,1)' }}>
          <Ring size={260} sw={22} pct={on ? n / 300 : 0} color={KPB} track={on ? RULE : '#9AA7BA'} dashed={!on}>
            <span style={num(68, on ? NAVY : MUTE)}>${on ? n : 0}</span>
            <span style={mono(on ? BLUE : MUTE, 15)}>{on ? <T p="wi.l1">a year</T> : <T p="wi.l0">set aside</T>}</span>
          </Ring>
        </div>
        {on && live && !done && [0, 1, 2, 3, 4, 5, 6].map((k) => (
          <span key={k} aria-hidden="true" className="s2-coin" style={{ position: 'absolute', left: 40 + ((k * 53) % 180), top: -70, width: 30, height: 30, borderRadius: '50%', background: '#FEC941', boxShadow: 'inset 0 -4px 0 #D9A21B', display: 'grid', placeItems: 'center', fontSize: 16, fontWeight: 800, color: '#8A6508', animationDelay: `${k * 0.17}s` }}>$</span>
        ))}
      </div>

      <div style={{ position: 'absolute', left: 836, top: 404, width: 400, opacity: done ? 1 : 0, transform: done ? 'none' : 'translateY(24px) scale(.95)', transition: 'opacity .45s ease, transform .55s cubic-bezier(.3,1.4,.5,1)' }}>
        <div style={{ background: NAVY, borderRadius: 22, padding: '20px 26px 22px', boxShadow: '0 16px 40px rgba(0,59,113,.25)' }}>
          <p style={{ fontSize: 25, lineHeight: 1.3, color: '#DCE9F4', margin: 0 }}><T p="wi.bar2" b="#FFFFFF">{'**A wellbeing allowance.**\nOn top of the plan. Only for wellbeing.'}</T></p>
        </div>
        <span style={{ ...mono(MUTE, 11.5), display: 'block', marginTop: 12 }}><T p="wi.foot">$300 is our example. No price has been set.</T></span>
      </div>
    </div>
  )
}

/* 9 to 12 · The journey: what we tried, what happened, what we kept and what
   we changed. Four slides, with a trail in the corner. */
const Peeps = ({ n = 5, of = 5, color = KPB, off = '#C9CFD9', size = 44 }) => (
  <div aria-hidden="true" style={{ display: 'flex', gap: 7, alignItems: 'flex-end' }}>
    {Array.from({ length: of }, (_, i) => <Peep key={i} size={size} color={i < n ? color : off} />)}
  </div>
)
const Pack = ({ c, w = 92 }) => (
  <span style={{ width: w, height: Math.round(w * 0.72), borderRadius: 14, border: `2.5px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: Math.round(w * 0.08), flex: 'none' }}>
    {[1, 0.7, 0.45].map((o) => <span key={o} style={{ width: Math.round(w * 0.19), height: Math.round(w * 0.19), borderRadius: 5, background: c, opacity: o }} />)}
  </span>
)
const Onward = ({ bg = MIST }) => (
  <span aria-hidden="true" style={{ alignSelf: 'center', flex: 'none', margin: '0 -13px', zIndex: 1, width: 46, height: 46, borderRadius: '50%', background: KPB, display: 'grid', placeItems: 'center', boxShadow: `0 0 0 5px ${bg}` }}>
    <svg width="24" height="24" viewBox="0 0 24 24"><path fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" /></svg>
  </span>
)

/* 8 · Step one: do people want it at all? Two choices, and where the five
   people stood. */
/* `at` 0: five people walk in and wait. 1: the first choice appears, then the
   second. 2: they put a hand up for the one they want and walk over to it.
   3: what we kept. */
const FIVE = ['p1', 'friend', 'p2', 'p3', 'tester']
function First({ at = 3, live = false }) {
  const inRoom = useBeat(250, live)
  const walkedIn = useAfter(inRoom, 1500, live)
  const shown = useStagger(at >= 1, 2, 2400, live)
  const chose = at >= 2
  const going = useAfter(chose, 1100, live)
  const arrived = useAfter(chose, 2300, live)
  const kept = at >= 3
  const opt = (on) => ({ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(16px) scale(.94)', transition: 'opacity .45s ease, transform .55s cubic-bezier(.3,1.4,.5,1)' })
  return (
    <div className="s2" style={page(MIST, TEXT, { gap: 18, padding: '44px 72px 50px', justifyContent: 'center' })}>
      <Trail k={1} />
      <Top eyp="f1.ey" ey="What we tried · 1 of 4" hp="f1.h2" h="Would people even want it?" size={46} />
      <div className="s2-rise s2-d2" style={{ display: 'flex', alignItems: 'stretch' }}>
        <div style={{ ...paperCard, borderRadius: 22, flex: 1.9, padding: '18px 24px 0', display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden' }}>
          <span style={mono(BLUE, 13)}><T p="f1.t1b">Five people · pick one</T></span>
          <div style={{ display: 'flex', alignItems: 'stretch', gap: 14 }}>
            <div style={{ flex: 1, borderRadius: 18, background: '#F3F5F8', padding: '14px 16px 14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', ...opt(shown >= 1), opacity: shown >= 1 ? (arrived ? 0.45 : 1) : 0 }}>
              <div style={{ height: 84, display: 'grid', placeItems: 'center' }}><Pack c={arrived ? '#9AA3B2' : KPB} w={108} /></div>
              <span style={{ ...big(23, arrived ? MUTE : NAVY), lineHeight: 1.16, transition: 'color .5s ease' }}><T p="f1.a2">{'A fixed bundle,\npicked for them'}</T></span>
            </div>
            <span style={{ ...mono(MUTE, 14), alignSelf: 'center', opacity: shown >= 2 ? 1 : 0, transition: 'opacity .4s ease' }}>or</span>
            <div style={{ flex: 1, borderRadius: 18, background: arrived ? TINT : '#F3F5F8', boxShadow: `inset 0 0 0 3px ${arrived ? KPB : 'transparent'}`, padding: '14px 16px 14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', ...opt(shown >= 2), transition: 'opacity .45s ease, transform .55s cubic-bezier(.3,1.4,.5,1), box-shadow .5s ease, background .5s ease' }}>
              <div style={{ height: 84, display: 'grid', placeItems: 'center' }}>
                <Ring size={84} sw={9} color={KPB} track={RULE}><span style={{ fontSize: 32, fontWeight: 800, color: NAVY, lineHeight: 1 }}>$</span></Ring>
              </div>
              <span style={{ ...big(23, NAVY), lineHeight: 1.16 }}><T p="f1.b2">{'A flexible allowance,\nspent their way'}</T></span>
            </div>
          </div>
          {/* the five: they wait in the middle, point, and walk to what they chose */}
          <div aria-hidden="true" style={{ position: 'relative', height: 150 }}>
            <div style={{ position: 'absolute', bottom: 0, left: going ? '74%' : '50%', transform: `translateX(${inRoom ? '-50%' : '-260%'})`, display: 'flex', alignItems: 'flex-end', gap: 0, transition: 'left 1.2s cubic-bezier(.4,0,.2,1), transform 1.4s cubic-bezier(.2,.5,.3,1)' }}>
              {FIVE.map((w, i) => (
                <Person key={i} who={w} h={144} delay={i * 0.4} look={chose ? 1 : 0} walking={live && ((inRoom && !walkedIn) || (going && !arrived))} raise={chose ? 'r' : undefined} mood={arrived ? 'happy' : 'calm'} style={{ margin: '0 -22px' }} />
              ))}
            </div>
            <Pop on={arrived} style={{ position: 'absolute', left: '36%', bottom: 44, marginLeft: -90 }}>
              <span style={count(52, BLUE)}><T p="f1.n">5 of 5</T></span>
            </Pop>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'stretch', flex: 1, opacity: kept ? 1 : 0, transform: kept ? 'none' : 'translateX(-18px)', transition: 'opacity .5s ease, transform .5s ease' }}>
          <Onward />
          <div style={{ flex: 1, background: NAVY, borderRadius: 22, padding: '22px 26px 24px', display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center' }}>
            <span style={mono(SKY, 13)}><T p="f1.kl">What we kept</T></span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ width: 62, height: 62, borderRadius: '50%', background: SKY, display: 'grid', placeItems: 'center', flex: 'none' }}>
                <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke={NAVY} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" d="M5 12.6l4.4 4.4L19 7.4" /></svg>
              </span>
              <span style={{ ...big(38, '#FFFFFF'), lineHeight: 1.08 }}><T p="f1.k2">{'The flexible\nallowance'}</T></span>
            </div>
            <span style={{ ...mono(FOG, 11.5), lineHeight: 1.5, borderTop: `1px solid ${LINE}`, paddingTop: 12, marginTop: 4 }}><T p="f1.foot2">Small test · clear answer</T></span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* 9 · Step two: what goes in it? Two live charts. Round 1 and round 2 sit
   side by side and are never added together. Dental and vision are crossed
   out where they stood: wanted, and usually sold as plans of their own. */
const TAKEN_OUT = ['dental', 'vision']
function Bars({ rows, nameOf, dark, mark = 0, out = [], show = true }) {
  const ink = dark ? '#FFFFFF' : TEXT
  const soft = dark ? FOG : MUTE
  return rows.map((b, i) => {
    const gone = out.includes(b.id)
    const lead = !gone && i < mark
    return (
      <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '2px 0' }}>
        <span style={{ width: 216, flex: 'none', fontSize: 18, fontWeight: lead || gone ? 700 : 500, color: gone ? FLAME_D : lead ? ink : soft, textDecoration: gone ? 'line-through' : 'none', whiteSpace: 'nowrap', transition: 'color .5s ease' }}>{nameOf(b.id)}</span>
        <span style={{ flex: 1, height: 22, background: dark ? NAVY2 : '#E3EAF1', borderRadius: 999, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 999, width: show ? `${b.mean * 100}%` : '0%', background: gone ? '#F3B596' : dark ? (lead ? SKY : '#5F93C2') : KPB, transition: `width .9s cubic-bezier(.3,.8,.3,1) ${i * 0.12}s, background .5s ease` }} />
          <span style={{ position: 'absolute', left: '50%', top: -4, bottom: -4, borderLeft: `2px dashed ${dark ? FOG : '#8E9AAD'}` }} />
        </span>
        <span style={{ ...num(17.5, gone ? FLAME_D : lead ? SKY : soft), width: 48, flex: 'none', textAlign: 'right', letterSpacing: 0 }}>{Math.round(b.mean * 100)}%</span>
      </div>
    )
  })
}
/* `at` 0: round one, bars growing. 1: dental and vision are struck out.
   2: round two. 3: the three we kept. */
function Picks({ at = 3, live = false }) {
  const { r1, r2 } = P.useProof()
  const grown = useBeat(500, live)
  const struck = at >= 1
  const second = at >= 2
  const kept = at >= 3
  const kLit = useStagger(kept, 3, 700, live)
  return (
    <div className="s2" style={page(MIST, TEXT, { gap: 16, padding: '46px 72px' })}>
      <Trail k={2} />
      <Top eyp="pk.ey" ey="What we tried · 2 of 4" hp="pk.h2" h="What goes in it? We let people choose." size={41} />
      <div className="s2-rise s2-d2" style={{ display: 'flex', flex: 1, minHeight: 0, alignItems: 'stretch' }}>
        <div style={{ ...paperCard, borderRadius: 20, flex: 1, padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 11, justifyContent: 'center' }}>
          <span style={mono(BLUE, 13)}>Choice survey · round 1 · {r1.n} aged 18 to 30 · live</span>
          {r1.n === 0
            ? <p style={{ fontSize: 20, color: TEXT, margin: 0 }}>Round 1 is loading.</p>
            : <Bars rows={r1.benefits} nameOf={(id) => BENEFIT_BY_ID[id]?.name || id} out={struck ? TAKEN_OUT : []} show={grown} />}
          <p style={{ fontSize: 19, lineHeight: 1.36, color: TEXT, margin: '8px 0 0', fontWeight: 500, opacity: struck ? 1 : 0, transition: 'opacity .5s ease .3s' }}>
            <T p="pk.out2" b={FLAME_D}>**Dental and vision:** usually plans of their own. Taken out.</T>
          </p>
        </div>
        <span style={{ display: 'flex', opacity: second ? 1 : 0, transition: 'opacity .4s ease' }}><Onward /></span>
        <div style={{ flex: 1.04, background: NAVY, borderRadius: 20, padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center', opacity: second ? 1 : 0, transform: second ? 'none' : 'translateX(-22px)', transition: 'opacity .5s ease, transform .5s ease' }}>
          <span style={mono(SKY, 13)}>Choice survey · round 2, without them · {r2.n} aged 18 to 30 · live</span>
          {r2.n === 0
            ? <p style={{ fontSize: 20, color: '#FFFFFF', margin: 0 }}>Round 2 is collecting.</p>
            : <Bars rows={r2.benefits} nameOf={(id) => R2_BY_ID[id]?.name || id} dark mark={2} show={second} />}
          <span style={{ fontSize: 13.5, lineHeight: 1.4, color: FOG, marginTop: 4 }}><T p="ch.cap2">How often each benefit was in the picked package. Dashed line: an even split. Small sample: a direction, not a ranking.</T></span>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', paddingLeft: 10, opacity: kept ? 1 : 0, transition: 'opacity .4s ease' }}>
        <span style={mono(BLUE)}><T p="pk.rl">What we kept</T></span>
        {/* Everyday health is the lead idea, so it is listed first. */}
        <span style={{ transform: kLit >= 1 ? 'none' : 'scale(.6)', opacity: kLit >= 1 ? 1 : 0, transition: 'opacity .3s ease, transform .45s cubic-bezier(.3,1.5,.5,1)', background: NAVY, color: SKY, borderRadius: 999, padding: '9px 20px', fontSize: 19, fontWeight: 700 }}><T p="ch.c1">Everyday health · in no plan we reviewed</T></span>
        <span style={{ transform: kLit >= 2 ? 'none' : 'scale(.6)', opacity: kLit >= 2 ? 1 : 0, transition: 'opacity .3s ease, transform .45s cubic-bezier(.3,1.5,.5,1)', background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '9px 20px', fontSize: 19, fontWeight: 700 }}><T p="ch.c2">Mental wellbeing</T></span>
        <span style={{ transform: kLit >= 3 ? 'none' : 'scale(.6)', opacity: kLit >= 3 ? 1 : 0, transition: 'opacity .3s ease, transform .45s cubic-bezier(.3,1.5,.5,1)', background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '9px 20px', fontSize: 19, fontWeight: 700 }}><T p="ch.c3">Physical wellbeing</T></span>
      </div>
    </div>
  )
}

/* 10 · Step three: could people find it on their own? Somebody with a
   magnifying glass looks all over our first flyer and cannot find the button,
   because it sat below the bottom of the screen. One click: the rebuilt flyer,
   and she finds it. The count is everyone who has finished it since, alone,
   from a link, read live. */
function Flyer({ at = 1 }) {
  const n = M.useFinished()
  const fixed = at >= 1
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { padding: '44px 72px 0' })}>
      <Trail k={3} dark />
      <span className="s2-rise" style={mono(SKY)}><T p="fl.ey">What we tried · 3 of 4</T></span>
      <h2 className="s2-rise s2-d1" style={{ ...big(44, '#FFFFFF'), marginTop: 12 }}><T p="fl.h2">Could people find it on their own?</T></h2>

      <div className="s2-rise s2-d2" style={{ position: 'absolute', left: 84, top: 166, width: 700 }}>
        <div style={{ borderRadius: fixed ? 14 : '14px 14px 0 0', overflow: 'hidden', background: '#FFFFFF', boxShadow: '0 22px 60px rgba(0,0,0,.45)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', background: '#E9EBEE', height: 30, boxSizing: 'border-box' }}>
            {[0, 1, 2].map((i) => <span key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: '#C3C8D1' }} />)}
            <span style={{ marginLeft: 8, fontSize: 12.5, fontWeight: 600, color: MUTE }}>{fixed ? 'The rebuilt flyer' : 'Our first flyer, as it opened on a laptop'}</span>
          </div>
          <div style={{ position: 'relative', aspectRatio: '16 / 9' }}>
            <img src="/final/flyer-v1.png" alt="The first version of the flyer" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: fixed ? 0 : 1, transition: 'opacity .6s ease' }} />
            <img src="/final/flyer-v2.png" alt="The rebuilt flyer, with its button in view" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: fixed ? 1 : 0, transition: 'opacity .6s ease' }} />
          </div>
        </div>
        {/* what sat below the bottom of the screen */}
        <div style={{ height: 60, boxSizing: 'border-box', border: `3px dashed ${FLAME}`, borderTop: 0, borderRadius: '0 0 14px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px 0 150px', opacity: fixed ? 0 : 1, transition: 'opacity .4s ease' }}>
          <span style={{ fontSize: 17, fontWeight: 700, color: '#FFD9C2' }}><T p="fl.below3">The button: down here, and no arrow on it</T></span>
          <span aria-hidden="true" style={{ background: '#1B3A8C', color: '#FFFFFF', borderRadius: 999, padding: '7px 16px', fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', opacity: 0.8 }}>See what is included</span>
        </div>
        {/* where the button is on the rebuilt flyer, ringed, and the same button drawn large so the room can read it */}
        <span aria-hidden="true" className={fixed ? 's2-ping' : undefined} style={{ position: 'absolute', left: 455, top: 345, width: 110, height: 33, boxSizing: 'border-box', borderRadius: 999, border: '3px solid #FEC941', opacity: fixed ? 1 : 0, transition: 'opacity .4s ease .9s' }} />
        <Pop on={fixed} delay={fixed ? 1.1 : 0} style={{ position: 'absolute', left: 262, top: 262, transformOrigin: '76% 100%' }}>
          <div aria-hidden="true" style={{ position: 'relative', background: '#1B3A8C', color: '#FFFFFF', borderRadius: 999, padding: '13px 30px 14px', fontSize: 24, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 0 0 4px #FEC941, 0 14px 34px rgba(0,0,0,.4)' }}>
            <span style={{ position: 'absolute', left: 238, bottom: -12, width: 22, height: 22, background: '#1B3A8C', transform: 'rotate(45deg)', boxShadow: '4px 4px 0 0 #FEC941' }} />
            <span style={{ position: 'relative' }}>See what is included →</span>
          </div>
        </Pop>
        {/* the person looking for it: she ends up beside the button, not on it */}
        <div aria-hidden="true" style={{ position: 'absolute', left: fixed ? 562 : 70, top: fixed ? 310 : 262, transition: 'left 1.1s cubic-bezier(.3,.8,.3,1), top 1.1s cubic-bezier(.3,.8,.3,1)' }}>
          <div className={fixed ? undefined : 's2-search'} style={{ position: 'relative' }}>
            <Person who="tester" h={190} holdL="glass" l={100} raise={fixed ? 'r' : undefined} wave mood={fixed ? 'happy' : 'worried'} walking={!fixed} look={fixed ? -1 : 0} />
            <span style={{ position: 'absolute', left: 104, top: -24, width: 44, height: 44, borderRadius: '50%', background: fixed ? SKY : '#FFFFFF', color: fixed ? NAVY : FLAME_D, display: 'grid', placeItems: 'center', fontSize: 28, fontWeight: 800, boxShadow: '0 6px 16px rgba(0,0,0,.3)', transition: 'background .4s ease' }}>
              {fixed ? <svg width="24" height="24" viewBox="0 0 24 24"><path fill="none" stroke={NAVY} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" d="M5 12.6l4.4 4.4L19 7.4" /></svg> : '?'}
            </span>
          </div>
        </div>
      </div>

      <div className="s2-rise s2-d3" style={{ position: 'absolute', left: 828, top: 172, width: 380, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ opacity: fixed ? 0.5 : 1, transition: 'opacity .5s ease' }}>
          <span style={mono(SKY, 13)}><T p="fl.l1">What happened</T></span>
          <p style={{ ...big(29, '#FFFFFF'), lineHeight: 1.16, marginTop: 8 }}><T p="fl.t1c">{'Below the screen.\nNo arrow to say “click me”.'}</T></p>
        </div>
        <Rev on={fixed}>
          <span style={mono(SKY, 13)}><T p="fl.l2">What we changed</T></span>
          <p style={{ ...big(29, '#FFFFFF'), lineHeight: 1.16, marginTop: 8 }}><T p="fl.t2c">{'On the first screen,\nwith an arrow. Within the week.'}</T></p>
        </Rev>
        <Rev on={fixed} style={{ display: 'flex', alignItems: 'center', gap: 18, borderTop: `2px solid ${LINE}`, paddingTop: 18 }}>
          <Ring size={138} sw={12}>
            <span style={num(52, '#FFFFFF')}>{dash(n)}</span>
          </Ring>
          <p style={{ fontSize: 21, lineHeight: 1.32, color: '#DCE9F4', margin: 0, fontWeight: 500 }}><T p="fl.t3b" b="#FFFFFF">{'**finished it on their own** since, from a link'}</T></p>
        </Rev>
      </div>
    </div>
  )
}

/* 11 · Step four, and the one not yet tested: how it reaches Jordan. Three
   moments on one line, each drawn as the thing a person would actually see:
   a form, a message, a birthday. Shaped by what our partners said on Dec 3.
   The quote is the real interview's. */
const slip = { background: CARD, borderRadius: 14, boxShadow: '0 8px 22px rgba(0,59,113,.16)' }
const Box = ({ on }) => (
  <span aria-hidden="true" style={{ width: 26, height: 26, borderRadius: 7, background: on ? KPB : '#FFFFFF', border: `2.5px solid ${on ? KPB : '#9AA3B2'}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', flex: 'none' }}>
    {on && <svg width="16" height="16" viewBox="0 0 24 24">{tick}</svg>}
  </span>
)
const PlanCard = ({ c, p, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
    <span aria-hidden="true" style={{ width: 80, height: 56, borderRadius: 9, background: '#FFFFFF', border: `2px solid ${c}`, boxSizing: 'border-box', overflow: 'hidden', display: 'block', boxShadow: '0 6px 16px rgba(0,59,113,.14)' }}>
      <span style={{ display: 'block', height: 16, background: c }} />
      <span style={{ display: 'block', height: 5, width: 44, borderRadius: 3, background: '#C9CED8', margin: '10px 0 0 10px' }} />
      <span style={{ display: 'block', height: 5, width: 30, borderRadius: 3, background: '#C9CED8', margin: '7px 0 0 10px' }} />
    </span>
    <span style={{ fontSize: 13.5, fontWeight: 700, color: c === KPB ? NAVY : MUTE, whiteSpace: 'nowrap' }}><T p={p}>{children}</T></span>
  </div>
)
// Each picture finishes its own small action when its moment is reached.
const PICS = [
  // The subscriber ticks one more box on the form they are already filling in.
  (lit) => (
    <>
      <div style={{ position: 'absolute', left: -8, bottom: 0 }}><Person who="mom" h={196} look={1} r={52} /></div>
      <div style={{ ...slip, position: 'absolute', left: 150, top: 26, width: 190, padding: '24px 16px 16px', display: 'flex', flexDirection: 'column', gap: 11 }}>
        <span aria-hidden="true" style={{ position: 'absolute', left: '50%', top: -9, width: 58, height: 20, marginLeft: -29, borderRadius: 7, background: '#677083' }} />
        <span style={{ ...mono(MUTE, 11.5) }}><T p="mo.f0">Enrollment form</T></span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Box on /><span style={{ fontSize: 17, fontWeight: 600, color: MUTE }}><T p="mo.f1">Health plan</T></span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: lit ? TINT : 'transparent', borderRadius: 10, padding: '8px 8px', margin: '0 -8px', transition: 'background .4s ease .7s' }}><Box on={lit} /><span style={{ fontSize: 17, fontWeight: 800, color: NAVY, lineHeight: 1.15 }}><T p="mo.f2">Wellbeing allowance</T></span></div>
      </div>
    </>
  ),
  // Later in the year, the household gets a message.
  (lit) => (
    <>
      <div style={{ position: 'absolute', left: -14, bottom: 0 }}><Person who="mom" h={172} look={1} /></div>
      <div style={{ position: 'absolute', left: 62, bottom: 0 }}><Person who="jordan" h={172} look={1} /></div>
      <div style={{ position: 'absolute', left: 196, top: 22, width: 150, height: 240, borderRadius: 24, background: '#14161D', padding: 8, boxSizing: 'border-box' }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 17, background: '#DCEBF5', padding: '26px 8px 0', boxSizing: 'border-box', overflow: 'hidden' }}>
          <div className={lit ? 's2-buzz' : undefined} style={{ ...slip, borderRadius: 12, padding: '10px 10px 11px', display: 'flex', flexDirection: 'column', gap: 7, opacity: lit ? 1 : 0, transform: lit ? 'none' : 'translateY(-70px)', transition: 'transform .6s cubic-bezier(.3,1.4,.5,1) .4s, opacity .3s ease .4s' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{ width: 24, height: 24, borderRadius: '50%', background: KPB, display: 'grid', placeItems: 'center', flex: 'none' }}>
                <svg width="14" height="14" viewBox="0 0 24 24"><path fill="#FFFFFF" d="M12 3a6 6 0 0 0-6 6v4.2L4.3 16.6c-.4.7.1 1.4.9 1.4h13.6c.8 0 1.3-.7.9-1.4L18 13.2V9a6 6 0 0 0-6-6zM9.6 19.6a2.5 2.5 0 0 0 4.8 0z" /></svg>
              </span>
              <span style={{ fontSize: 12.5, fontWeight: 800, color: NAVY, lineHeight: 1.15 }}><T p="mo.m1">New for Jordan</T></span>
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: TEXT, lineHeight: 1.25 }}><T p="mo.m2">Add a wellbeing allowance?</T></span>
            <span style={{ alignSelf: 'flex-start', background: KPB, color: '#FFFFFF', borderRadius: 999, padding: '4px 14px', fontSize: 12.5, fontWeight: 800 }}><T p="mo.m3">Add it</T></span>
          </div>
        </div>
      </div>
    </>
  ),
  // At 26 he moves to his own plan, and what is left goes with him.
  (lit) => (
    <>
      <div style={{ position: 'absolute', left: -22, bottom: 0 }}><Person who="jordan" h={190} look={1} /></div>
      <span style={{ position: 'absolute', left: 84, top: 10, width: 52, height: 52, borderRadius: '50%', background: '#FEC941', color: TEXT, display: 'grid', placeItems: 'center', fontSize: 23, fontWeight: 800, boxShadow: '0 6px 14px rgba(0,59,113,.2)' }}><T p="mo.age">26</T></span>
      <div style={{ position: 'absolute', left: 128, top: 60, right: 8, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <PlanCard c="#9AA3B2" p="mo.p1">Parent’s plan</PlanCard>
        <svg width="40" height="18" viewBox="0 0 40 18" style={{ marginTop: 22 }}><path fill="none" stroke={KPB} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" d="M3 9h32M28 3l7 6-7 6" /></svg>
        <PlanCard c={KPB} p="mo.p2">His own plan</PlanCard>
      </div>
      {/* the balance: over the parent's plan, then over his own */}
      <div style={{ position: 'absolute', left: 146, top: 6, transform: lit ? 'translateX(148px)' : 'none', transition: 'transform 1.1s cubic-bezier(.4,0,.2,1) .5s' }}>
        <Ring size={46} sw={6} color={KPB} track={RULE}><span style={{ fontSize: 17, fontWeight: 800, color: NAVY, lineHeight: 1 }}>$</span></Ring>
      </div>
    </>
  ),
]
const MOMENTS = [
  ['1', 'Open enrollment', 'The subscriber adds it', NAVY],
  ['2', 'After enrollment', 'Offered to the household', KPB],
  ['3', 'At 26', 'The balance rolls over', '#B07C00'],
]
/* `at` 0: the question. 1, 2, 3: one moment per press, each finishing its own
   small action as it arrives. 4: Jordan's words. */
const STOPS_X = [202, 589, 976]
function Moments({ at = 4, live = false }) {
  const lit = Math.min(3, at)
  // Jordan walks the line under the three moments and stops at each.
  const [moving, setMoving] = useState(false)
  useEffect(() => {
    if (!live || lit < 1) { setMoving(false); return undefined }
    setMoving(true)
    const t = setTimeout(() => setMoving(false), 1200)
    return () => clearTimeout(t)
  }, [live, lit])
  const jx = lit < 1 ? -160 : STOPS_X[lit - 1]
  return (
    <div className="s2" style={page(MIST, TEXT, { gap: 24, padding: '40px 72px 0' })}>
      <Trail k={4} />
      <Top eyp="mo.ey2" ey="What we would try next · 4 of 4 · not yet tested" hp="rc.h2" h="Three moments to offer it." size={48} />
      <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 26, alignItems: 'stretch' }}>
        {MOMENTS.map(([n, lab, h, c], i) => {
          const on = lit > i
          return (
            <div key={n} style={{ flex: 1, background: CARD, borderRadius: 22, overflow: 'hidden', boxShadow: on ? '0 14px 36px rgba(0,59,113,.18)' : '0 4px 12px rgba(0,59,113,.06)', borderTop: `8px solid ${on ? c : '#C9CFD9'}`, opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(26px) scale(.94)', transition: 'opacity .45s ease, transform .6s cubic-bezier(.3,1.4,.5,1)' }}>
              <div aria-hidden="true" style={{ height: 206, background: TINT, position: 'relative', overflow: 'hidden' }}>{PICS[i](on)}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px 20px' }}>
                <span style={{ width: 52, height: 52, borderRadius: '50%', background: on ? c : '#9AA3B2', color: '#FFFFFF', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 500, flex: 'none', transition: 'background .5s ease' }}>{n}</span>
                <div>
                  <p style={{ ...big(29, NAVY), lineHeight: 1.1 }}><T p={`rc.m${n}`}>{lab}</T></p>
                  <p style={{ fontSize: 19.5, fontWeight: 500, lineHeight: 1.2, color: MUTE, margin: '4px 0 0' }}><T p={`rc.s${n}`}>{h}</T></p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {/* the line he walks, with a stop under each moment */}
      <div aria-hidden="true" style={{ position: 'absolute', left: 72, right: 72, top: 648, height: 6, borderRadius: 3, background: '#C9D6E2' }}>
        <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 3, background: KPB, width: lit < 1 ? 0 : STOPS_X[lit - 1] - 72 + 50, transition: 'width 1.2s cubic-bezier(.4,0,.2,1)' }} />
        {STOPS_X.map((x, i) => (
          <span key={x} style={{ position: 'absolute', left: x - 72 + 38, top: -9, width: 24, height: 24, borderRadius: '50%', background: lit > i ? MOMENTS[i][3] : '#C9D6E2', boxShadow: `0 0 0 5px ${MIST}`, transition: 'background .4s ease .9s' }} />
        ))}
      </div>
      <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 524, transform: `translateX(${jx}px)`, transition: 'transform 1.2s cubic-bezier(.4,0,.2,1)' }}>
        <Person who="jordan" h={132} look={1} mood="happy" walking={moving} raise={lit === 3 && !moving ? 'r' : undefined} wave shadow={false} />
        {/* by the last stop he is 26 */}
        <span style={{ position: 'absolute', left: 78, top: -6, width: 34, height: 34, borderRadius: '50%', background: '#FEC941', color: TEXT, display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 800, boxShadow: '0 4px 10px rgba(0,59,113,.2)', opacity: lit === 3 && !moving ? 1 : 0, transform: lit === 3 && !moving ? 'none' : 'scale(.4)', transition: 'opacity .3s ease, transform .4s cubic-bezier(.3,1.5,.5,1)' }}>26</span>
      </div>
      <div style={{ position: 'absolute', right: 320, top: 548, opacity: at >= 4 ? 1 : 0, transform: at >= 4 ? 'none' : 'translateX(14px)', transition: 'opacity .5s ease, transform .5s ease' }}>
        <div style={{ position: 'relative', background: NAVY, borderRadius: 22, padding: '12px 26px 12px', boxShadow: '0 12px 34px rgba(0,59,113,.2)' }}>
          <span aria-hidden="true" style={{ position: 'absolute', right: -8, top: '50%', width: 22, height: 22, marginTop: -11, background: NAVY, transform: 'rotate(45deg)', borderRadius: 4 }} />
          <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 24, fontWeight: 500, lineHeight: 1.2, color: '#FFFFFF', margin: 0, position: 'relative', whiteSpace: 'nowrap' }}>
            <T p="rc.q2">“…if money isn’t used here, it can roll over to the next.”</T>
          </p>
          <span style={{ ...mono(FOG, 11.5), display: 'block', marginTop: 5, position: 'relative' }}><T p="rc.qw3">From one of our interviews</T></span>
        </div>
      </div>
    </div>
  )
}

/* 7 · The research site, shown as a guided demo. One press of Next per part
   of the script, and inside each part the slide drives the site itself: a
   pointer goes to the tab and presses it, pages scroll, the flyer is clicked
   through into the survey and the survey is answered, and short yellow labels
   name what is on screen. The flyer and survey run as a quiet test, so nothing
   is recorded. Everything stops the moment someone scrolls or clicks by hand.
     0  the site, live            3  the results overview
     1  interviews                4  the market review
     2  the flyer and the survey  5  it stays with our partner */
const VIEWS = {
  sets: '/interviews/sets?frame=1',
  log: '/interviews/log?embed=1',
  // the page the flyer opens: it carries the offer and the way into the survey
  flyer: '/plan?test=1&quiet=1',
  findings: '/findings?embed=1',
  market: '/market?embed=1',
}
const SITE_TABS = ['Interviews', 'Flyer and choice survey', 'Live results', 'Market review']
const CHAPTERS = [
  ['We listened', 'Interviews, with a question set for each kind of conversation.', <path d="M20 14.5a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z" />],
  ['We tested', 'A flyer, then a choice survey: two packages, ten times.', <path d="M4 5h6.5v14H4zM13.5 5H20v14h-6.5zM15.3 12.3l1.3 1.4 2.2-2.7" />],
  ['We read the results', 'Every benefit, across every source.', <path d="M5 19v-7M12 19V5M19 19v-10" />],
  ['We checked the market', 'What is already out there.', <path d="M4 5h16v14H4zM4 10h16M9.5 5v14M14.8 5v14" />],
]
// Where each step rests: which page shows, and which tab is lit.
const SITE_REST = [['sets', 0], ['log', 0], ['flyer', 1], ['findings', 2], ['market', 3], ['market', -1]]
// The last step lays the four parts of the site out as a wall of small live
// screens, in this order, with the closing line under them.
const WALL = [['log', 'Interviews'], ['flyer', 'Flyer and choice survey'], ['findings', 'Live results'], ['market', 'Market review']]
const WALL_SCALE = 0.315
// The market review is toured a section at a time, then comes back to rest on
// the national table. The sections about price are left out of the tour.
const TOUR = [['opportunity', 'Where the gaps are'], ['national', 'What national plans offer'], ['california', 'What California plans offer'], ['works', 'What is already working']]
const TOUR_END = 'national'
const SCALE = 0.66
function useSiteDemo(at, live, refs) {
  const [view, setView] = useState(SITE_REST[at][0])
  const [tab, setTab] = useState(SITE_REST[at][1])
  const [tips, setTips] = useState([])
  const [ring, setRing] = useState(null)
  const [cur, setCur] = useState({ x: 560, y: 380, show: false, down: false, ms: 700 })
  useEffect(() => {
    setTips([]); setRing(null)
    // Off the live slide, and on the steps with no tab to press, show the
    // step's page at once. Otherwise the page before stays up until the
    // pointer has pressed the tab.
    if (!live || at <= 1 || at >= 5) { setView(SITE_REST[at][0]); setTab(SITE_REST[at][1]) }
    if (at === 1) setView('sets')
    if (!live) return undefined
    let stop = false, raf = 0
    const timers = []
    const listened = []
    // A wait that simply never comes back once the step has been left.
    const wait = (ms) => new Promise((res) => timers.push(setTimeout(() => { if (!stop) res() }, ms)))
    const frame = (k) => refs.frames.current[k]
    const doc = (k) => { try { return frame(k)?.contentDocument || null } catch { return null } }
    const scroller = (k) => doc(k)?.scrollingElement || null
    const byHand = () => { stop = true; setCur((c) => ({ ...c, show: false })) }
    const listen = (k) => { try { const w = frame(k).contentWindow; w.addEventListener('wheel', byHand, { passive: true }); w.addEventListener('pointerdown', byHand); listened.push(w) } catch { /* not reachable */ } }
    const find = async (k, sel, n = 0, ms = 9000) => {
      for (let t = 0; t < ms; t += 150) {
        const e = doc(k)?.querySelectorAll(sel)?.[n]
        if (e) return e
        await wait(150)
      }
      return null
    }
    const glide = (k, to, ms, ease) => new Promise((done) => {
      const e = scroller(k)
      if (!e) { done(); return }
      const from = e.scrollTop, t0 = performance.now()
      const tick = (t) => {
        if (stop) return
        const f = Math.min(1, (t - t0) / ms)
        e.scrollTop = from + (to - from) * (ease ? f * f * (3 - 2 * f) : f)
        if (f < 1) raf = requestAnimationFrame(tick); else done()
      }
      raf = requestAnimationFrame(tick)
    })
    const move = async (x, y, ms = 700) => { setCur({ x, y, show: true, down: false, ms }); await wait(ms + 20) }
    const press = async (ms = 230) => { setCur((c) => ({ ...c, down: true })); await wait(ms); setCur((c) => ({ ...c, down: false })); await wait(80) }
    const clickTab = async (i) => {
      const t = refs.tabs.current[i]
      if (t) { await move(t.offsetLeft + t.offsetWidth / 2, t.offsetTop + t.offsetHeight / 2 + 4); await press() }
      setTab(i)
    }
    // Where something inside a page sits on the browser card.
    const spot = (el) => {
      const r = el.getBoundingClientRect()
      const top = refs.body.current?.offsetTop || 0
      return [r.left * SCALE + (r.width * SCALE) / 2, top + (r.top + r.height / 2) * SCALE]
    }
    // `pace`: 'slow' lingers on the button before and after pressing it, so the
    // room sees what was clicked; 'quick' is for the ten answers.
    const clickIn = async (k, sel, n = 0, pace = 'slow') => {
      const el = await find(k, sel, n)
      if (!el) return false
      const fast = pace === 'fast'
      const quick = fast || pace === 'quick'
      // Bring it to the middle of its own page. Not scrollIntoView: that also
      // scrolls the slide around the page, and drags hidden parts into view.
      const sc = scroller(k)
      if (sc) {
        const r0 = el.getBoundingClientRect()
        sc.scrollTop = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, r0.top + sc.scrollTop - sc.clientHeight / 2 + r0.height / 2))
      }
      if (refs.body.current) refs.body.current.scrollTop = 0
      await wait(quick ? 40 : 150)
      const [x, y] = spot(el)
      await move(x, y, fast ? 230 : quick ? 380 : 750)
      if (!quick) await wait(400)
      await press(fast ? 110 : quick ? 170 : 340)
      if (!quick) await wait(220)
      el.click()
      return true
    }
    const tip = (...list) => setTips(list.map(([text, x, y, tail = 'down']) => ({ text, x, y, tail })))
    const ready = async (k) => {
      for (let n = 0; n < 60; n++) {
        const e = scroller(k)
        if (e && e.scrollHeight > 200) break
        await wait(200)
      }
      listen(k)
    }
    const script = [
      async () => {
        await wait(900)
        tip(['Live. Behind every number today.', 560, 96, 'up'])
      },
      async () => {
        setView('sets')
        await ready('sets')
        await wait(500)
        tip(['A question set for each kind of conversation', 400, 250])
        await wait(2400)
        setTips([])
        await ready('log')
        const e = scroller('log')
        if (e) e.scrollTop = 0
        setView('log')
        await wait(700)
        tip(['Everything we heard, logged here', 520, 150])
        const max = e ? e.scrollHeight - e.clientHeight : 0
        await wait(900)
        await glide('log', max, Math.max(9000, Math.min(24000, (max / 95) * 1000)))
      },
      async () => {
        // a fresh flyer every time this step starts
        try { frame('flyer').contentWindow.location.replace(VIEWS.flyer) } catch { /* not reachable */ }
        await clickTab(1)
        setView('flyer')
        const link = await find('flyer', 'a[href*="/packages"]')
        listen('flyer')
        const top0 = scroller('flyer')
        if (top0) top0.scrollTop = 0
        await wait(600)
        const low = (refs.body.current?.offsetTop || 0) + (refs.body.current?.offsetHeight || 560) - 58
        tip(['Sent out with nobody there to explain it', 400, 150])
        await wait(2600)
        setTips([])
        // down to the way into the survey, then one unhurried click
        if (link && top0) {
          const y = Math.max(0, Math.min(top0.scrollHeight - top0.clientHeight, link.getBoundingClientRect().top + top0.scrollTop - top0.clientHeight / 2))
          await glide('flyer', y, 1300, true)
        }
        tip(['One click, into the choice survey', 400, low, 'none'])
        await wait(500)
        await clickIn('flyer', 'a[href*="/packages"]')
        await find('flyer', '.pk-start')
        listen('flyer')
        setTips([])
        await wait(450)
        await clickIn('flyer', '.pk-start')
        await wait(300)
        await clickIn('flyer', '.pk-age-btn', 2)
        tip(['Two packages. Pick one. Ten times.', 400, low, 'none'])
        await wait(700)
        for (let n = 0; n < 10; n++) {
          if (doc('flyer')?.querySelector('.pk-done')) break
          await clickIn('flyer', '.pk-grid .pk-card', (n * 7 + 1) % 3 === 0 ? 1 : 0, n < 1 ? 'slow' : n < 2 ? 'quick' : 'fast')
          await wait(n < 1 ? 400 : n < 2 ? 220 : 110)
        }
        await find('flyer', '.pk-done', 0, 5000)
        const e = scroller('flyer')
        if (e) e.scrollTop = 0
        setCur((c) => ({ ...c, show: false }))
        tip(['At the end, they see their own top choice', 400, low, 'none'])
        // a short pause on the top of the result, then down the page at an
        // ordinary reading-scroll speed
        await wait(1000)
        setTips([])
        const end = e ? e.scrollHeight - e.clientHeight : 0
        if (end > 20) await glide('flyer', end, Math.max(1400, Math.min(4000, (end / 420) * 1000)), true)
      },
      async () => {
        await clickTab(2)
        setView('findings')
        await ready('findings')
        setCur((c) => ({ ...c, show: false }))
        await wait(700)
        tip(['Every benefit, lined up across all three', 400, 300])
        await wait(4200)
        setTips([])
        await wait(400)
        // and the one number to remember: everything we heard, added up
        const tile = await find('findings', '.tile:last-child', 0, 3000)
        if (tile) {
          const [x, y] = spot(tile)
          setRing({ x, y, w: tile.getBoundingClientRect().width * SCALE, h: tile.getBoundingClientRect().height * SCALE })
          tip([refs.total ? `${refs.total} responses in all` : 'Every response, added up', Math.min(x, (refs.body.current?.offsetWidth || 800) - 120), y + 62, 'up'])
        }
      },
      async () => {
        await clickTab(3)
        setView('market')
        await ready('market')
        setCur((c) => ({ ...c, show: false }))
        const e = scroller('market')
        if (!e) return
        e.scrollTop = 0
        const topOf = (id) => {
          const n = doc('market').getElementById(id)
          return n ? Math.max(0, Math.min(e.scrollHeight - e.clientHeight, n.getBoundingClientRect().top + e.scrollTop - 18)) : null
        }
        await wait(600)
        for (const [id, label] of [...TOUR, [TOUR_END, 'Ten offerings, side by side']]) {
          const y = topOf(id)
          if (y == null) continue
          setTips([])
          await glide('market', y, 1200, true)
          tip([label, 400, 70, 'none'])
          await wait(2500)
        }
      },
      async () => {
        // each screen back to the part worth seeing
        try { frame('flyer').contentWindow.location.replace(VIEWS.flyer) } catch { /* not reachable */ }
        for (const k of ['log', 'findings']) { const e = scroller(k); if (e) e.scrollTop = 0 }
        await wait(300)
      },
    ]
    script[at]?.()
    return () => {
      stop = true
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      listened.forEach((w) => { try { w.removeEventListener('wheel', byHand); w.removeEventListener('pointerdown', byHand) } catch { /* gone */ } })
    }
  }, [at, live, refs])
  return { view, tab, tips, cur, ring }
}
function Site({ at = 3, live = false }) {
  const { counts } = useFindings()
  const refs = useRef({ frames: { current: {} }, tabs: { current: [] }, body: { current: null } }).current
  refs.total = counts.total
  const { view, tab, tips, cur, ring } = useSiteDemo(at, live, refs)
  const chapter = at === 0 ? -1 : at >= 5 ? 9 : at - 1
  // Each count shows once the site has it. The last is everything added up:
  // interviews, the first survey, and both rounds of the choice test.
  const cells = [
    counts.interviews ? [counts.interviews, 'tl.c1', 'interviews'] : null,
    counts.survey ? [counts.survey, 'tl.c2b', 'first survey'] : null,
    counts.total ? [counts.total, 'tl.c5', 'responses in all'] : null,
  ].filter(Boolean)
  const ease = 'background .35s ease, box-shadow .35s ease, color .35s ease, opacity .35s ease'
  const shown = live ? Object.keys(VIEWS) : [view]
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { flexDirection: 'row', gap: 24, padding: '30px 40px 30px 82px', alignItems: 'stretch' })}>
      <div style={{ flex: 'none', width: 330, display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center' }}>
        <span className="s2-rise" style={mono(SKY)}><T p="tl.ey2">How we tested it</T></span>
        <h2 className="s2-rise s2-d1" style={{ ...big(38, '#FFFFFF'), lineHeight: 1.06 }}><T p="tl.h4">{'Our own\nresearch site.'}</T></h2>
        <div className="s2-rise s2-d2" style={{ display: 'flex', flexDirection: 'column', gap: 4, margin: '4px -12px 0' }}>
          {CHAPTERS.map(([h, d, ico], i) => {
            const on = i === chapter
            const done = chapter > i
            return (
              <div key={h} style={{ display: 'flex', gap: 13, alignItems: 'center', padding: '9px 12px', borderRadius: 14, background: on ? NAVY2 : 'transparent', boxShadow: `inset 0 0 0 1.5px ${on ? SKY : 'transparent'}`, opacity: on || done ? 1 : 0.5, transition: ease }}>
                <span aria-hidden="true" style={{ width: 42, height: 42, borderRadius: 11, background: on || done ? SKY : NAVY2, color: on || done ? NAVY : SKY, display: 'grid', placeItems: 'center', flex: 'none', transition: ease }}>
                  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{ico}</svg>
                </span>
                <div>
                  <p style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.16, color: '#FFFFFF', margin: 0 }}><T p={`tl.ch${i}`}>{h}</T></p>
                  <p style={{ fontSize: 14.5, lineHeight: 1.28, color: '#CFE0EF', margin: '2px 0 0', maxHeight: on ? 60 : 0, opacity: on ? 1 : 0, overflow: 'hidden', transition: 'max-height .4s ease, opacity .4s ease' }}><T p={`tl.ce${i}`}>{d}</T></p>
                </div>
              </div>
            )
          })}
        </div>
        {cells.length > 0 && (
          <div className="s2-rise s2-d3" style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 2 }}>
            <span style={mono(SKY, 11.5)}><T p="tl.cl">In it today · counted live</T></span>
            <div style={{ display: 'flex', gap: 7, alignItems: 'stretch' }}>
              {cells.map(([n, p, l]) => (
                <div key={p} style={{ flex: 1, minWidth: 0, background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 12, padding: '8px 10px 9px', boxShadow: p === 'tl.c5' && ring ? '0 0 0 3px #FEC941' : 'none', transition: 'box-shadow .4s ease' }}>
                  <span style={{ ...num(28, p === 'tl.c5' && ring ? '#FEC941' : SKY), display: 'block', whiteSpace: 'nowrap', transition: 'color .4s ease' }}>{n}</span>
                  <span style={{ display: 'block', fontSize: 12, lineHeight: 1.22, fontWeight: 600, color: '#DCE9F4', marginTop: 5 }}><T p={p}>{l}</T></span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div ref={(n) => { refs.card = n }} className="s2-rise s2-d2" style={{ flex: 1, minWidth: 0, position: 'relative', borderRadius: 14, overflow: 'hidden', background: '#FFFFFF', display: 'flex', flexDirection: 'column', boxShadow: '0 22px 60px rgba(0,0,0,.45)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, padding: '8px 12px 0', background: '#DDE1E7' }}>
          <div style={{ display: 'flex', gap: 7, alignSelf: 'center', marginRight: 6, paddingBottom: 8 }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 11, height: 11, borderRadius: '50%', background: '#B4BAC6' }} />)}</div>
          {SITE_TABS.map((name, i) => (
            <span key={name} ref={(n) => { refs.tabs.current[i] = n }} style={{ fontSize: 15, fontWeight: 700, padding: '8px 16px 9px', borderRadius: '10px 10px 0 0', background: i === tab ? '#FFFFFF' : 'transparent', color: i === tab ? NAVY : MUTE, whiteSpace: 'nowrap', transition: 'background .2s ease, color .2s ease' }}><T p={`tl.tc${i}`}>{name}</T></span>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 14px', background: '#FFFFFF', borderBottom: '1px solid #E3E6EB' }}>
          <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, background: '#F1F3F6', borderRadius: 999, padding: '5px 14px', fontFamily: MONO, fontSize: 12.5, color: MUTE, whiteSpace: 'nowrap', overflow: 'hidden' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none' }}><path fill={MUTE} d="M7 10V7a5 5 0 0 1 10 0v3h1.5a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 18.5 21h-13A1.5 1.5 0 0 1 4 19.5v-8A1.5 1.5 0 0 1 5.5 10zm2.4 0h5.2V7a2.6 2.6 0 0 0-5.2 0z" /></svg>
            <T p="tl.url">supplemental-benefits-research.vercel.app</T>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 800, color: '#1F8A4C', whiteSpace: 'nowrap' }}>
            <span className="s2-live" style={{ width: 9, height: 9, borderRadius: '50%', background: '#2BB673', display: 'block' }} />
            <T p="tl.live">Live</T>
          </span>
        </div>
        <div ref={(n) => { refs.body.current = n }} style={{ flex: 1, position: 'relative', overflow: 'hidden', background: at >= 5 ? '#EEF2F6' : '#FFFFFF', transition: 'background .5s ease' }}>
          {shown.map((k) => {
            // On the last step every page becomes a small screen in a wall of four.
            const w = WALL.findIndex(([id]) => id === k)
            const wall = at >= 5
            const tile = wall && w >= 0
            return (
              <iframe key={k} ref={(n) => { refs.frames.current[k] = n }} title={`The research site, live: ${k}`} src={VIEWS[k]} style={{
                position: 'absolute', border: 0, transformOrigin: '0 0', width: `${100 / SCALE}%`,
                left: tile ? (w % 2 ? '50.75%' : '1.5%') : 0,
                top: tile ? (w < 2 ? '2.5%' : '39.5%') : 0,
                height: tile ? `${34.5 / WALL_SCALE}%` : `${100 / SCALE}%`,
                transform: `scale(${tile ? WALL_SCALE : SCALE})`,
                borderRadius: tile ? 40 : 0,
                boxShadow: tile ? '0 0 0 4px #C9D6E2, 0 30px 60px rgba(0,30,70,.25)' : 'none',
                opacity: wall ? (tile ? 1 : 0) : k === view ? 1 : 0,
                pointerEvents: !wall && k === view ? 'auto' : 'none',
                transition: `opacity .4s ease ${tile ? w * 0.22 : 0}s, transform .8s cubic-bezier(.4,0,.2,1) ${tile ? w * 0.22 : 0}s, left .8s cubic-bezier(.4,0,.2,1) ${tile ? w * 0.22 : 0}s, top .8s cubic-bezier(.4,0,.2,1) ${tile ? w * 0.22 : 0}s, height .8s ease`,
              }} />
            )
          })}
          {/* a name on each small screen */}
          {WALL.map(([k, name], w) => (
            <span key={k} aria-hidden="true" style={{ position: 'absolute', left: w % 2 ? 'calc(50.75% + 12px)' : 'calc(1.5% + 12px)', top: w < 2 ? 'calc(2.5% + 12px)' : 'calc(39.5% + 12px)', background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '5px 14px', fontSize: 15, fontWeight: 800, whiteSpace: 'nowrap', opacity: at >= 5 ? 1 : 0, transition: `opacity .4s ease ${at >= 5 ? 0.7 + w * 0.22 : 0}s` }}><T p={`tl.wl${w}`}>{name}</T></span>
          ))}
          {/* the last word, under them: what happens to all of this */}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '23.5%', background: NAVY, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, textAlign: 'center', padding: '0 24px', transform: at >= 5 ? 'none' : 'translateY(100%)', pointerEvents: 'none', transition: `transform .6s cubic-bezier(.3,1.1,.4,1) ${at >= 5 ? 1.7 : 0}s` }}>
            <span style={{ ...big(40, '#FFFFFF'), lineHeight: 1.06 }}><T p="tl.end3" b={SKY}>{'It all stays with **our partner.**'}</T></span>
            <span style={{ fontSize: 19, fontWeight: 600, color: FOG }}><T p="tl.end2">Ready for the next question, or the next age group.</T></span>
          </div>
        </div>
        {/* a ring around the one number to remember */}
        {ring && <span aria-hidden="true" className="s2-ping" style={{ position: 'absolute', left: ring.x - ring.w / 2 - 5, top: ring.y - ring.h / 2 - 5, width: ring.w + 10, height: ring.h + 10, boxSizing: 'border-box', borderRadius: 12, border: '4px solid #FEC941', zIndex: 3, pointerEvents: 'none' }} />}
        {/* labels that name what is on screen */}
        {tips.map((t) => (
          <div key={t.text} className="s2-tip" style={{ position: 'absolute', left: t.x, top: t.y, transform: 'translateX(-50%)', zIndex: 3, pointerEvents: 'none' }}>
            <span style={{ position: 'relative', display: 'block', background: '#FEC941', color: TEXT, borderRadius: 14, padding: '9px 18px 10px', fontSize: 21, fontWeight: 800, lineHeight: 1.15, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(0,20,50,.35)' }}>
              {t.tail !== 'none' && <span aria-hidden="true" style={{ position: 'absolute', left: '50%', [t.tail === 'up' ? 'top' : 'bottom']: -7, width: 16, height: 16, marginLeft: -8, background: '#FEC941', transform: 'rotate(45deg)', borderRadius: 3 }} />}
              <span style={{ position: 'relative' }}>{t.text}</span>
            </span>
          </div>
        ))}
        {/* the pointer */}
        <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, zIndex: 4, pointerEvents: 'none', transform: `translate(${cur.x}px, ${cur.y}px)`, opacity: cur.show ? 1 : 0, transition: `transform ${cur.ms || 700}ms cubic-bezier(.3,.1,.2,1), opacity .3s ease` }}>
          <span style={{ position: 'absolute', left: -22, top: -22, width: 44, height: 44, borderRadius: '50%', background: 'rgba(254,201,65,.55)', boxShadow: '0 0 0 3px #FEC941', transform: cur.down ? 'scale(1)' : 'scale(.2)', opacity: cur.down ? 1 : 0, transition: 'transform .2s ease, opacity .2s ease' }} />
          <svg width="34" height="34" viewBox="0 0 24 24" style={{ position: 'absolute', left: -6, top: -3, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.35))', transform: cur.down ? 'scale(.86)' : 'none', transformOrigin: '20% 10%', transition: 'transform .15s ease' }}><path fill="#0D1C3D" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" d="M5 3l14 8.5-6 1.6 3.4 6.6-2.7 1.4-3.4-6.6L5 19z" /></svg>
        </div>
      </div>
    </div>
  )
}

/* 12 · Back to Jordan: how he is doing a few weeks on, and the friend who
   shows him where the allowance is in his plan. Still our story, and it says
   so. It is where the talk turns from what we learned to what we built. */
const ROSE = '#B83A5E'
const GymBag = ({ style }) => (
  <svg aria-hidden="true" width="170" height="104" viewBox="0 0 170 104" style={style}>
    <ellipse cx="85" cy="98" rx="74" ry="5" fill="#00223F" opacity=".12" />
    {/* two handles, flopped over */}
    <path fill="none" stroke="#1C2333" strokeWidth="6" strokeLinecap="round" d="M52 44Q70 4 98 40M70 44Q94 2 118 42" />
    {/* the barrel, its two end caps, a zip, a pocket, and a strap on the floor */}
    <rect x="10" y="38" width="150" height="56" rx="26" fill="#FEC941" stroke="rgba(0,10,30,.22)" strokeWidth="1.4" />
    <path fill="#D9A21B" d="M40 38h-4a26 26 0 0 0-26 26v4a26 26 0 0 0 26 26h4zM130 38h4a26 26 0 0 1 26 26v4a26 26 0 0 1-26 26h-4z" />
    <path fill="none" stroke="#1C2333" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 6" d="M46 49H124" />
    <rect x="60" y="60" width="50" height="24" rx="6" fill="none" stroke="#B07C00" strokeWidth="3" />
    <path fill="none" stroke="#1C2333" strokeWidth="5" strokeLinecap="round" d="M22 60Q-4 92 30 98" />
    {/* it has been there a while */}
    <path fill="none" stroke="#9AA3B2" strokeWidth="1.6" strokeLinecap="round" d="M118 40L150 12M118 40L160 34M118 40L134 6M128 31Q140 26 137 14M138 23Q152 22 154 18M124 35Q131 34 131 26" />
  </svg>
)
/* `at` 0: a few weeks later, and the bag has not moved. 1: a friend walks in
   and asks if he has turned it on. 2: she holds up the code, he gets his phone
   out and scans it. "Really?" 3: "Let me show you." The code on this slide is
   the real one, so the room can scan along with him. */
function Back({ at = 3, live = false }) {
  const { overrides } = useDeckContent()
  const here = at >= 1
  const scan = at >= 2
  const show = at >= 3
  const [moving, setMoving] = useState(false)
  useEffect(() => {
    if (!live || !here) { setMoving(false); return undefined }
    setMoving(true)
    const t = setTimeout(() => setMoving(false), 1500)
    return () => clearTimeout(t)
  }, [live, here])
  const really = useAfter(scan, 1500, live)
  const weeks = useStagger(true, 3, 650, live)
  const line = show ? 2 : scan ? 1 : 0
  const SAY = ['“Hey, have you turned this on? It’s in your plan.”', '“Here, scan this.”', '“Let me show you.”']
  return (
    <div className="s2" style={page(scan ? TINT : '#E9EDF2', TEXT, { padding: '44px 72px', transition: 'background .8s ease' })}>
      <span className="s2-rise" style={mono(BLUE)}><T p="bk.ey">Back to Jordan · our story, not our data</T></span>
      <p className="s2-rise s2-d1" style={{ ...serif(48, NAVY), marginTop: 10, whiteSpace: 'nowrap' }}><T p="bk.c0">A few weeks later.</T></p>

      {/* the three things he wanted, still not happening */}
      <div className="s2-rise s2-d2" style={{ position: 'absolute', left: 88, top: 232, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14 }}>
        {WANTS.map((w, i) => (
          <Chip key={i} off icon={iconFor(overrides?.[`jd.w${i}`] ?? w)} mark={
            <span aria-hidden="true" style={{ position: 'absolute', right: -12, top: -12, width: 34, height: 34, borderRadius: '50%', background: FLAME_D, display: 'grid', placeItems: 'center', boxShadow: '0 0 0 3px #FFFFFF' }}>
              <svg width="18" height="18" viewBox="0 0 24 24">{cross}</svg>
            </span>
          }><T p={`jd.w${i}`}>{w}</T></Chip>
        ))}
      </div>

      {/* the gym bag that has not moved */}
      <GymBag style={{ position: 'absolute', left: 236, bottom: 6 }} />

      <div style={{ position: 'absolute', left: 430, bottom: 0 }}>
        <Person who="jordan" h={440} mood={show ? 'happy' : really ? 'calm' : here ? 'worried' : 'sad'} tilt={at === 0 ? 9 : 0} look={here ? 1 : 0} hold={scan ? 'phoneb' : undefined} r={scan ? 58 : at === 0 ? 3 : undefined} l={at === 0 ? 3 : undefined} raise={show ? 'l' : undefined} />
      </div>

      {/* running on empty: a low battery over his head, full again once he has scanned it */}
      <div aria-hidden="true" style={{ position: 'absolute', left: 668, top: 250 }}>
        <div style={{ position: 'relative', background: CARD, borderRadius: 18, padding: '12px 16px', boxShadow: '0 10px 26px rgba(0,59,113,.18)' }}>
          <span style={{ position: 'absolute', left: 14, bottom: -8, width: 18, height: 18, background: CARD, transform: 'rotate(45deg)', borderRadius: 3 }} />
          <svg width="76" height="36" viewBox="0 0 76 36" style={{ display: 'block', position: 'relative' }}>
            <rect x="2" y="2" width="62" height="32" rx="8" fill="none" stroke="#1C2333" strokeWidth="4" />
            <rect x="67" y="11" width="7" height="14" rx="3" fill="#1C2333" />
            <rect className={show ? undefined : 's2-blink'} x="8" y="8" height="20" rx="4" width={show ? 50 : 10} fill={show ? '#2BB673' : FLAME_D} style={{ transition: 'width .9s ease, fill .5s ease' }} />
          </svg>
        </div>
      </div>
      {/* the weeks going by */}
      <div aria-hidden="true" style={{ position: 'absolute', left: 500, top: 66, display: 'flex', gap: 8 }}>
        {[1, 2, 3].map((w) => (
          <div key={w} style={{ width: 62, borderRadius: 10, overflow: 'hidden', background: CARD, boxShadow: '0 6px 16px rgba(0,59,113,.14)', opacity: weeks >= w ? 1 : 0, transform: weeks >= w ? 'none' : 'translateY(-14px) rotate(-8deg)', transition: 'opacity .35s ease, transform .5s cubic-bezier(.3,1.4,.5,1)' }}>
            <span style={{ display: 'block', height: 13, background: FLAME_D }} />
            <span style={{ display: 'block', textAlign: 'center', padding: '4px 0 6px', fontSize: 11, fontWeight: 800, letterSpacing: '.6px', color: MUTE, textTransform: 'uppercase' }}>Week<br /><span style={{ fontSize: 22, color: NAVY, letterSpacing: 0 }}>{w}</span></span>
          </div>
        ))}
      </div>
      <Pop on={really} style={{ position: 'absolute', left: 432, top: 196, transformOrigin: '60% 100%' }}>
        <div style={{ position: 'relative', background: KPB, borderRadius: 24, padding: '12px 26px 14px', boxShadow: '0 12px 30px rgba(0,59,113,.28)', transform: 'rotate(-3deg)' }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: 118, bottom: -10, width: 24, height: 24, background: KPB, transform: 'rotate(45deg)', borderRadius: 4 }} />
          <span style={{ ...big(38, '#FFFFFF'), position: 'relative', whiteSpace: 'nowrap' }}><T p="bk.really">Really?!</T></span>
        </div>
      </Pop>

      {/* the friend, and what she holds up */}
      <div aria-hidden="true" style={{ position: 'absolute', left: 872, bottom: 0, transform: `translateX(${here ? 0 : 560}px)`, transition: 'transform 1.4s cubic-bezier(.2,.5,.3,1)' }}>
        <Person who="friend" h={420} holdL="phoneb" l={moving ? undefined : 56} look={-1} walking={moving} delay={0.6} raise={show ? 'r' : undefined} />
      </div>
      <Pop on={scan} delay={scan ? 0.25 : 0} style={{ position: 'absolute', left: 742, top: 318, transformOrigin: '80% 50%' }}>
        <div style={{ background: CARD, borderRadius: 18, padding: '12px 12px 9px', boxShadow: '0 16px 40px rgba(0,59,113,.28)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transform: 'rotate(-3deg)' }}>
          <span style={{ display: 'block', lineHeight: 0 }}><Qr code={PROTO_QR} size={150} /></span>
          <span style={{ ...mono(BLUE, 11.5) }}><T p="bk.qr">Scan to try it</T></span>
        </div>
      </Pop>
      <Pop on={here} delay={here && live && at === 1 ? 1.2 : 0} style={{ position: 'absolute', left: 764, top: 132, width: 430, transformOrigin: '70% 100%' }}>
        <div style={{ position: 'relative', background: ROSE, borderRadius: 26, padding: '18px 26px 20px', boxShadow: '0 14px 36px rgba(120,20,50,.25)' }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: 276, bottom: -11, width: 28, height: 28, background: ROSE, transform: 'rotate(45deg)', borderRadius: 5 }} />
          <p key={line} className="s2-tip" style={{ ...big(line ? 36 : 29, '#FFFFFF'), lineHeight: 1.2, position: 'relative' }}><T p={`bk.say${line}`}>{SAY[line]}</T></p>
        </div>
      </Pop>
    </div>
  )
}

/* 13 · The prototype, driven by hand, and on the room's own phones. The phone
   is the same component the public /try page shows; it records nothing. The
   picture beside it follows the phone: the friend points at the switch, the
   ring fills when the allowance is on, and Jordan is lifting once the gym is
   paid for. */
const STEPS = ['Turn it on', 'Pick what helps', 'Pay with the allowance']
function usePhone(ref) {
  const [s, setS] = useState({ stage: 1, left: 0 })
  useEffect(() => {
    const read = () => {
      const t = ref.current?.innerText || ''
      const paid = /Paid with your allowance/.test(t)
      const m = t.match(/Left this year\s*\$\s*([\d,]+)/) || t.match(/\$\s*([\d,]+)\s*left/)
      const stage = paid ? 3 : m ? 2 : 1
      const left = m ? Number(m[1].replace(/,/g, '')) : 0
      setS((p) => (p.stage === stage && p.left === left ? p : { stage, left }))
    }
    read()
    const id = setInterval(read, 200)
    return () => clearInterval(id)
  }, [ref])
  return s
}
/* Where the friend's finger should be: on whatever the phone is about to
   press, and otherwise resting beside it. Positions are in slide pixels. */
function useFinger(rootRef, phoneRef, rest) {
  const [p, setP] = useState(rest)
  useEffect(() => {
    const read = () => {
      const root = rootRef.current, tap = phoneRef.current?.querySelector('.pt-tap')
      if (!root || !tap) { setP((q) => (q.x === rest.x && q.y === rest.y ? q : rest)); return }
      const R = root.getBoundingClientRect(), r = tap.getBoundingClientRect()
      const k = R.width / 1280 || 1
      const x = Math.round((r.left + r.width / 2 - R.left) / k), y = Math.round((r.top + r.height / 2 - R.top) / k)
      setP((q) => (q.x === x && q.y === y ? q : { x, y, on: true }))
    }
    const id = setInterval(read, 120)
    return () => clearInterval(id)
  }, [rootRef, phoneRef, rest])
  return p
}
const FINGER_REST = { x: 850, y: 612 }
/* `at` is the clicker. We are looking over Jordan's shoulder: his hand holds
   the phone, and his friend's finger shows him where to press.
   0 the plan, with the switch off. 1 he turns it on. 2 he opens physical
   wellbeing. 3 the gym is paid for. 4 the phone goes back into his pocket and
   we are with him at the gym, with the code for the room. */
function Demo({ at = 4, live = false }) {
  const root = useRef(null)
  const ref = useRef(null)
  const { stage, left } = usePhone(ref)
  const finger = useFinger(root, ref, FINGER_REST)
  const on = stage >= 2
  const paid = stage === 3
  const zoom = at < 4
  // Arriving from the slide before: the phone starts small, where Jordan was
  // holding it, and comes up to fill the middle of the screen.
  const near = useBeat(140, live)
  const lifting = useAfter(!zoom, 1700, live)
  const fade = (show, d = 0) => ({ opacity: show ? 1 : 0, pointerEvents: show ? 'auto' : 'none', transition: `opacity .6s ease ${d}s` })
  const J = '#E9BA92', F = '#B97A4E'
  return (
    <div ref={root} className="s2" style={page(near ? MIST : TINT, TEXT, { padding: 0, transition: 'background 1s ease' })}>
      {/* close up: the three steps and the code on the left, the balance on the right */}
      <div style={{ position: 'absolute', left: 82, top: 0, bottom: 0, width: 360, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16, ...fade(zoom && near, near ? 0.7 : 0) }}>
        <span style={mono(BLUE)}><T p="dm.ey3">What we built · a working prototype</T></span>
        {STEPS.map((h, i) => {
          const now = i + 1 === stage
          const done = i + 1 < stage || (paid && i === 2)
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: now || done ? 1 : 0.45, transition: 'opacity .4s ease' }}>
              <span style={{ width: 56, height: 56, borderRadius: '50%', background: done ? KPB : now ? NAVY : '#B9C3D1', color: '#FFFFFF', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 500, flex: 'none', transition: 'background .3s ease', boxShadow: now && !done ? `0 0 0 5px ${SKY}` : 'none' }}>
                {done ? <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">{tick}</svg> : i + 1}
              </span>
              <span style={{ ...big(now ? 34 : 29, now ? NAVY : TEXT), lineHeight: 1.1, transition: 'font-size .3s ease' }}><T p={`dm.s${i + 1}`}>{h}</T></span>
            </div>
          )
        })}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: NAVY, borderRadius: 16, padding: '10px 18px 10px 10px', marginTop: 8, alignSelf: 'flex-start' }}>
          <span style={{ display: 'block', borderRadius: 8, overflow: 'hidden', flex: 'none', lineHeight: 0 }}><Qr code={PROTO_QR} size={104} /></span>
          <span style={{ ...big(23, SKY), lineHeight: 1.14 }}><T p="dm.qrs">{'Try it\nwith us'}</T></span>
        </div>
      </div>
      <div style={{ position: 'absolute', right: 56, top: 0, bottom: 0, width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, ...fade(zoom && near, near ? 0.7 : 0) }}>
        <Ring size={250} sw={21} pct={on ? left / 300 : 0} color={KPB} track={on ? RULE : '#9AA7BA'} dashed={!on}>
          <span style={num(72, on ? NAVY : MUTE)}>${on ? left : 0}</span>
          <span style={mono(on ? BLUE : MUTE, 15)}>{on ? 'left this year' : 'set aside'}</span>
        </Ring>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: paid ? 1 : 0, transform: paid ? 'none' : 'scale(.7)', transition: 'opacity .35s ease, transform .5s cubic-bezier(.3,1.5,.5,1)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: KPB, color: '#FFFFFF', borderRadius: 999, padding: '8px 24px 8px 9px', fontSize: 28, fontWeight: 800 }}>
            <span style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(255,255,255,.25)', display: 'grid', placeItems: 'center' }}><svg width="22" height="22" viewBox="0 0 24 24">{tick}</svg></span>
            <T p="dm.paid">Gym paid</T>
          </span>
          <span style={{ ...big(27, NAVY), whiteSpace: 'nowrap' }}><T p="dm.zero">$0 from his pocket</T></span>
        </div>
      </div>

      {/* stepped back: Jordan at the gym, and the room's turn */}
      <div style={{ position: 'absolute', left: 82, right: 56, top: 40, bottom: 40, display: 'flex', gap: 22, alignItems: 'stretch', ...fade(!zoom, zoom ? 0 : 0.45) }}>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={mono(BLUE)}><T p="dm.ey4">What we built · how a pilot could work</T></span>
          <div aria-hidden="true" style={{ position: 'relative', flex: 1, background: TINT, borderRadius: 24, overflow: 'hidden' }}>
            <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 44, background: '#D3E7F2' }} />
            <span style={{ position: 'absolute', left: 24, top: 20, display: 'inline-flex', alignItems: 'center', gap: 9, background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '8px 20px 8px 14px', fontSize: 20, fontWeight: 800, letterSpacing: '1px' }}><Dumbbell size={24} c="#FFFFFF" />GYM</span>
            <div style={{ position: 'absolute', left: 16, bottom: 8 }}><Person who="friend" h={400} look={1} raise={lifting ? 'l' : undefined} delay={0.5} /></div>
            <div style={{ position: 'absolute', left: 250, bottom: 8 }}>
              <Person who="jordan" h={470} look={lifting ? 0 : -1} mood="happy" raise={lifting ? 'both' : undefined} hold={lifting ? 'weight' : 'phoneb'} holdL={lifting ? 'weight' : undefined} r={lifting ? undefined : 50} />
            </div>
            <div style={{ position: 'absolute', right: 26, top: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <Ring size={176} sw={15} pct={on ? left / 300 : 0} color={KPB} track={on ? RULE : '#9AA7BA'} dashed={!on}>
                <span style={num(48, on ? NAVY : MUTE)}>${on ? left : 0}</span>
                <span style={mono(on ? BLUE : MUTE, 12)}>{on ? 'left this year' : 'set aside'}</span>
              </Ring>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: KPB, color: '#FFFFFF', borderRadius: 999, padding: '5px 16px 5px 6px', fontSize: 18, fontWeight: 800, opacity: paid ? 1 : 0, transition: 'opacity .35s ease' }}>
                <span style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(255,255,255,.25)', display: 'grid', placeItems: 'center' }}><svg width="15" height="15" viewBox="0 0 24 24">{tick}</svg></span>
                <T p="dm.paid2">Gym paid</T>
              </span>
            </div>
          </div>
        </div>
        <div style={{ flex: 'none', width: 330, background: NAVY, borderRadius: 24, padding: '26px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, textAlign: 'center' }}>
          <span style={big(44, SKY)}><T p="dm.qt">Your turn.</T></span>
          <span style={{ display: 'block', borderRadius: 14, overflow: 'hidden', lineHeight: 0 }}><Qr code={PROTO_QR} size={236} /></span>
          <span style={{ ...big(26, '#FFFFFF'), lineHeight: 1.16 }}><T p="dm.qr3">{'Scan, and spend\nthe $300.'}</T></span>
        </div>
      </div>

      {/* Jordan's arm, behind the phone, in the same plain style as the people */}
      <svg aria-hidden="true" width="300" height="340" viewBox="0 0 300 340" style={{ position: 'absolute', left: 300, top: 400, ...fade(zoom && near, near ? 0.75 : 0), transitionDuration: '.35s' }}>
        <path fill="none" stroke="#0078B3" strokeWidth="72" strokeLinecap="round" d="M30 380L150 196" />
        <path fill="none" stroke="rgba(0,10,30,.16)" strokeWidth="2" d="M0 356L118 176" />
      </svg>

      {/* one phone: small where he was holding it, then in the middle, then put away */}
      <div ref={ref} style={{ position: 'absolute', top: 43, left: 478, width: 326, height: 634, transform: !near ? 'translate(118px, 190px) scale(.14)' : zoom ? 'scale(1.07)' : 'translate(-122px, 150px) scale(.16)', opacity: zoom ? 1 : 0, transformOrigin: '50% 50%', transition: 'transform 1.1s cubic-bezier(.5,0,.3,1), opacity .5s ease .55s' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(.96)', transformOrigin: '0 0' }}>
          <Prototype hands name="Jordan" drive={Math.min(at, 3)} />
        </div>
      </div>

      {/* his hand on the edge of the phone: a round hand, like everyone's in this deck */}
      <span aria-hidden="true" style={{ position: 'absolute', left: 424, top: 548, width: 76, height: 76, borderRadius: '50%', background: J, boxShadow: 'inset 0 -6px 0 rgba(0,10,30,.08), 0 4px 10px rgba(0,30,60,.18)', ...fade(zoom && near, near ? 0.75 : 0), transitionDuration: '.35s' }} />

      {/* his friend's arm and hand: it goes to whatever is pressed next */}
      <div aria-hidden="true" className="s2-point" style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${finger.x}px, ${finger.y}px)`, opacity: zoom && near ? 1 : 0, zIndex: 5, pointerEvents: 'none' }}>
        <svg width="420" height="320" viewBox="0 0 420 320" style={{ position: 'absolute', left: 6, top: 4, overflow: 'visible' }}>
          {/* long enough to leave the slide wherever the hand is, so it never ends in mid-air */}
          <path fill="none" stroke="#D9486E" strokeWidth="50" strokeLinecap="round" d="M86 70L1286 872" />
          <path fill="none" stroke="rgba(0,10,30,.14)" strokeWidth="2" d="M80 96L1270 892" />
          <circle cx="44" cy="40" r="32" fill={F} />
          <circle cx="44" cy="40" r="32" fill="none" stroke="rgba(0,10,30,.12)" strokeWidth="2" />
        </svg>
      </div>
    </div>
  )
}

/* One of the three moments, as the card from the slide where they were
   introduced: its small picture, its number and its name. */
function MomentCard({ m, i, on }) {
  const [n, lab, h, c] = m
  return (
    <div style={{ flex: 1, background: CARD, borderRadius: 22, overflow: 'hidden', boxShadow: '0 14px 36px rgba(0,10,40,.35)', borderTop: `8px solid ${c}`, opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(30px) scale(.9)', transition: 'opacity .45s ease, transform .6s cubic-bezier(.3,1.4,.5,1)' }}>
      <div aria-hidden="true" style={{ height: 206, background: TINT, position: 'relative', overflow: 'hidden' }}>{PICS[i](on)}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px 18px' }}>
        <span style={{ width: 52, height: 52, borderRadius: '50%', background: c, color: '#FFFFFF', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 500, flex: 'none' }}>{n}</span>
        <div>
          <p style={{ ...big(29, NAVY), lineHeight: 1.1 }}><T p={`rc.m${n}`}>{lab}</T></p>
          <p style={{ fontSize: 19.5, fontWeight: 500, lineHeight: 1.2, color: MUTE, margin: '4px 0 0' }}><T p={`rc.s${n}`}>{h}</T></p>
        </div>
      </div>
    </div>
  )
}
/* 14 · Our recommendation. The headline stays the biggest thing on the slide.
   `at` 0: pilot the allowance. 1: the three moments come back, large, one
   after another. 2: they step up and to the side, small, and the reason it
   fits takes the floor: a ring closing around Jordan. */
function Next({ at = 2, live = false }) {
  const back = useStagger(at >= 1, 3, 900, live)
  const why = at >= 2
  const full = useAfter(why, 700, live)
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { padding: '40px 72px' })}>
      <FlyQr from={QR_AT.demo} to={QR_AT.ask} live={live} label={['nx.qr2', 'Try it']} />
      <span className="s2-rise" style={mono(SKY)}><T p="nx.ey3">Our recommendation</T></span>
      <h2 className="s2-rise s2-d1" style={{ ...big(70, '#FFFFFF'), lineHeight: 1.02, marginTop: 10 }}><T p="nx.h4" b={SKY}>{'Pilot the\n**wellbeing allowance.**'}</T></h2>

      {/* the three moments: large when they arrive, small once the reason is on */}
      <div style={{ position: 'absolute', left: why ? 176 : 72, top: why ? 222 : 268, width: 1136, transform: why ? 'scale(.78)' : 'none', transformOrigin: '0 0', transition: 'left .9s cubic-bezier(.4,0,.2,1), top .9s cubic-bezier(.4,0,.2,1), transform .9s cubic-bezier(.4,0,.2,1)' }}>
        <span style={{ ...mono(FOG, why ? 17 : 14), display: 'block', marginBottom: 12, opacity: at >= 1 ? 1 : 0, transition: 'opacity .4s ease, font-size .9s ease' }}><T p="nx.ml2">Offered at three moments</T></span>
        <div style={{ display: 'flex', gap: 26 }}>
          {MOMENTS.map((m, i) => <MomentCard key={m[0]} m={m} i={i} on={back > i} />)}
        </div>
      </div>

      {/* why it fits: one line under the three moments, with a ring that closes around Jordan */}
      <div style={{ position: 'absolute', left: 72, right: 72, bottom: 34, height: 176, display: 'flex', alignItems: 'center', gap: 28, background: SKY, borderRadius: 26, padding: '0 36px 0 26px', opacity: why ? 1 : 0, transform: why ? 'none' : 'translateY(40px)', transition: 'opacity .6s ease .35s, transform .7s cubic-bezier(.3,1.2,.5,1) .35s' }}>
        <div style={{ position: 'relative', flex: 'none', width: 144, height: 144 }}>
          <Ring size={144} sw={12} pct={full ? 1 : 0.04} color={NAVY} track="rgba(0,59,113,.18)"><span /></Ring>
          <div className={full ? 's2-hop' : undefined} style={{ position: 'absolute', left: 33, bottom: 22 }}><Person who="jordan" h={94} raise={full ? 'both' : undefined} hold="weight" holdL="weight" mood="happy" shadow={false} /></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={mono(NAVY, 13)}><T p="nx.wl2">Why it fits · prevention</T></span>
          <p style={{ ...serif(37, NAVY), lineHeight: 1.1 }}><T p="nx.w4">{'Helping people stay healthy,\nbefore they need medical care.'}</T></p>
        </div>
      </div>
    </div>
  )
}

/* The three of us, as cards. With `codes`, each has a LinkedIn code. */
function TeamCards({ codes = false, photo = 210 }) {
  const { overrides, editing } = useDeckContent()
  const hasLink = (i) => { const v = String(overrides?.[`tm.k${i}`] ?? PEOPLE[i].link).trim(); return v !== '' && v !== LINK_TO_FILL }
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'stretch' }}>
      {PEOPLE.map((p, i) => (
        <div key={p.id} style={{ flex: 1, minWidth: 0, background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 24, padding: '24px 20px 22px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Photo src={p.photo} name={p.name} size={photo} ring={SKY} gap={NAVY2} />
            <Face who={p.id} size={Math.round(photo * 0.3)} bg={TINT} ring={NAVY2} style={{ position: 'absolute', right: -10, bottom: -6 }} />
          </div>
          {codes ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 22, width: '100%', textAlign: 'left' }}>
              <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                <Qr code={LINKEDIN_QR[p.id]} size={104} bg={SOFT} fg={NAVY} />
                <span style={mono(SKY, 10.5)}><T p={`tm.li${i}`}>LinkedIn</T></span>
              </div>
              <div style={{ minWidth: 0 }}>
                <p style={{ ...big(25, '#FFFFFF'), lineHeight: 1.14 }}><T p={`tm.n${i}`}>{p.name}</T></p>
                <p style={{ fontSize: 16, lineHeight: 1.3, color: FOG, margin: '6px 0 0' }}><T p={`tm.s${i}`}>{p.study}</T></p>
                {(editing || hasLink(i)) && <p style={{ fontSize: 12.5, color: SKY, margin: '5px 0 0', fontWeight: 600, overflowWrap: 'anywhere' }}><T p={`tm.k${i}`}>{p.link}</T></p>}
              </div>
            </div>
          ) : (
            <>
              <p style={{ ...big(30, '#FFFFFF'), lineHeight: 1.14, marginTop: 24 }}><T p={`tm.n${i}`}>{p.name}</T></p>
              <p style={{ fontSize: 19, lineHeight: 1.3, color: FOG, margin: '7px 0 0' }}><T p={`tm.s${i}`}>{p.study}</T></p>
            </>
          )}
        </div>
      ))}
    </div>
  )
}

/* Before the talk starts: who we are. No codes, nothing to read out. */
const Hello = () => (
  <div className="s2" style={page(NAVY, '#EAF3FA', { padding: '46px 72px 44px', gap: 26, justifyContent: 'center' })}>
    <div>
      <span className="s2-rise" style={mono(SKY)}><T p="hi.ey">Meet the team</T></span>
      <p className="s2-rise s2-d1" style={{ ...serif(64, '#FFFFFF'), marginTop: 12, lineHeight: 1.04 }}><T p="hi.h2">Fung × Supplemental Benefits</T></p>
    </div>
    <div className="s2-rise s2-d3"><TeamCards photo={236} /></div>
  </div>
)

/* 15 · The close: Jordan walks back into the gym with what is left, and the
   room is asked what it would do with the rest. */
function End({ at = 1, live = false }) {
  // The question is said last, so it waits for a click.
  const asked = !live || at >= 1
  const there = useBeat(350, live)
  const [moving, setMoving] = useState(live)
  useEffect(() => {
    if (!live) { setMoving(false); return undefined }
    const t = setTimeout(() => setMoving(false), 2700)
    return () => clearTimeout(t)
  }, [live])
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { padding: '56px 72px' })}>
      <FlyQr from={QR_AT.ask} to={QR_AT.end} live={live} label={['en.qr', 'Try the prototype']} />
      <span className="s2-rise" style={mono(FOG)}><T p="en.ey">Back at the gym</T></span>
      <div style={{ position: 'relative', marginTop: 16, height: 180 }}>
        {/* What is said first holds the space, then gives way to the question. */}
        {live && <p className="s2-rise s2-d1" style={{ ...serif(84, '#FFFFFF'), position: 'absolute', inset: 0, margin: 0, lineHeight: 1.02 }}>
          <span style={{ display: 'block', opacity: asked ? 0 : 1, transform: asked ? 'translateY(-26px)' : 'none', transition: 'opacity .45s ease, transform .45s ease' }}><T p="en.pre" b={SOFT}>{'Built for 18 to 30.\n**Open to every member.**'}</T></span>
        </p>}
        <p style={{ ...serif(84, '#FFFFFF'), position: 'absolute', inset: 0, margin: 0, lineHeight: 1.02, opacity: asked ? 1 : 0, transform: asked ? 'none' : 'translateY(30px)', transition: live ? 'opacity .7s ease .3s, transform .7s cubic-bezier(.2,.8,.2,1) .3s' : 'none' }}><T p="en.q">{'What would you use\nthe rest for?'}</T></p>
      </div>
      <div className="s2-rise s2-d2" aria-hidden="true" style={{ position: 'absolute', left: 72, bottom: 48, width: 880, height: 330, borderRadius: 28, background: TINT, overflow: 'hidden' }}>
        <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 44, background: '#D3E7F2' }} />
        {/* the gym, with its door open */}
        <span style={{ position: 'absolute', right: 60, bottom: 44, width: 176, height: 236, borderRadius: '24px 24px 0 0', background: '#FFF1BF', border: `11px solid ${NAVY}`, borderBottom: 0, boxSizing: 'border-box' }} />
        <span style={{ position: 'absolute', right: 78, top: 12, zIndex: 1, boxShadow: `0 0 0 6px ${TINT}`, display: 'inline-flex', alignItems: 'center', gap: 10, background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '8px 22px 8px 16px', fontSize: 24, fontWeight: 800, letterSpacing: '1px' }}><Dumbbell size={28} c="#FFFFFF" />GYM</span>
        <div style={{ position: 'absolute', left: 30, top: 28 }}>
          <Ring size={200} sw={18} pct={235 / 300} color={KPB} track={RULE}>
            <span style={num(56, NAVY)}><T p="en.n">$235</T></span>
            <span style={mono(BLUE, 14)}><T p="en.nl">left</T></span>
          </Ring>
        </div>
        <div style={{ position: 'absolute', left: 420, bottom: 14, transform: `translateX(${there ? 0 : -470}px)`, transition: 'transform 2.4s cubic-bezier(.3,.3,.4,1)' }}>
          <Person who="jordan" h={290} holdL="bag" walking={moving} look={1} raise={moving ? undefined : 'r'} wave />
        </div>
      </div>
    </div>
  )
}

/* 16 · Us. This is the slide that stays up for questions. */
function Team({ live = false }) {
  const there = useBeat(150, live)
  const party = useAfter(there, 1500, live)
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { padding: '34px 72px 40px', gap: 22, justifyContent: 'center' })}>
      <FlyQr from={QR_AT.end} to={QR_AT.team} live={live} label={['tm.qr2', 'Prototype']} />
      {/* Jordan comes over from the gym on the slide before; his friend joins from the other side */}
      <div aria-hidden="true" style={{ position: 'absolute', left: -6, top: 556, zIndex: 3, transformOrigin: '0 0', transform: there ? 'none' : 'translate(498px, -188px) scale(1.81)', transition: 'transform 1.4s cubic-bezier(.4,0,.2,1)' }}>
        <div className={party ? 's2-cheer' : undefined}><Person who="jordan" h={160} mood="happy" walking={live && there && !party} raise={party ? 'both' : undefined} look={party ? 0 : -1} shadow={false} /></div>
      </div>
      <div aria-hidden="true" style={{ position: 'absolute', left: 1150, top: 556, zIndex: 3, transform: there ? 'none' : 'translateX(170px)', transition: 'transform 1.4s cubic-bezier(.2,.5,.3,1)' }}>
        <div className={party ? 's2-cheer' : undefined} style={{ animationDelay: '.45s' }}><Person who="friend" h={160} mood="happy" walking={live && there && !party} raise={party ? 'l' : undefined} wave look={-1} shadow={false} /></div>
      </div>
      {/* a little confetti over each of them, falling */}
      {party && [[2, '#FEC941', 0], [112, '#92CCF0', 0.7], [124, '#F36C0D', 1.5], [1146, '#FEC941', 0.3], [1158, '#FFFFFF', 1.2], [1264, '#92CCF0', 0.9]].map(([x, c, d], k) => (
        <span key={k} aria-hidden="true" className="s2-fall" style={{ position: 'absolute', left: x, top: 500, width: 9, height: 13, borderRadius: 3, background: c, zIndex: 3, animationDelay: `${d}s` }} />
      ))}
      <div>
        <span className="s2-rise" style={mono(FOG)}><T p="tm.ey2">Thank you</T></span>
        <p className="s2-rise s2-d1" style={{ ...serif(54, '#FFFFFF'), marginTop: 10, lineHeight: 1.04 }}><T p="tm.h">We would love your questions.</T></p>
      </div>
      <div className="s2-rise s2-d2" style={{ padding: '0 64px' }}><TeamCards codes photo={206} /></div>
    </div>
  )
}

/* The team and the allowance side by side: what stays up while people talk
   to us. It grows out of the team slide: the three cards shrink away to the
   left and come back as a list, the allowance slides in from the right, the
   code flies to it, and Jordan hops across. */
function Both({ live = false }) {
  const { overrides } = useDeckContent()
  const there = useBeat(160, live)
  const settled = useAfter(there, 900, live)
  const hasLink = (i) => { const v = String(overrides?.[`tm.k${i}`] ?? PEOPLE[i].link).trim(); return v !== '' && v !== LINK_TO_FILL }
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { padding: 0 })}>
      {/* the team slide's cards, on their way out */}
      <div aria-hidden="true" style={{ position: 'absolute', left: 136, top: 186, width: 1008, transformOrigin: '0 0', transform: there ? 'translate(-80px, -30px) scale(.46)' : 'none', opacity: there ? 0 : 1, transition: 'transform .9s cubic-bezier(.4,0,.2,1), opacity .5s ease .45s', pointerEvents: 'none' }}>
        {live && <TeamCards codes photo={206} />}
      </div>

      <div style={{ position: 'absolute', left: 56, top: 40, width: 548, bottom: 40, display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'center', opacity: settled ? 1 : 0, transform: settled ? 'none' : 'translateX(-20px)', transition: 'opacity .5s ease, transform .5s ease' }}>
        <div>
          <span style={mono(FOG)}><T p="bo.ey">Thank you</T></span>
          <p style={{ ...serif(46, '#FFFFFF'), marginTop: 8, lineHeight: 1.04 }}><T p="bo.h">Come and talk to us.</T></p>
        </div>
        {PEOPLE.map((p, i) => (
          <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 18, background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 22, padding: '14px 18px 14px 16px' }}>
            <Photo src={p.photo} name={p.name} size={104} ring={SKY} gap={NAVY2} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ ...big(25, '#FFFFFF'), lineHeight: 1.12 }}><T p={`tm.n${i}`}>{p.name}</T></p>
              <p style={{ fontSize: 16, lineHeight: 1.3, color: FOG, margin: '5px 0 0' }}><T p={`tm.s${i}`}>{p.study}</T></p>
              {hasLink(i) && <p style={{ fontSize: 12.5, color: SKY, margin: '4px 0 0', fontWeight: 600, overflowWrap: 'anywhere' }}><T p={`tm.k${i}`}>{p.link}</T></p>}
            </div>
            <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <Qr code={LINKEDIN_QR[p.id]} size={96} bg={SOFT} fg={NAVY} />
              <span style={mono(SKY, 10)}><T p={`tm.li${i}`}>LinkedIn</T></span>
            </div>
          </div>
        ))}
      </div>

      {/* the allowance, as the advert */}
      <div style={{ position: 'absolute', left: 640, right: 40, top: 40, bottom: 40, borderRadius: 32, background: KPB, overflow: 'hidden', padding: '40px 44px', boxSizing: 'border-box', transform: there ? 'none' : 'translateX(700px)', transition: 'transform 1s cubic-bezier(.3,.9,.3,1)' }}>
        <span style={mono('#FFFFFF', 14)}><T p="ad.ey2">The wellbeing allowance · our concept</T></span>
        <p style={{ ...big(84, '#FFFFFF'), lineHeight: 0.98, marginTop: 12 }}><T p="ad.h">$300 a year.</T></p>
        <p style={{ ...serif(46, '#D3EAF7'), marginTop: 6 }}><T p="ad.s">Spend it your way.</T></p>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 9, marginTop: 22 }}>
          {['Everyday health', 'Mental wellbeing', 'Physical wellbeing'].map((t, i) => (
            <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '7px 20px 7px 9px', fontSize: 20, fontWeight: 700 }}>
              <span style={{ width: 28, height: 28, borderRadius: '50%', background: SKY, display: 'grid', placeItems: 'center' }}><svg width="17" height="17" viewBox="0 0 24 24"><path fill="none" stroke={NAVY} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" d="M5 12.6l4.4 4.4L19 7.4" /></svg></span>
              <T p={`ad.b${i}`}>{t}</T>
            </span>
          ))}
        </div>
      </div>
      <FlyQr from={QR_AT.team} to={QR_AT.both} live={live} bg="#FFFFFF" label={['ad.qr', 'Scan to try it']} />

      {/* Jordan hops over from the corner of the team slide */}
      <span aria-hidden="true" style={{ position: 'absolute', left: 664, bottom: -64, width: 230, height: 230, borderRadius: '50%', background: TINT, opacity: there ? 1 : 0, transition: 'opacity .5s ease .8s' }} />
      <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, zIndex: 3, transform: there ? 'translate(704px, 512px)' : 'translate(-6px, 556px)', transition: 'transform 1.3s cubic-bezier(.4,0,.2,1)' }}>
        <div className="s2-hop"><Person who="jordan" h={176} mood="happy" raise="both" wave shadow={false} /></div>
      </div>
    </div>
  )
}

/* After the talk: the allowance as an advert, with the code. It is still a
   student concept, and says so. */
function Ad({ live = false }) {
  return (
    <div className="s2" style={page(KPB, '#FFFFFF', { padding: '56px 80px' })}>
      <FlyQr from={QR_AT.both} to={QR_AT.ad} live={live} bg="#FFFFFF" label={['ad.qr', 'Scan to try it']} />
      <span className="s2-rise" style={mono('#FFFFFF', 15)}><T p="ad.ey2">The wellbeing allowance · our concept</T></span>
      <p className="s2-rise s2-d1" style={{ ...big(108, '#FFFFFF'), lineHeight: 0.98, marginTop: 14 }}><T p="ad.h">$300 a year.</T></p>
      <p className="s2-rise s2-d2" style={{ ...serif(58, '#D3EAF7'), marginTop: 8 }}><T p="ad.s">Spend it your way.</T></p>
      <div className="s2-rise s2-d3" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12, marginTop: 30 }}>
        {['Everyday health', 'Mental wellbeing', 'Physical wellbeing'].map((t, i) => (
          <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '10px 26px 10px 12px', fontSize: 25, fontWeight: 700 }}>
            <span style={{ width: 34, height: 34, borderRadius: '50%', background: SKY, display: 'grid', placeItems: 'center' }}><svg width="20" height="20" viewBox="0 0 24 24"><path fill="none" stroke={NAVY} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" d="M5 12.6l4.4 4.4L19 7.4" /></svg></span>
            <T p={`ad.b${i}`}>{t}</T>
          </span>
        ))}
      </div>
      <span aria-hidden="true" style={{ position: 'absolute', left: 470, bottom: -150, width: 380, height: 380, borderRadius: '50%', background: TINT }} />
      <div aria-hidden="true" style={{ position: 'absolute', left: 524, bottom: 0 }} className="s2-up s2-d2"><Person who="jordan" h={330} raise="both" hold="weight" holdL="weight" /></div>
    </div>
  )
}

const showcase2 = {
  id: 'showcase2',
  title: 'Keeping Jordan well · Showcase, Dec 8',
  motion: true,
  // A slide number the room can read. The slide before the talk and the one
  // after it are not counted.
  showNum: true,
  slides: [
    { id: 'hello', dummy: true, node: <Hello />, notes: '' },

    /* Notes are the spoken script, word for word: one paragraph per click.
       `who` is the speaker: it sets the small figure in the corner and the
       name in the script, and is never read out. Counts that are read live
       are not spoken as figures: the presenter reads them off the screen. */
    { id: 'meet', who: 'Derek', node: says('Derek', <Meet />), steps: 5, build: (at) => says('Derek', <Meet at={at} live />), notes:
      "This is Jordan. That's not his real name, but he's real. We interviewed him in October.\n\nHe's twenty one. He works, he goes to school, and he's had health insurance his whole life.\n\nAnd Jordan's healthy. What he wants is to sleep better, manage stress, and stay active.\n\nNone of that is a doctor's visit. So Jordan pays for it himself.\n\nAnd one night, he's ready to start." },

    { id: 'night', who: 'Derek', node: says('Derek', <Night />), steps: 3, build: (at) => says('Derek', <Night at={at} live />), notes:
      "This next part is our story, not our data. It's a Tuesday night, and Jordan's about to join a gym. He's saved up the sixty five dollars.\n\nThen his phone lights up. His dad's been in an accident. The bills are coming, and Jordan wants to help.\n\nSo he closes the tab, and the money goes to his family. The first thing to go was the thing that keeps him well." },

    { id: 'hands', who: 'Derek', node: says('Derek', <Room />), steps: 2, build: (at) => says('Derek', <Room at={at} live />), notes:
      "Quick show of hands. Who here has ever done what Jordan just did? Given up a gym membership, a class, or an app to save money?\n\nLook around. That's this room, not our data. But our interviews said the same thing. Cost gets in the way, even for small things. Allie." },

    { id: 'brief', who: 'Allie', node: says('Allie', <Challenge />), steps: 2, build: (at) => says('Allie', <Challenge at={at} live />), notes:
      "People like Jordan are why we're here. In September, Kaiser Permanente gave us a challenge. Many health plans give members over sixty five extra benefits. And one line in our brief stayed with us. Nobody has seriously asked what the equivalent might be for an eighteen to thirty year old.\n\nSo we asked. I'm Allie, you've just met Derek, and this is Saba." },

    { id: 'market', who: 'Allie', node: says('Allie', <Equivalent />), steps: 3, build: (at) => says('Allie', <Equivalent at={at} live />), notes:
      "So, the equivalent of what? Of this. About two thirds of Medicare Advantage plans include an over the counter allowance, worth about two hundred seventy six dollars a year.\n\nFor people our age, we reviewed ten offerings. Not one is built for eighteen to thirty year olds.\n\nSo an allowance isn't new to health plans. It's new to our generation. Saba." },

    { id: 'whatif', who: 'Saba', node: says('Saba', <WhatIf />), steps: 2, build: (at) => says('Saba', <WhatIf at={at} live />), notes:
      "So go back to Jordan, the night he closed the tab. Nothing was set aside for him.\n\nWhat if something was? Three hundred dollars a year, on top of the health plan, that can only go to health and wellbeing. We call it a wellbeing allowance. It's our idea, not an existing benefit." },

    { id: 'tool', who: 'Saba', node: says('Saba', <Site />), steps: 6, build: (at) => says('Saba', <Site at={at} live />), notes:
      "But an idea isn't evidence. So to test it, we built our own research site. It's behind every number of ours you'll see today, and it's live. This page lines up every benefit across our interviews, our survey, and our choice tests.\n\nThis is where our interviews start. We build a different set of questions for each kind of conversation.\n\nAnd this is the market review Allie just showed you. The site stays with our partner. Point it at another question, or another age group, and it runs again. Derek." },

    { id: 'first', who: 'Derek', node: says('Derek', <First />), steps: 4, build: (at) => says('Derek', <First at={at} live />), notes:
      "So we tested it, one step at a time. First, would people our age even want it? We asked five people to choose. A bundle someone picked for them, or money they control. All five chose the money.\n\nFive people is a small test, but a clear answer. So we kept the allowance." },

    { id: 'picks', who: 'Derek', node: says('Derek', <Picks />), steps: 4, build: (at) => says('Derek', <Picks at={at} live />), notes:
      "Next, what goes in it? We gave people options. Ten times each, they picked between two packages.\n\nIn round one, dental came out on top. But dental and vision usually come as their own plans, and we couldn't find a piece small enough to add and still worth having. So we took both out, and ran it again.\n\nRound two is on the right, live. It's a small sample, mostly twenty one to twenty three year olds, so it's a direction, not a ranking.\n\nThat's how we landed on three. Everyday health, mental wellbeing, and physical wellbeing. Allie." },

    { id: 'flyer', who: 'Allie', node: says('Allie', <Flyer />), steps: 2, build: (at) => says('Allie', <Flyer at={at} />), notes:
      "Then, could people find it on their own? We handed our first flyer to five people, and none of them clicked through in the first minute. The button sat below the bottom of the screen.\n\nSo within the week we rebuilt it, with the button on the first screen, and sent it out with nobody there to explain it. The number in the ring is how many people have finished it on their own since." },

    { id: 'moments', who: 'Allie', node: says('Allie', <Moments />), steps: 5, build: (at) => says('Allie', <Moments at={at} live />), notes:
      "So how does it reach Jordan? Our partners pushed us on exactly this.\n\nHe's on a parent's plan, so we see three moments. At open enrollment, the subscriber adds it for the family. After enrollment, it's offered to households with someone eighteen to thirty. And at twenty six, the balance rolls over into his own plan.\n\nIn Jordan's own words, if money isn't used here, it can roll over to the next.\n\nWe haven't tested these yet. They're what we'd try next." },

    { id: 'back', who: 'Allie', node: says('Allie', <Back />), steps: 4, build: (at) => says('Allie', <Back at={at} live />), notes:
      "So, back to Jordan. A few weeks on, he's tired, he's stressed, and his gym bag hasn't moved.\n\nThen a friend shows him something. Hey, have you turned this on? It's in your plan.\n\nIt's the wellbeing allowance. Three hundred dollars a year, already set aside for him. Saba will show you." },

    { id: 'try', who: 'Saba', node: says('Saba', <Demo />), steps: 5, build: (at) => says('Saba', <Demo at={at} live />), notes:
      "This is a working prototype, and you can try it on your own phone.\n\nHere's what his friend showed him. One switch in the plan. Jordan turns it on.\n\nNow he has three hundred dollars for the year. He's at the gym, so he opens physical wellbeing, and picks the membership.\n\nPaid. Sixty five dollars comes off the balance, nothing comes out of his pocket, and he has two hundred thirty five left.\n\nTo be clear, this is our concept for how a pilot could work. It isn't an existing benefit, and the prices are examples." },

    { id: 'ask', who: 'Saba', node: says('Saba', <Next />), steps: 3, build: (at) => says('Saba', <Next at={at} live />), notes:
      "So what could Kaiser Permanente do next? We recommend piloting a wellbeing allowance with members eighteen to thirty.\n\nFirst, one conversation. Thirty minutes with whoever runs enrollment.\n\nThen pilot it at one of those three moments, and set the bar before it starts.\n\nAnd let the pilot set the price. We chose not to test it.\n\nIt fits something Kaiser Permanente already believes in, and that's prevention. Helping people stay healthy, before they need medical care." },

    { id: 'end', who: 'Saba', node: says('Saba', <End />), steps: 2, build: (at) => says('Saba', <End at={at} live />), notes:
      "So picture Jordan, walking back into the gym, with two hundred thirty five dollars left.\n\nWhat would you use the rest for?\n\nThank you. The prototype's on the screen, and we'd love your questions." },

    { id: 'team', hideNum: true, autoNext: 10000, node: <Team />, build: () => <Team live />, notes: '' },

    { id: 'both', dummy: true, node: <Both />, build: () => <Both live />, notes: '' },

  ],
}

export default showcase2
