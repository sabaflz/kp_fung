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

/* Something that pops in on its click and keeps its place before it. */
const Pop = ({ on, delay = 0, children, style }) => (
  <div style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'scale(.6)', transition: `opacity .35s ease ${delay}s, transform .5s cubic-bezier(.3,1.5,.5,1) ${delay}s`, ...style }}>{children}</div>
)

/* 4 · The challenge, in the words of the brief. The brief's own contrast is
   drawn: an older member beside a full ring, and Jordan beside an empty one.
   That ring is the deck's one picture, and it is his from here to the end. */
function Challenge({ at = 1 }) {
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
        <div style={{ position: 'absolute', left: 0, bottom: 0 }}><Person who="jordan" h={286} look={1} mood="calm" delay={1} /></div>
        <div style={{ position: 'absolute', left: 174, top: 0 }}>
          <Ring size={142} sw={12} pct={0} track={SKY} dashed>
            <span style={count(52, SKY)}><T p="c.r2l">?</T></span>
            <span style={{ fontSize: 14.5, fontWeight: 600, color: SKY }}><T p="c.r2">18 to 30</T></span>
          </Ring>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 800, bottom: 0 }} className="s2-up s2-d2"><Person who="derek" h={280} look={-1} delay={0.6} /></div>
      <div style={{ position: 'absolute', left: 1036, bottom: 0 }} className="s2-up s2-d3"><Person who="allie" h={280} look={-1} delay={1.4} /></div>
      <div style={{ position: 'absolute', left: 908, bottom: 0 }} className="s2-up s2-d1"><Person who="saba" h={300} look={-1} /></div>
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
  ['Works', 'work', { right: 716, top: 590 }],
  ['Goes to school', 'school', { right: 812, top: 456 }],
  ['Insured his whole life', 'plan', { left: 828, top: 462 }],
]
const WANT_AT = [{ left: 150, top: 240 }, { left: 806, top: 292 }, { left: 112, top: 396 }]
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
      <span className="s2-rise" style={mono(BLUE)}><T p="jd.ey">One of our interviews · October · the name is changed</T></span>

      <div aria-hidden="true" style={{ position: 'absolute', left: 424, bottom: 0, transform: `translateX(${x}px) rotate(${moving ? 2.5 : 0}deg)`, transformOrigin: '50% 100%', transition: gone ? 'transform 1.5s cubic-bezier(.5,0,.8,.6)' : 'transform 1.8s cubic-bezier(.2,.5,.3,1)' }}>
        <Person who="jordan" h={520} tag="Jordan" age="21" kit gear={at <= 0 ? 0 : at === 1 ? 1 : 2} hold="card" holdL="book" {...pose} />
      </div>

      {FACTS.map(([f, ico, pos], i) => (
        <Pop key={i} on={at === 1} delay={at === 1 ? 0.25 + i * 0.3 : 0} style={{ position: 'absolute', ...pos }}>
          <div className="s2-float" style={{ animationDelay: `${i * 0.9}s` }}><Chip icon={ICON[ico]}><T p={`jd.f${i}`}>{f}</T></Chip></div>
        </Pop>
      ))}

      <Pop on={told} delay={told ? 0.45 : 0} style={{ position: 'absolute', left: 742, top: 186 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, background: KPB, borderRadius: 999, padding: '8px 24px 8px 9px', transform: 'rotate(-4deg)', boxShadow: `0 0 0 5px ${TINT}, 0 8px 20px rgba(0,59,113,.25)` }}>
          <span style={{ width: 42, height: 42, borderRadius: '50%', background: '#FFFFFF', display: 'grid', placeItems: 'center', flex: 'none' }}>
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke={KPB} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" d="M5 12.6l4.4 4.4L19 7.4" /></svg>
          </span>
          <span style={{ fontSize: 31, fontWeight: 800, color: '#FFFFFF', whiteSpace: 'nowrap' }}><T p="mt.ok">Healthy</T></span>
        </div>
      </Pop>
      {WANTS.map((w, i) => (
        <Pop key={i} on={told} delay={told ? 0.9 + i * 0.18 : 0} style={{ position: 'absolute', ...WANT_AT[i] }}>
          <div className="s2-float" style={{ animationDelay: `${i * 0.9}s` }}>
            <Chip icon={iconFor(overrides?.[`jd.w${i}`] ?? w)} mark={
              <span aria-hidden="true" style={{ position: 'absolute', right: -13, top: -13, width: 36, height: 36, borderRadius: '50%', background: FLAME_D, color: '#FFFFFF', display: 'grid', placeItems: 'center', fontSize: 20, fontWeight: 800, boxShadow: `0 0 0 3px ${TINT}`, opacity: at >= 3 ? 1 : 0, transform: at >= 3 ? 'none' : 'scale(.4)', transition: `opacity .3s ease ${0.1 + i * 0.14}s, transform .45s cubic-bezier(.3,1.5,.5,1) ${0.1 + i * 0.14}s` }}>$</span>
            }><T p={`jd.w${i}`}>{w}</T></Chip>
          </div>
        </Pop>
      ))}
      <Rev on={at === 3} style={{ position: 'absolute', left: 806, top: 458, width: 396 }}>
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
function NightScene({ at = 2, kept = false }) {
  // `kept`: the same night with money already set aside. The bills still get
  // paid, but the tab stays open and Jordan is fine.
  const spent = at >= 2
  const closed = spent && !kept
  return (
    <div style={{ width: 1136, height: 600, position: 'relative' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 600, height: 404, borderRadius: 16, overflow: 'hidden', background: '#FFFFFF', boxShadow: '0 18px 50px rgba(0,59,113,.2)', transform: closed ? 'scale(.95) rotate(-1.2deg)' : 'none', transformOrigin: '30% 60%', transition: 'transform .6s cubic-bezier(.3,1.2,.5,1)' }}>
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
            <span style={num(52, KPB)}><T p="nt.price">$65</T></span>
            <span style={{ fontSize: 24, fontWeight: 600, color: MUTE }}><T p="nt.per">a month</T></span>
          </div>
          <div style={{ position: 'relative', marginTop: 8 }}>
            <span style={{ display: 'block', background: KPB, color: '#FFFFFF', borderRadius: 999, padding: '13px 54px', fontSize: 27, fontWeight: 800, whiteSpace: 'nowrap' }}><T p="nt.btn">Sign up</T></span>
            <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true" style={{ position: 'absolute', right: -8, bottom: -24 }}><path fill="#0D1C3D" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" d="M5 3l14 8.5-6 1.6 3.4 6.6-2.7 1.4-3.4-6.6L5 19z" /></svg>
          </div>
        </div>
        <Pop on={closed} delay={closed ? 0.15 : 0} style={{ position: 'absolute', left: 0, right: 0, top: 176, display: 'flex', justifyContent: 'center' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: FLAME_D, color: '#FFFFFF', borderRadius: 999, padding: '11px 28px 11px 12px', fontSize: 30, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(209,72,12,.35)' }}>
            <span style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,.22)', display: 'grid', placeItems: 'center', flex: 'none' }}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">{cross}</svg></span>
            <T p="nt.closed">Tab closed</T>
          </span>
        </Pop>
      </div>

      <div style={{ position: 'absolute', left: 620, bottom: 0 }}>
        <Person who="jordan" h={470} tag="Jordan" hold="phoneb" r={at === 1 ? 62 : undefined} look={kept ? -1 : at === 0 ? -1 : at === 1 ? 1 : 0} mood={kept ? 'happy' : at === 0 ? 'happy' : at === 1 ? 'worried' : 'sad'} tilt={closed ? 8 : 0} raise={kept && spent ? 'l' : undefined} />
      </div>

      <Pop on={at >= 1} style={{ position: 'absolute', left: 902, top: 168, width: 234, transformOrigin: '20% 100%' }}>
        <div className={at === 1 ? 's2-buzz' : undefined} style={{ position: 'relative', background: CARD, borderRadius: 20, padding: '14px 18px 16px', boxShadow: '0 12px 30px rgba(120,40,0,.18)' }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: 40, bottom: -9, width: 22, height: 22, background: CARD, transform: 'rotate(45deg)', borderRadius: 4 }} />
          <span style={{ ...mono(FLAME_D, 12.5), display: 'block', position: 'relative' }}><T p="nt.from">Message · Mom</T></span>
          <p style={{ ...big(24, TEXT), lineHeight: 1.2, marginTop: 6, position: 'relative' }}><T p="nt.msg">Dad’s been in an accident. Call me.</T></p>
        </div>
      </Pop>

      <Pop on={at >= 1} delay={at === 1 ? 0.5 : 0} style={{ position: 'absolute', left: 1046, bottom: 6 }}><Bills n={5} /></Pop>
      <div style={{ position: 'absolute', left: 940, bottom: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transform: spent ? 'translate(112px,-34px)' : 'none', transition: 'transform .9s cubic-bezier(.4,0,.2,1) .25s' }}>
        <span style={{ background: CARD, color: NAVY, borderRadius: 999, padding: '4px 12px', fontSize: 15, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(0,59,113,.14)', opacity: spent ? 0 : 1, transition: 'opacity .3s ease' }}><T p="nt.saved">$65 saved up</T></span>
        <Coins />
      </div>
    </div>
  )
}
function Night({ at = 2 }) {
  return (
    <div className="s2" style={page(at >= 1 ? WARM : TINT, TEXT, { padding: '44px 72px', transition: 'background .8s ease' })}>
      <span className="s2-rise" style={mono(BLUE)}><T p="nt.ey">One night · this part is our story, not our data</T></span>
      <div className="s2-rise s2-d1" style={{ position: 'absolute', left: 72, top: 96 }}><NightScene at={at} /></div>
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
      <div style={{ position: 'absolute', left: 706, bottom: 0 }} className="s2-up s2-d2"><Person who="derek" h={360} raise={up ? 'l' : undefined} high delay={0.5} /></div>
      <div style={{ position: 'absolute', left: 1030, bottom: 0 }} className="s2-up s2-d3"><Person who="allie" h={360} raise={up ? 'r' : undefined} high delay={1.3} /></div>
      <div style={{ position: 'absolute', left: 866, bottom: 0 }} className="s2-up s2-d1"><Person who="saba" h={390} raise={up ? 'l' : undefined} high /></div>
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
function Equivalent({ at = 1 }) {
  const ask = at >= 1
  return (
  <div className="s2" style={page(MIST, TEXT, { gap: 18, padding: '46px 72px 44px' })}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <span className="s2-rise" style={mono(BLUE)}><T p="eq.ey">The equivalent of what?</T></span>
      <h2 className="s2-rise s2-d1" style={big(62, KPB)}><T p="eq.h3">An allowance.</T></h2>
    </div>
    <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 18, margin: '-4px 0 -6px' }}>
      <span style={{ ...big(31, NAVY), flex: 1, paddingLeft: 6 }}><T p="eq.hl">Not new to health plans.</T></span>
      <span style={{ ...big(31, NAVY), flex: 1, paddingLeft: 6 }}><T p="eq.hr">New to our generation.</T></span>
    </div>
    <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 18, flex: 1, minHeight: 0 }}>
      <div style={{ flex: 1, background: NAVY, borderRadius: 22, padding: '22px 30px 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={mono(FOG, 13)}><T p="eq.ml">Medicare Advantage · for people on Medicare</T></span>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flex: 1, minHeight: 0 }}>
          <Person who="elder" h={300} look={1} delay={0.4} style={{ marginLeft: -30 }} />
          <div style={{ flex: 1, alignSelf: 'center', display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 14 }}>
            <Ring size={176} sw={18} pct={0.66}>
              <span style={num(48, '#FFFFFF')}><T p="eq.n1">66%</T></span>
            </Ring>
            <span style={{ fontSize: 20, lineHeight: 1.26, color: '#FFFFFF', fontWeight: 600 }}><T p="eq.n1l2" b={SKY}>{'of plans: an over-the-counter **allowance**'}</T></span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, borderTop: `2px solid ${LINE}`, paddingTop: 10 }}>
              <span style={num(32, SKY)}><T p="eq.n2">≈$276</T></span>
              <span style={{ fontSize: 15, lineHeight: 1.3, color: FOG }}><T p="eq.n2l">{'a year,\nabout $23 a month'}</T></span>
            </div>
          </div>
        </div>
      </div>
      <div style={{ ...paperCard, borderRadius: 22, flex: 1, padding: '22px 30px 0', display: 'flex', flexDirection: 'column', gap: 4, position: 'relative' }}>
        {/* one click: Jordan asks the question the slide is about */}
        <Pop on={ask} style={{ position: 'absolute', left: 18, top: 44, zIndex: 2, transformOrigin: '30% 100%' }}>
          <div style={{ position: 'relative', background: FLAME_D, borderRadius: 22, padding: '10px 22px 12px', boxShadow: '0 12px 28px rgba(209,72,12,.3)', transform: 'rotate(-3deg)' }}>
            <span aria-hidden="true" style={{ position: 'absolute', left: 62, bottom: -9, width: 22, height: 22, background: FLAME_D, transform: 'rotate(45deg)', borderRadius: 4 }} />
            <span style={{ ...big(30, '#FFFFFF'), whiteSpace: 'nowrap', position: 'relative' }}><T p="eq.say">What about us?!</T></span>
          </div>
        </Pop>
        <span style={mono(BLUE, 13)}><T p="eq.yl">For members 18 to 30 · our market review</T></span>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flex: 1, minHeight: 0 }}>
          <div style={{ width: 219, flex: 'none', display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
            <Person who="jordan" h={ask ? 262 : 300} look={ask ? 0 : 1} mood={ask ? 'sad' : 'calm'} tilt={ask ? 7 : 0} delay={1.1} style={{ marginLeft: -30, transition: 'height .4s ease, width .4s ease' }} />
          </div>
          <div style={{ flex: 1, alignSelf: 'center', display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 14 }}>
            <Ring size={176} sw={18} pct={1} color="#C3D2E2" track="#C3D2E2">
              <span style={num(48, TEXT)}><T p="eq.n4">10</T></span>
            </Ring>
            <span style={{ fontSize: 20, lineHeight: 1.26, color: TEXT, fontWeight: 600 }}><T p="eq.n4l2" b={KPB}>{'offerings reviewed.\n**None built for 18 to 30.**'}</T></span>
            {/* the ten we reviewed, and the space nobody has filled */}
            <div aria-hidden="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 33px)', gap: 6, borderTop: `2px solid ${RULE}`, paddingTop: 12 }}>
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} style={{ height: 24, borderRadius: 7, background: '#C3D2E2' }} />
              ))}
              <span style={{ gridColumn: 'span 2', height: 24, borderRadius: 7, border: `2px dashed ${KPB}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', fontSize: 11.5, fontWeight: 800, color: KPB, whiteSpace: 'nowrap' }}>18 to 30</span>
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
function WhatIf({ at = 1 }) {
  const on = at >= 1
  return (
    <div className="s2" style={page(TINT, TEXT, { padding: '46px 72px 50px 84px', flexDirection: 'row', gap: 46, alignItems: 'center' })}>
      <div style={{ flex: 'none', width: 540, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <span className="s2-rise" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, ...mono(BLUE) }}>
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill={BLUE} /><path fill="#FFFFFF" d="M8.2 7h2.6v10H8.2zM13.2 7h2.6v10h-2.6z" /></svg>
          <T p="wi.fr">Freeze · the night he closed the tab</T>
        </span>
        <div className="s2-rise s2-d1" aria-hidden="true" style={{ width: 540, height: 306, borderRadius: 22, background: on ? '#DCEFF8' : WARM, transition: 'background .8s ease', border: '7px solid #FFFFFF', boxSizing: 'border-box', boxShadow: '0 16px 44px rgba(0,59,113,.18)', position: 'relative', overflow: 'hidden', transform: 'rotate(-1.4deg)' }}>
          <div style={{ position: 'absolute', left: 14, top: 14, transform: 'scale(.45)', transformOrigin: '0 0' }}><NightScene at={2} kept={on} /></div>
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <span className="s2-rise" style={mono(BLUE)}><T p="wi.ey2">Our idea · a student concept</T></span>
        {/* the problem, said once: it goes when the ring fills and the answer arrives */}
        <div className="s2-rise s2-d1" style={{ maxHeight: on ? 0 : 150, opacity: on ? 0 : 1, overflow: 'hidden', transition: 'max-height .6s ease, opacity .35s ease' }}>
          <h2 style={{ ...big(60, FLAME_D), lineHeight: 1.06 }}><T p="wi.h3">{'Nothing\nset aside?!'}</T></h2>
        </div>
        <div className="s2-rise s2-d2" style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 6 }}>
          <Ring size={176} sw={15} pct={on ? 1 : 0} color={KPB} track={on ? RULE : '#9AA7BA'} dashed={!on}>
            <span style={num(44, on ? NAVY : MUTE)}>{on ? <T p="wi.n1">$300</T> : <T p="wi.n0">$0</T>}</span>
            <span style={mono(on ? BLUE : MUTE, 11.5)}>{on ? <T p="wi.l1">a year</T> : <T p="wi.l0">set aside</T>}</span>
          </Ring>
          <Rev on={on} style={{ flex: 1 }}>
            <div style={{ background: NAVY, borderRadius: 18, padding: '18px 22px 20px' }}>
              <p style={{ fontSize: 23, lineHeight: 1.32, color: '#DCE9F4', margin: 0 }}><T p="wi.bar2" b="#FFFFFF">{'**A wellbeing allowance.**\nOn top of the plan. Only for wellbeing.'}</T></p>
            </div>
          </Rev>
        </div>
        <Rev on={on}><span style={mono(MUTE, 11.5)}><T p="wi.foot">$300 is our example. No price has been set.</T></span></Rev>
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
const First = () => (
  <div className="s2" style={page(MIST, TEXT, { gap: 20, padding: '44px 72px 60px', justifyContent: 'center' })}>
    <Trail k={1} />
    <Top eyp="f1.ey" ey="What we tried · 1 of 4" hp="f1.h2" h="Would people even want it?" size={46} />
    <div className="s2-rise s2-d2" style={{ display: 'flex', alignItems: 'stretch' }}>
      <div style={{ ...paperCard, borderRadius: 22, flex: 1.9, padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <span style={mono(BLUE, 13)}><T p="f1.t1b">Five people · pick one</T></span>
        <div style={{ display: 'flex', alignItems: 'stretch', gap: 14, flex: 1 }}>
          <div style={{ flex: 1, borderRadius: 18, background: '#F3F5F8', padding: '22px 16px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center' }}>
            <div style={{ height: 112, display: 'grid', placeItems: 'center' }}><Pack c="#9AA3B2" w={134} /></div>
            <span style={{ ...big(25, MUTE), lineHeight: 1.16 }}><T p="f1.a">{'A bundle someone\npicked for them'}</T></span>
          </div>
          <span style={{ ...mono(MUTE, 14), alignSelf: 'center' }}>or</span>
          <div style={{ flex: 1.25, borderRadius: 18, background: TINT, border: `3px solid ${KPB}`, padding: '20px 16px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
            <div style={{ height: 112, display: 'grid', placeItems: 'center' }}>
              <Ring size={108} sw={11} color={KPB} track={RULE}><span style={{ fontSize: 40, fontWeight: 800, color: NAVY, lineHeight: 1 }}>$</span></Ring>
            </div>
            <span style={{ ...big(25, NAVY), lineHeight: 1.16 }}><T p="f1.b">{'Money\nthey control'}</T></span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginTop: 2 }}>
              <Peeps n={5} size={34} />
              <span style={count(46, BLUE)}><T p="f1.n">5 of 5</T></span>
            </div>
          </div>
        </div>
      </div>
      <Onward />
      <div style={{ flex: 1, background: NAVY, borderRadius: 22, padding: '22px 26px 24px', display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center' }}>
        <span style={mono(SKY, 13)}><T p="f1.kl">What we kept</T></span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ width: 62, height: 62, borderRadius: '50%', background: SKY, display: 'grid', placeItems: 'center', flex: 'none' }}>
            <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke={NAVY} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" d="M5 12.6l4.4 4.4L19 7.4" /></svg>
          </span>
          <span style={{ ...big(38, '#FFFFFF'), lineHeight: 1.08 }}><T p="f1.k">{'The\nallowance'}</T></span>
        </div>
        <p style={{ fontSize: 19.5, lineHeight: 1.36, color: '#DCE9F4', margin: '4px 0 0' }}><T p="f1.ks2">People want to choose.</T></p>
        <span style={{ ...mono(FOG, 11.5), lineHeight: 1.5, borderTop: `1px solid ${LINE}`, paddingTop: 12, marginTop: 4 }}><T p="f1.foot2">Small test · clear answer</T></span>
      </div>
    </div>
  </div>
)

/* 9 · Step two: what goes in it? Two live charts. Round 1 and round 2 sit
   side by side and are never added together. Dental and vision are crossed
   out where they stood: wanted, and usually sold as plans of their own. */
const TAKEN_OUT = ['dental', 'vision']
function Bars({ rows, nameOf, dark, mark = 0, out = [] }) {
  const ink = dark ? '#FFFFFF' : TEXT
  const soft = dark ? FOG : MUTE
  return rows.map((b, i) => {
    const gone = out.includes(b.id)
    const lead = !gone && i < mark
    return (
      <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '2px 0' }}>
        <span style={{ width: 216, flex: 'none', fontSize: 18, fontWeight: lead || gone ? 700 : 500, color: gone ? FLAME_D : lead ? ink : soft, textDecoration: gone ? 'line-through' : 'none', whiteSpace: 'nowrap' }}>{nameOf(b.id)}</span>
        <span style={{ flex: 1, height: 22, background: dark ? NAVY2 : '#E3EAF1', borderRadius: 999, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 999, width: `${b.mean * 100}%`, background: gone ? '#F3B596' : dark ? (lead ? SKY : '#5F93C2') : KPB }} />
          <span style={{ position: 'absolute', left: '50%', top: -4, bottom: -4, borderLeft: `2px dashed ${dark ? FOG : '#8E9AAD'}` }} />
        </span>
        <span style={{ ...num(17.5, gone ? FLAME_D : lead ? SKY : soft), width: 48, flex: 'none', textAlign: 'right', letterSpacing: 0 }}>{Math.round(b.mean * 100)}%</span>
      </div>
    )
  })
}
function Picks() {
  const { r1, r2 } = P.useProof()
  return (
    <div className="s2" style={page(MIST, TEXT, { gap: 16, padding: '46px 72px' })}>
      <Trail k={2} />
      <Top eyp="pk.ey" ey="What we tried · 2 of 4" hp="pk.h2" h="What goes in it? We let people choose." size={41} />
      <div className="s2-rise s2-d2" style={{ display: 'flex', flex: 1, minHeight: 0, alignItems: 'stretch' }}>
        <div style={{ ...paperCard, borderRadius: 20, flex: 1, padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 11, justifyContent: 'center' }}>
          <span style={mono(BLUE, 13)}>Round 1 · {r1.n} aged 18 to 30 · live</span>
          {r1.n === 0
            ? <p style={{ fontSize: 20, color: TEXT, margin: 0 }}>Round 1 is loading.</p>
            : <Bars rows={r1.benefits} nameOf={(id) => BENEFIT_BY_ID[id]?.name || id} out={TAKEN_OUT} />}
          <p style={{ fontSize: 19, lineHeight: 1.36, color: TEXT, margin: '8px 0 0', fontWeight: 500 }}>
            <T p="pk.out2" b={FLAME_D}>**Dental and vision:** usually plans of their own. Taken out.</T>
          </p>
        </div>
        <Onward />
        <div style={{ flex: 1.04, background: NAVY, borderRadius: 20, padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
          <span style={mono(SKY, 13)}>Round 2, without them · {r2.n} aged 18 to 30 · live</span>
          {r2.n === 0
            ? <p style={{ fontSize: 20, color: '#FFFFFF', margin: 0 }}>Round 2 is collecting.</p>
            : <Bars rows={r2.benefits} nameOf={(id) => R2_BY_ID[id]?.name || id} dark mark={2} />}
          <span style={{ fontSize: 13.5, lineHeight: 1.4, color: FOG, marginTop: 4 }}><T p="ch.cap2">How often each benefit was in the picked package. Dashed line: an even split. Small sample: a direction, not a ranking.</T></span>
        </div>
      </div>
      <div className="s2-rise s2-d3" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', paddingLeft: 10 }}>
        <span style={mono(BLUE)}><T p="pk.rl">What we kept</T></span>
        {/* Everyday health is the lead idea, so it is listed first. */}
        <span style={{ background: NAVY, color: SKY, borderRadius: 999, padding: '9px 20px', fontSize: 19, fontWeight: 700 }}><T p="ch.c1">Everyday health · in no plan we reviewed</T></span>
        <span style={{ background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '9px 20px', fontSize: 19, fontWeight: 700 }}><T p="ch.c2">Mental wellbeing</T></span>
        <span style={{ background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '9px 20px', fontSize: 19, fontWeight: 700 }}><T p="ch.c3">Physical wellbeing</T></span>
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
          <span style={{ fontSize: 17, fontWeight: 700, color: '#FFD9C2' }}><T p="fl.below2">The button: down here, below the screen</T></span>
          <span aria-hidden="true" style={{ background: '#1B3A8C', color: '#FFFFFF', borderRadius: 999, padding: '7px 16px', fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', opacity: 0.8 }}>See what is included →</span>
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
          <p style={{ ...big(29, '#FFFFFF'), lineHeight: 1.16, marginTop: 8 }}><T p="fl.t1b">Button too hard to find.</T></p>
        </div>
        <Rev on={fixed}>
          <span style={mono(SKY, 13)}><T p="fl.l2">What we changed</T></span>
          <p style={{ ...big(29, '#FFFFFF'), lineHeight: 1.16, marginTop: 8 }}><T p="fl.t2b">Moved to the first screen, within the week.</T></p>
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
const PICS = [
  // The subscriber ticks one more box on the form they are already filling in.
  <>
    <div style={{ position: 'absolute', left: -8, bottom: 0 }}><Person who="mom" h={196} look={1} r={52} /></div>
    <div style={{ ...slip, position: 'absolute', left: 150, top: 26, width: 190, padding: '24px 16px 16px', display: 'flex', flexDirection: 'column', gap: 11 }}>
      <span aria-hidden="true" style={{ position: 'absolute', left: '50%', top: -9, width: 58, height: 20, marginLeft: -29, borderRadius: 7, background: '#677083' }} />
      <span style={{ ...mono(MUTE, 11.5) }}><T p="mo.f0">Enrollment form</T></span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Box on /><span style={{ fontSize: 17, fontWeight: 600, color: MUTE }}><T p="mo.f1">Health plan</T></span></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: TINT, borderRadius: 10, padding: '8px 8px', margin: '0 -8px' }}><Box on /><span style={{ fontSize: 17, fontWeight: 800, color: NAVY, lineHeight: 1.15 }}><T p="mo.f2">Wellbeing allowance</T></span></div>
    </div>
  </>,
  // Later in the year, the household gets a message.
  <>
    <div style={{ position: 'absolute', left: -14, bottom: 0 }}><Person who="mom" h={172} look={1} /></div>
    <div style={{ position: 'absolute', left: 62, bottom: 0 }}><Person who="jordan" h={172} look={1} /></div>
    <div style={{ position: 'absolute', left: 196, top: 22, width: 150, height: 240, borderRadius: 24, background: '#14161D', padding: 8, boxSizing: 'border-box' }}>
      <div style={{ width: '100%', height: '100%', borderRadius: 17, background: '#DCEBF5', padding: '26px 8px 0', boxSizing: 'border-box' }}>
        <div style={{ ...slip, borderRadius: 12, padding: '10px 10px 11px', display: 'flex', flexDirection: 'column', gap: 7 }}>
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
  </>,
  // At 26 he moves to his own plan, and what is left goes with him.
  <>
    <div style={{ position: 'absolute', left: -22, bottom: 0 }}><Person who="jordan" h={190} look={1} /></div>
    <span style={{ position: 'absolute', left: 84, top: 10, width: 52, height: 52, borderRadius: '50%', background: '#FEC941', color: TEXT, display: 'grid', placeItems: 'center', fontSize: 23, fontWeight: 800, boxShadow: '0 6px 14px rgba(0,59,113,.2)' }}><T p="mo.age">26</T></span>
    <div style={{ position: 'absolute', left: 128, top: 60, right: 8, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <PlanCard c="#9AA3B2" p="mo.p1">Parent’s plan</PlanCard>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, marginTop: 4 }}>
        <Ring size={44} sw={6} color={KPB} track={RULE}><span style={{ fontSize: 16, fontWeight: 800, color: NAVY, lineHeight: 1 }}>$</span></Ring>
        <svg width="40" height="18" viewBox="0 0 40 18"><path fill="none" stroke={KPB} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" d="M3 9h32M28 3l7 6-7 6" /></svg>
      </div>
      <PlanCard c={KPB} p="mo.p2">His own plan</PlanCard>
    </div>
  </>,
]
const MOMENTS = [
  ['1', 'Open enrollment', 'The subscriber adds it'],
  ['2', 'After enrollment', 'Offered to the household'],
  ['3', 'At 26', 'The balance rolls over'],
]
const Moments = () => (
  <div className="s2" style={page(MIST, TEXT, { gap: 20, padding: '44px 72px 0' })}>
    <Trail k={4} />
    <Top eyp="mo.ey2" ey="What we would try next · 4 of 4 · not yet tested" hp="rc.h2" h="Three moments to offer it." size={48} />
    <div className="s2-rise s2-d2" style={{ position: 'relative', display: 'flex', gap: 16, alignItems: 'stretch' }}>
      {/* one line through the three moments: this is time passing */}
      <span aria-hidden="true" style={{ position: 'absolute', left: 14, right: 10, top: 233, borderTop: `4px solid ${KPB}` }} />
      <svg aria-hidden="true" width="18" height="22" viewBox="0 0 18 22" style={{ position: 'absolute', right: -2, top: 224 }}><path fill={KPB} d="M2 1l15 10L2 21z" /></svg>
      {MOMENTS.map(([n, lab, h], i) => (
        <div key={n} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, position: 'relative' }}>
          <div aria-hidden="true" style={{ height: 206, borderRadius: 16, background: TINT, position: 'relative', overflow: 'hidden' }}>{PICS[i]}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 38, height: 38, borderRadius: '50%', background: KPB, color: '#FFFFFF', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: 20, fontWeight: 500, flex: 'none', boxShadow: `0 0 0 4px ${MIST}` }}>{n}</span>
            <span style={{ ...big(27, NAVY), background: MIST, padding: '0 10px 0 2px' }}><T p={`rc.m${n}`}>{lab}</T></span>
          </div>
          <p style={{ fontSize: 21, fontWeight: 500, lineHeight: 1.2, color: MUTE, margin: '0 0 0 48px' }}><T p={`rc.s${n}`}>{h}</T></p>
        </div>
      ))}
    </div>
    <div className="s2-rise s2-d3" style={{ display: 'flex', alignItems: 'flex-end', gap: 6, flex: 1, minHeight: 0 }}>
      <Person who="jordan" h={150} look={1} tag="Jordan" style={{ marginLeft: 150 }} />
      <div style={{ alignSelf: 'center', position: 'relative', background: CARD, borderRadius: 24, padding: '16px 30px 14px', boxShadow: '0 12px 34px rgba(0,59,113,.12)', marginBottom: 8 }}>
        <span aria-hidden="true" style={{ position: 'absolute', left: -9, top: '50%', width: 24, height: 24, marginTop: -12, background: CARD, transform: 'rotate(45deg)', borderRadius: 4 }} />
        <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 30, fontWeight: 500, lineHeight: 1.2, color: TEXT, margin: 0, position: 'relative', whiteSpace: 'nowrap' }}>
          <T p="rc.q2">“…if money isn’t used here, it can roll over to the next.”</T>
        </p>
        <span style={{ ...mono(MUTE, 12), display: 'block', marginTop: 8 }}><T p="rc.qw2">Jordan, in our interview</T></span>
      </div>
    </div>
  </div>
)

/* 7 · The tool behind every number: the research site, live. The four things
   it does are on the left, with what it holds today counted live under them.
   One click per page: live results, the interview question sets, then the
   market review, and the matching line on the left lights up. Results and
   market open in the site's read-only view; the question sets are a team
   page, shown without its menus. */
// In the order the work happened: we talked to people, tested with a flyer
// and a survey, read the results, and compared the market.
const PAGES = [
  ['Interview log', '/interviews/log?embed=1', 'glide'],
  ['Flyer and survey', '/offer?test=1&quiet=1'],
  ['Live results', '/findings?embed=1'],
  ['Market review', '/market?embed=1', 'tour'],
]
const TOOLS = [
  ['Interview log', 'Notes and quotes in one place.', <path d="M20 14.5a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z" />],
  ['Flyer and choice survey', 'What a participant sees, start to finish.', <path d="M4 5h6.5v14H4zM13.5 5H20v14h-6.5zM15.3 12.3l1.3 1.4 2.2-2.7" />],
  ['Live results', 'Every answer, as it happens.', <path d="M5 19v-7M12 19V5M19 19v-10" />],
  ['Market review', 'Ten offerings, side by side.', <path d="M4 5h16v14H4zM4 10h16M9.5 5v14M14.8 5v14" />],
]
// The market review is toured a section at a time, then comes back to rest on
// the national table. Sections about price are left out of the tour.
const TOUR = ['opportunity', 'national', 'california', 'works', 'survey']
const TOUR_END = 'national'
/* Moves a page of the site while the presenter talks. The interview log
   glides slowly to its end and stops. The market review goes one section at
   a time with a pause on each. It only runs on the live slide, starts again
   each time the page is shown, and stops the moment someone scrolls by hand. */
function useTour(frames, at, live) {
  useEffect(() => {
    const kind = PAGES[at]?.[2]
    const f = frames.current[at]
    if (!live || !kind || !f) return undefined
    let stop = false, raf = 0
    const timers = []
    const wait = (ms) => new Promise((r) => timers.push(setTimeout(r, ms)))
    const el = () => { try { return f.contentDocument?.scrollingElement || null } catch { return null } }
    const glide = (to, ms, ease) => new Promise((done) => {
      const e = el()
      if (!e) { done(); return }
      const from = e.scrollTop, t0 = performance.now()
      const tick = (t) => {
        if (stop) { done(); return }
        const k = Math.min(1, (t - t0) / ms)
        e.scrollTop = from + (to - from) * (ease ? k * k * (3 - 2 * k) : k)
        if (k < 1) raf = requestAnimationFrame(tick); else done()
      }
      raf = requestAnimationFrame(tick)
    })
    const byHand = () => { stop = true }
    let win = null
    ;(async () => {
      // wait until the page has its content
      for (let i = 0; i < 60 && !stop; i++) {
        const e = el()
        if (e && e.scrollHeight > e.clientHeight + 60) break
        await wait(250)
      }
      const e = el()
      if (stop || !e) return
      try { win = f.contentWindow; win.addEventListener('wheel', byHand, { passive: true }); win.addEventListener('pointerdown', byHand) } catch { /* not reachable */ }
      e.scrollTop = 0
      await wait(1400)
      if (kind === 'glide') {
        const max = e.scrollHeight - e.clientHeight
        await glide(max, Math.max(9000, Math.min(26000, (max / 95) * 1000)))
      } else {
        const topOf = (id) => {
          const n = f.contentDocument.getElementById(id)
          return n ? Math.max(0, Math.min(e.scrollHeight - e.clientHeight, n.getBoundingClientRect().top + e.scrollTop - 84)) : null
        }
        for (const id of [...TOUR, TOUR_END]) {
          if (stop) return
          const y = topOf(id)
          if (y == null) continue
          await glide(y, 1300, true)
          await wait(2400)
        }
      }
    })()
    return () => {
      stop = true
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      try { win?.removeEventListener('wheel', byHand); win?.removeEventListener('pointerdown', byHand) } catch { /* gone */ }
    }
  }, [frames, at, live])
}
function Site({ at = 2, live = false }) {
  const { counts } = useFindings()
  const frames = useRef([])
  useTour(frames, at, live)
  // Each count shows once the site has it. The last is everything added up:
  // interviews, the first survey, and both rounds of the choice test.
  const cells = [
    counts.interviews ? [counts.interviews, 'tl.c1', 'interviews', 1] : null,
    counts.survey ? [counts.survey, 'tl.c2', 'survey responses', 1] : null,
    counts.total ? [counts.total, 'tl.c4', 'responses in all, with both choice tests', 1.5] : null,
  ].filter(Boolean)
  const ease = 'background .35s ease, box-shadow .35s ease, color .35s ease'
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { flexDirection: 'row', gap: 28, padding: '36px 48px 36px 82px', alignItems: 'stretch' })}>
      <div style={{ flex: 'none', width: 396, display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center' }}>
        <span className="s2-rise" style={mono(SKY)}><T p="tl.ey">The tool behind every number</T></span>
        <h2 className="s2-rise s2-d1" style={{ ...big(34, '#FFFFFF'), lineHeight: 1.08 }}><T p="tl.h3">{'Our own research site.\nIt stays with our partner.'}</T></h2>
        <div className="s2-rise s2-d2" style={{ display: 'flex', flexDirection: 'column', gap: 4, margin: '2px -12px 0' }}>
          {TOOLS.map(([h, d, ico], i) => {
            const on = i === at
            return (
              <div key={h} style={{ display: 'flex', gap: 13, alignItems: 'center', padding: '8px 12px', borderRadius: 14, background: on ? NAVY2 : 'transparent', boxShadow: `inset 0 0 0 1.5px ${on ? SKY : 'transparent'}`, transition: ease }}>
                <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 11, background: on ? SKY : NAVY2, color: on ? NAVY : SKY, display: 'grid', placeItems: 'center', flex: 'none', transition: ease }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{ico}</svg>
                </span>
                <div>
                  <p style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.2, color: '#FFFFFF', margin: 0 }}><T p={`tl.on${i}`}>{h}</T></p>
                  <p style={{ fontSize: 15.5, lineHeight: 1.28, color: '#CFE0EF', margin: '1px 0 0' }}><T p={`tl.od${i}`}>{d}</T></p>
                </div>
              </div>
            )
          })}
        </div>
        {cells.length > 0 && (
          <div className="s2-rise s2-d3" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={mono(SKY, 11.5)}><T p="tl.cl">In it today · counted live</T></span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'stretch' }}>
              {cells.map(([n, p, l, w]) => (
                <div key={p} style={{ flex: w, minWidth: 0, background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 12, padding: '9px 12px 9px' }}>
                  <span style={{ ...num(30, SKY), display: 'block', whiteSpace: 'nowrap' }}>{n}</span>
                  <span style={{ display: 'block', fontSize: 12.5, lineHeight: 1.25, fontWeight: 600, color: '#DCE9F4', marginTop: 5 }}><T p={p}>{l}</T></span>
                </div>
              ))}
            </div>
          </div>
        )}
        <p className="s2-rise s2-d3" style={{ fontSize: 17, lineHeight: 1.34, color: SKY, fontWeight: 600, margin: '2px 0 0' }}><T p="tl.f2">Another question or age group? It runs again.</T></p>
      </div>
      <div className="s2-rise s2-d2" style={{ flex: 1, minWidth: 0, borderRadius: 14, overflow: 'hidden', background: '#FFFFFF', display: 'flex', flexDirection: 'column', boxShadow: '0 22px 60px rgba(0,0,0,.45)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, padding: '8px 12px 0', background: '#DDE1E7' }}>
          <div style={{ display: 'flex', gap: 7, alignSelf: 'center', marginRight: 6, paddingBottom: 8 }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 11, height: 11, borderRadius: '50%', background: '#B4BAC6' }} />)}</div>
          {PAGES.map(([name], i) => (
            <span key={name} style={{ fontSize: 14.5, fontWeight: 700, padding: '8px 15px 9px', borderRadius: '10px 10px 0 0', background: i === at ? '#FFFFFF' : 'transparent', color: i === at ? NAVY : MUTE, whiteSpace: 'nowrap' }}><T p={`tl.og${i}`}>{name}</T></span>
          ))}
        </div>
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          {PAGES.map(([name, src], i) => (
            <iframe key={src} ref={(n) => { frames.current[i] = n }} title={`The research site, live: ${name}`} src={src} style={{ position: 'absolute', left: 0, top: 0, width: '151.52%', height: '151.52%', border: 0, transform: 'scale(.66)', transformOrigin: '0 0', opacity: i === at ? 1 : 0, pointerEvents: i === at ? 'auto' : 'none', transition: 'opacity .3s ease' }} />
          ))}
        </div>
      </div>
    </div>
  )
}

/* 12 · Back to Jordan: how he is doing a few weeks on, and the friend who
   shows him where the allowance is in his plan. Still our story, and it says
   so. It is where the talk turns from what we learned to what we built. */
const ROSE = '#B83A5E'
function Back({ at = 2, live = false }) {
  const { overrides } = useDeckContent()
  const here = at >= 1
  const lifted = at >= 2
  const [moving, setMoving] = useState(false)
  useEffect(() => {
    if (!live || !here) { setMoving(false); return undefined }
    setMoving(true)
    const t = setTimeout(() => setMoving(false), 1500)
    return () => clearTimeout(t)
  }, [live, here])
  const fade = { transition: 'opacity .6s ease' }
  return (
    <div className="s2" style={page(lifted ? TINT : '#E9EDF2', TEXT, { padding: '44px 72px', transition: 'background .8s ease' })}>
      <span className="s2-rise" style={mono(BLUE)}><T p="bk.ey">Back to Jordan · our story, not our data</T></span>
      <div className="s2-rise s2-d1" style={{ position: 'relative', height: 60, marginTop: 10 }}>
        <p style={{ ...serif(48, NAVY), position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', opacity: lifted ? 0 : 1, ...fade }}><T p="bk.c0">A few weeks later.</T></p>
        <p style={{ ...serif(48, KPB), position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', opacity: lifted ? 1 : 0, ...fade }}><T p="bk.c2">$300 a year, already set aside.</T></p>
      </div>

      {/* the three things he wanted: not happening, then happening */}
      <div className="s2-rise s2-d2" style={{ position: 'absolute', left: 88, top: 232, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14 }}>
        {WANTS.map((w, i) => (
          <Chip key={i} off={!lifted} icon={iconFor(overrides?.[`jd.w${i}`] ?? w)} mark={
            <span aria-hidden="true" style={{ position: 'absolute', right: -12, top: -12, width: 34, height: 34, borderRadius: '50%', background: lifted ? KPB : FLAME_D, display: 'grid', placeItems: 'center', boxShadow: '0 0 0 3px #FFFFFF', transition: `background .4s ease ${i * 0.15}s` }}>
              <svg width="18" height="18" viewBox="0 0 24 24">{lifted ? tick : cross}</svg>
            </span>
          }><T p={`jd.w${i}`}>{w}</T></Chip>
        ))}
      </div>

      {/* the gym bag that has not moved */}
      <svg aria-hidden="true" width="150" height="96" viewBox="0 0 150 96" style={{ position: 'absolute', left: 250, bottom: 8, opacity: lifted ? 0 : 1, ...fade }}>
        <ellipse cx="75" cy="90" rx="66" ry="5" fill="#00223F" opacity=".12" />
        <path fill="none" stroke="#1C2333" strokeWidth="6" strokeLinecap="round" d="M48 38Q75 -6 102 38" />
        <rect x="8" y="30" width="134" height="58" rx="27" fill="#FEC941" stroke="rgba(0,10,30,.2)" strokeWidth="1.4" />
        <rect x="8" y="52" width="134" height="10" fill="#D9A21B" />
      </svg>

      <div style={{ position: 'absolute', left: 430, bottom: 0 }}>
        <Person who="jordan" h={440} tag="Jordan" mood={lifted ? 'happy' : at === 1 ? 'calm' : 'sad'} tilt={at === 0 ? 9 : 0} look={here ? 1 : 0} raise={lifted ? 'r' : undefined} holdL={lifted ? 'bag' : undefined} l={at === 0 ? 3 : undefined} r={at === 0 ? 3 : undefined} />
      </div>

      {/* a cloud over him, and then the ring */}
      <div aria-hidden="true" style={{ position: 'absolute', left: 520, top: 172, width: 186, opacity: lifted ? 0 : here ? 0.55 : 1, ...fade }}>
        <svg width="186" height="96" viewBox="0 0 186 96" style={{ display: 'block', overflow: 'visible' }}>
          <path fill="#8E9AAD" d="M46 88a32 32 0 0 1-4-63.7A44 44 0 0 1 126 22a34 34 0 0 1 14 66z" />
        </svg>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 26, height: 30 }}>
          {[0, 0.5, 1].map((d) => <span key={d} className="s2-drop" style={{ animationDelay: `${d}s`, width: 5, height: 14, borderRadius: 3, background: '#8E9AAD', display: 'block' }} />)}
        </div>
      </div>
      <Pop on={lifted} delay={lifted ? 0.2 : 0} style={{ position: 'absolute', left: 537, top: 142 }}>
        <Ring size={152} sw={13} color={KPB} track={RULE}>
          <span style={num(38, NAVY)}><T p="bk.n">$300</T></span>
          <span style={mono(BLUE, 10.5)}><T p="bk.nl">a year</T></span>
        </Ring>
      </Pop>

      {/* the friend */}
      <div aria-hidden="true" style={{ position: 'absolute', left: 872, bottom: 0, transform: `translateX(${here ? 0 : 560}px)`, transition: 'transform 1.4s cubic-bezier(.2,.5,.3,1)' }}>
        <Person who="friend" h={420} holdL="phone" l={moving ? undefined : 56} look={-1} walking={moving} delay={0.6} />
      </div>
      <Pop on={here} delay={here && live ? 1.2 : 0} style={{ position: 'absolute', left: 764, top: 132, width: 430, transformOrigin: '70% 100%' }}>
        <div style={{ position: 'relative', background: ROSE, borderRadius: 26, padding: '18px 26px 20px', boxShadow: '0 14px 36px rgba(120,20,50,.25)' }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: 276, bottom: -11, width: 28, height: 28, background: ROSE, transform: 'rotate(45deg)', borderRadius: 5 }} />
          <p style={{ ...big(29, '#FFFFFF'), lineHeight: 1.2, position: 'relative' }}><T p="bk.say">“Hey, have you turned this on? It’s in your plan.”</T></p>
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
/* `at` is the clicker: 0 the phone alone, close up, with the switch off.
   1 Jordan turns it on. 2 he opens physical wellbeing. 3 the gym is paid for.
   4 the phone steps aside and we are back with Jordan, lifting, and the QR
   code for the room. Every tap the phone makes is shown on it. */
function Demo({ at = 4 }) {
  const ref = useRef(null)
  const { stage, left } = usePhone(ref)
  const on = stage >= 2
  const paid = stage === 3
  const zoom = at < 4
  const fade = (show, d = 0) => ({ opacity: show ? 1 : 0, pointerEvents: show ? 'auto' : 'none', transition: `opacity .6s ease ${d}s` })
  return (
    <div className="s2" style={page(MIST, TEXT, { padding: 0 })}>
      {/* close up: the three steps on the left, the balance on the right */}
      <div style={{ position: 'absolute', left: 82, top: 0, bottom: 0, width: 360, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18, ...fade(zoom) }}>
        <span style={mono(BLUE)}><T p="dm.ey3">What we built · a working prototype</T></span>
        {STEPS.map((h, i) => {
          const now = i + 1 === stage
          const done = i + 1 < stage || (paid && i === 2)
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: now || done ? 1 : 0.45, transition: 'opacity .4s ease' }}>
              <span style={{ width: 58, height: 58, borderRadius: '50%', background: done ? KPB : now ? NAVY : '#B9C3D1', color: '#FFFFFF', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: 27, fontWeight: 500, flex: 'none', transition: 'background .3s ease', boxShadow: now && !done ? `0 0 0 5px ${SKY}` : 'none' }}>
                {done ? <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">{tick}</svg> : i + 1}
              </span>
              <span style={{ ...big(now ? 36 : 30, now ? NAVY : TEXT), lineHeight: 1.1, transition: 'font-size .3s ease' }}><T p={`dm.s${i + 1}`}>{h}</T></span>
            </div>
          )
        })}
      </div>
      <div style={{ position: 'absolute', right: 70, top: 0, bottom: 0, width: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, ...fade(zoom) }}>
        <Ring size={270} sw={22} pct={on ? left / 300 : 0} color={KPB} track={on ? RULE : '#9AA7BA'} dashed={!on}>
          <span style={num(76, on ? NAVY : MUTE)}>${on ? left : 0}</span>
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

      {/* stepped back: Jordan, and the room's turn */}
      <div style={{ position: 'absolute', left: 82, top: 38, bottom: 38, width: 772, display: 'flex', flexDirection: 'column', gap: 16, justifyContent: 'center', ...fade(!zoom, zoom ? 0 : 0.35) }}>
        <span style={mono(BLUE)}><T p="dm.ey2">What we built · live · how a pilot could work</T></span>
        <div aria-hidden="true" style={{ position: 'relative', height: 300, background: TINT, borderRadius: 24, overflow: 'hidden' }}>
          <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 34, background: '#D3E7F2' }} />
          <span style={{ position: 'absolute', left: 20, top: 16, display: 'inline-flex', alignItems: 'center', gap: 8, background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '6px 16px 6px 12px', fontSize: 16, fontWeight: 800, letterSpacing: '1px', opacity: on ? 1 : 0, transition: 'opacity .5s ease' }}><Dumbbell size={20} c="#FFFFFF" />GYM</span>
          <div style={{ position: 'absolute', left: 6, bottom: 4 }}><Person who="friend" h={236} look={1} hold={on ? undefined : 'phone'} r={on ? undefined : 56} raise={paid && !zoom ? 'l' : undefined} delay={0.5} /></div>
          <div style={{ position: 'absolute', left: 216, bottom: 4 }}>
            <Person who="jordan" h={282} tag="Jordan" look={on ? 1 : -1} mood={on ? 'happy' : 'calm'} raise={paid && !zoom ? 'both' : undefined} hold={paid ? 'weight' : undefined} holdL={paid ? 'weight' : undefined} />
          </div>
          <div style={{ position: 'absolute', right: 34, top: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <Ring size={190} sw={16} pct={on ? left / 300 : 0} color={KPB} track={on ? RULE : '#9AA7BA'} dashed={!on}>
              <span style={num(50, on ? NAVY : MUTE)}>${on ? left : 0}</span>
              <span style={mono(on ? BLUE : MUTE, 12)}>{on ? 'left this year' : 'set aside'}</span>
            </Ring>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: KPB, color: '#FFFFFF', borderRadius: 999, padding: '5px 16px 5px 6px', fontSize: 17, fontWeight: 800, opacity: paid ? 1 : 0, transform: paid ? 'none' : 'scale(.6)', transition: 'opacity .35s ease, transform .5s cubic-bezier(.3,1.5,.5,1)' }}>
              <span style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(255,255,255,.25)', display: 'grid', placeItems: 'center' }}><svg width="15" height="15" viewBox="0 0 24 24">{tick}</svg></span>
              Paid
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: NAVY, borderRadius: 18, padding: '14px 26px 14px 14px' }}>
          <span style={{ display: 'block', borderRadius: 10, overflow: 'hidden', flex: 'none', lineHeight: 0 }}>{cloneElement(P.TRY_QR, { width: 150, height: 150 })}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={big(40, SKY)}><T p="dm.qr2">{'Your turn.\nScan and spend the $300.'}</T></span>
            <span style={{ fontSize: 15, lineHeight: 1.4, color: FOG }}><T p="dm.foot2">A student concept. Example prices. No plan’s name on it.</T></span>
          </div>
        </div>
      </div>

      {/* one phone: in the middle while it is being used, then off to the side */}
      <div ref={ref} style={{ position: 'absolute', top: 43, left: zoom ? 478 : 894, width: 326, height: 634, transform: zoom ? 'scale(1.07)' : 'none', transformOrigin: '50% 50%', transition: 'left 1s cubic-bezier(.4,0,.2,1), transform 1s cubic-bezier(.4,0,.2,1)' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(.96)', transformOrigin: '0 0' }}>
          <Prototype hands name="Jordan" drive={Math.min(at, 3)} />
        </div>
      </div>
    </div>
  )
}

/* 14 · What our partner could do next. A recommendation, marked as one. The
   slide carries the headline, three steps and two numbers; the reasons are
   said out loud. */
function Next() {
  const n = M.useFinished()
  const Do = ({ k, h }) => (
    <div style={{ flex: 1, background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 20, padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 18 }}>
      <span style={{ width: 64, height: 64, borderRadius: '50%', background: SKY, color: NAVY, display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: 31, fontWeight: 500, flex: 'none' }}>{k}</span>
      <p style={{ ...big(30, '#FFFFFF'), lineHeight: 1.1 }}><T p={`nx.d${k}`}>{h}</T></p>
    </div>
  )
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { gap: 22, padding: '46px 72px', justifyContent: 'center' })}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span className="s2-rise" style={mono(SKY)}><T p="nx.ey2">Our recommendation · a student recommendation, not a Kaiser Permanente decision</T></span>
        <h2 className="s2-rise s2-d1" style={{ ...big(60, '#FFFFFF'), lineHeight: 1.04 }}><T p="nx.h2" b={SKY}>{'Pilot a **wellbeing allowance**\nfor members 18 to 30.'}</T></h2>
      </div>
      <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
        <Do k="1" h={'One\nconversation'} />
        <Do k="2" h={'One\npilot moment'} />
        <Do k="3" h={'The pilot\nsets the price'} />
      </div>
      <div className="s2-rise s2-d3" style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
        <div style={{ flex: 1.15, background: SKY, borderRadius: 20, padding: '0 26px 0 6px', display: 'flex', alignItems: 'flex-end', gap: 6 }}>
          <Person who="jordan" h={200} raise="both" hold="weight" holdL="weight" style={{ marginTop: 14 }} />
          <div style={{ alignSelf: 'center', display: 'flex', flexDirection: 'column', gap: 6, padding: '18px 0' }}>
            <span style={mono(NAVY, 13)}><T p="nx.wl">Why it fits</T></span>
            <p style={{ ...big(50, NAVY), lineHeight: 1.04 }}><T p="nx.w2">Prevention.</T></p>
            <p style={{ fontSize: 21, fontWeight: 600, lineHeight: 1.24, color: NAVY, margin: 0 }}><T p="nx.w3">Staying well, before care is needed.</T></p>
          </div>
        </div>
        <div style={{ flex: 1, border: `1px solid ${LINE}`, borderRadius: 20, padding: '18px 10px', display: 'flex', alignItems: 'center' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', padding: '0 12px' }}>
            <span style={count(58, SKY)}><T p="nx.e1n">5 of 5</T></span>
            <span style={{ fontSize: 19, fontWeight: 600, lineHeight: 1.24, color: '#DCE9F4' }}><T p="nx.e1c">chose the allowance</T></span>
          </div>
          <span aria-hidden="true" style={{ alignSelf: 'stretch', borderLeft: `1px solid ${LINE}` }} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', padding: '0 12px' }}>
            <span style={count(58, SKY)}>{dash(n)}</span>
            <span style={{ fontSize: 19, fontWeight: 600, lineHeight: 1.24, color: '#DCE9F4' }}><T p="nx.e2c">finished it on their own</T></span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* 15 · The close, and the team. Jordan walks back into the gym with what is
   left of the allowance, and the room is asked what it would do with the
   rest. The slide stays up for questions, so the three of us are the
   picture: large photos, names and links, with the prototype one scan away.
   A link shows once there is a real one. */
function End({ live = false }) {
  const { overrides, editing } = useDeckContent()
  const hasLink = (i) => { const v = String(overrides?.[`tm.k${i}`] ?? PEOPLE[i].link).trim(); return v !== '' && v !== LINK_TO_FILL }
  const there = useBeat(350, live)
  const [moving, setMoving] = useState(live)
  useEffect(() => {
    if (!live) { setMoving(false); return undefined }
    const t = setTimeout(() => setMoving(false), 2500)
    return () => clearTimeout(t)
  }, [live])
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { padding: '30px 72px 42px', gap: 20, justifyContent: 'center' })}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 30 }}>
        <div>
          <span className="s2-rise" style={mono(FOG)}><T p="tm.ey">Thank you · we would love your questions</T></span>
          <p className="s2-rise s2-d1" style={{ ...serif(56, '#FFFFFF'), marginTop: 12, lineHeight: 1.06 }}><T p="en.q">{'What would you use\nthe rest for?'}</T></p>
        </div>
        <div className="s2-rise s2-d2" aria-hidden="true" style={{ flex: 'none', width: 520, height: 190, borderRadius: 24, background: TINT, position: 'relative', overflow: 'hidden' }}>
          <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 26, background: '#D3E7F2' }} />
          {/* the gym, with its door open */}
          <span style={{ position: 'absolute', right: 30, bottom: 26, width: 104, height: 140, borderRadius: '16px 16px 0 0', background: '#FFF1BF', border: `7px solid ${NAVY}`, borderBottom: 0, boxSizing: 'border-box' }} />
          <span style={{ position: 'absolute', right: 36, top: 7, zIndex: 1, boxShadow: `0 0 0 4px ${TINT}`, display: 'inline-flex', alignItems: 'center', gap: 7, background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '5px 14px 5px 11px', fontSize: 15, fontWeight: 800, letterSpacing: '1px' }}><Dumbbell size={19} c="#FFFFFF" />GYM</span>
          <div style={{ position: 'absolute', left: 14, top: 14 }}>
            <Ring size={108} sw={10} pct={235 / 300} color={KPB} track={RULE}>
              <span style={num(30, NAVY)}><T p="en.n">$235</T></span>
              <span style={mono(BLUE, 9.5)}><T p="en.nl">left</T></span>
            </Ring>
          </div>
          <div style={{ position: 'absolute', left: 246, bottom: 8, transform: `translateX(${there ? 0 : -330}px)`, transition: 'transform 2.2s cubic-bezier(.3,.3,.4,1)' }}>
            <Person who="jordan" h={168} holdL="bag" walking={moving} look={1} raise={moving ? undefined : 'r'} wave />
          </div>
        </div>
      </div>
      <div className="s2-rise s2-d3" style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
        {PEOPLE.map((p, i) => (
          <div key={p.id} style={{ flex: 1, minWidth: 0, background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 22, padding: '22px 14px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Photo src={p.photo} name={p.name} size={232} ring={SKY} gap={NAVY2} />
              <Face who={p.id} size={64} bg={TINT} ring={NAVY2} style={{ position: 'absolute', right: -10, bottom: -6 }} />
            </div>
            <p style={{ ...big(25, '#FFFFFF'), lineHeight: 1.14, marginTop: 22 }}><T p={`tm.n${i}`}>{p.name}</T></p>
            <p style={{ fontSize: 15.5, lineHeight: 1.3, color: FOG, margin: '5px 0 0' }}><T p={`tm.s${i}`}>{p.study}</T></p>
            {(editing || hasLink(i)) && <p style={{ fontSize: 14, color: SKY, margin: '4px 0 0', fontWeight: 600, overflowWrap: 'anywhere' }}><T p={`tm.k${i}`}>{p.link}</T></p>}
          </div>
        ))}
        <div style={{ flex: 'none', width: 190, background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 22, padding: '22px 16px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 16 }}>
          <span style={{ display: 'block', borderRadius: 14, overflow: 'hidden', lineHeight: 0 }}>{cloneElement(P.TRY_QR, { width: 154, height: 154 })}</span>
          <span style={{ ...big(22, '#FFFFFF'), lineHeight: 1.18 }}><T p="tm.qr">Try the prototype</T></span>
        </div>
      </div>
    </div>
  )
}

const showcase2 = {
  id: 'showcase2',
  title: 'Keeping Jordan well · Showcase, Dec 8',
  motion: true,
  slides: [
    /* Notes are the spoken script, word for word: one paragraph per click.
       `who` is the speaker: it sets the small figure in the corner and the
       name in the script, and is never read out. Counts that are read live
       are not spoken as figures: the presenter reads them off the screen. */
    { id: 'meet', who: 'Derek', node: says('Derek', <Meet />), steps: 5, build: (at) => says('Derek', <Meet at={at} live />), notes:
      "This is Jordan. That's not his real name, but he's real. We interviewed him in October.\n\nHe's twenty one. He works, he goes to school, and he's had health insurance his whole life.\n\nAnd Jordan's healthy. What he wants is to sleep better, manage stress, and stay active.\n\nNone of that is a doctor's visit. So Jordan pays for it himself.\n\nAnd one night, he's ready to start." },

    { id: 'night', who: 'Derek', node: says('Derek', <Night />), steps: 3, build: (at) => says('Derek', <Night at={at} />), notes:
      "This next part is our story, not our data. It's a Tuesday night, and Jordan's about to join a gym. He's saved up the sixty five dollars.\n\nThen his phone lights up. His dad's been in an accident. The bills are coming, and Jordan wants to help.\n\nSo he closes the tab, and the money goes to his family. The first thing to go was the thing that keeps him well." },

    { id: 'hands', who: 'Derek', node: says('Derek', <Room />), steps: 2, build: (at) => says('Derek', <Room at={at} live />), notes:
      "Quick show of hands. Who here has ever done what Jordan just did? Given up a gym membership, a class, or an app to save money?\n\nLook around. That's this room, not our data. But our interviews said the same thing. Cost gets in the way, even for small things. Allie." },

    { id: 'brief', who: 'Allie', node: says('Allie', <Challenge />), steps: 2, build: (at) => says('Allie', <Challenge at={at} />), notes:
      "People like Jordan are why we're here. In September, Kaiser Permanente gave us a challenge. Many health plans give members over sixty five extra benefits. And one line in our brief stayed with us. Nobody has seriously asked what the equivalent might be for an eighteen to thirty year old.\n\nSo we asked. I'm Allie, you've just met Derek, and this is Saba." },

    { id: 'market', who: 'Allie', node: says('Allie', <Equivalent />), steps: 2, build: (at) => says('Allie', <Equivalent at={at} />), notes:
      "So, the equivalent of what? Of this. About two thirds of Medicare Advantage plans include an over the counter allowance, worth about two hundred seventy six dollars a year.\n\nFor people our age, we reviewed ten offerings. Not one is built for eighteen to thirty year olds.\n\nSo an allowance isn't new to health plans. It's new to our generation. Saba." },

    { id: 'whatif', who: 'Saba', node: says('Saba', <WhatIf />), steps: 2, build: (at) => says('Saba', <WhatIf at={at} />), notes:
      "So go back to Jordan, the night he closed the tab. Nothing was set aside for him.\n\nWhat if something was? Three hundred dollars a year, on top of the health plan, that can only go to health and wellbeing. We call it a wellbeing allowance. It's our idea, not an existing benefit." },

    { id: 'tool', who: 'Saba', node: says('Saba', <Site />), steps: 4, build: (at) => says('Saba', <Site at={at} live />), notes:
      "But an idea isn't evidence. So to test it, we built our own research site. It's behind every number of ours you'll see today, and it's live. This page lines up every benefit across our interviews, our survey, and our choice tests.\n\nThis is where our interviews start. We build a different set of questions for each kind of conversation.\n\nAnd this is the market review Allie just showed you. The site stays with our partner. Point it at another question, or another age group, and it runs again. Derek." },

    { id: 'first', who: 'Derek', node: says('Derek', <First />), notes:
      "So we tested it, one step at a time. First, would people our age even want it? We asked five people to choose. A bundle someone picked for them, or money they control. All five chose the money.\n\nFive people is a small test, but a clear answer. So we kept the allowance." },

    { id: 'picks', who: 'Derek', node: says('Derek', <Picks />), notes:
      "Next, what goes in it? We gave people options. Ten times each, they picked between two packages.\n\nIn round one, dental came out on top. But dental and vision usually come as their own plans, and we couldn't find a piece small enough to add and still worth having. So we took both out, and ran it again.\n\nRound two is on the right, live. It's a small sample, mostly twenty one to twenty three year olds, so it's a direction, not a ranking.\n\nThat's how we landed on three. Everyday health, mental wellbeing, and physical wellbeing. Allie." },

    { id: 'flyer', who: 'Allie', node: says('Allie', <Flyer />), steps: 2, build: (at) => says('Allie', <Flyer at={at} />), notes:
      "Then, could people find it on their own? We handed our first flyer to five people, and none of them clicked through in the first minute. The button sat below the bottom of the screen.\n\nSo within the week we rebuilt it, with the button on the first screen, and sent it out with nobody there to explain it. The number in the ring is how many people have finished it on their own since." },

    { id: 'moments', who: 'Allie', node: says('Allie', <Moments />), notes:
      "So how does it reach Jordan? Our partners pushed us on exactly this.\n\nHe's on a parent's plan, so we see three moments. At open enrollment, the subscriber adds it for the family. After enrollment, it's offered to households with someone eighteen to thirty. And at twenty six, the balance rolls over into his own plan.\n\nIn Jordan's own words, if money isn't used here, it can roll over to the next.\n\nWe haven't tested these yet. They're what we'd try next." },

    { id: 'back', who: 'Allie', node: says('Allie', <Back />), steps: 3, build: (at) => says('Allie', <Back at={at} live />), notes:
      "So, back to Jordan. A few weeks on, he's tired, he's stressed, and his gym bag hasn't moved.\n\nThen a friend shows him something. Hey, have you turned this on? It's in your plan.\n\nIt's the wellbeing allowance. Three hundred dollars a year, already set aside for him. Saba will show you." },

    { id: 'try', who: 'Saba', node: says('Saba', <Demo />), steps: 5, build: (at) => says('Saba', <Demo at={at} />), notes:
      "This is a working prototype, and you can try it on your own phone.\n\nHere's what his friend showed him. One switch in the plan. Jordan turns it on.\n\nNow he has three hundred dollars for the year. He's at the gym, so he opens physical wellbeing, and picks the membership.\n\nPaid. Sixty five dollars comes off the balance, nothing comes out of his pocket, and he has two hundred thirty five left.\n\nTo be clear, this is our concept for how a pilot could work. It isn't an existing benefit, and the prices are examples." },

    { id: 'ask', who: 'Saba', node: says('Saba', <Next />), notes:
      "So what could Kaiser Permanente do next? We recommend piloting a wellbeing allowance with members eighteen to thirty.\n\nFirst, one conversation. Thirty minutes with whoever runs enrollment.\n\nThen pilot it at one of those three moments, and set the bar before it starts.\n\nAnd let the pilot set the price. We chose not to test it.\n\nIt fits something Kaiser Permanente already believes in, and that's prevention. Helping people stay healthy, before they need medical care." },

    { id: 'end', who: 'Saba', node: says('Saba', <End />), build: () => says('Saba', <End live />), notes:
      "So picture Jordan, walking back into the gym, with two hundred thirty five dollars left.\n\nWhat would you use the rest for?\n\nThank you. The prototype's on the screen, and we'd love your questions." },
  ],
}

export default showcase2
