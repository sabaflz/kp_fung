import { useEffect, useState } from 'react'
import { T, useDeckContent } from './content.jsx'
import { useFindings } from '../lib/findings.js'
import { R2_BY_ID } from '../data/packages.js'
import Prototype from '../pages/Prototype.jsx'
import { PARTS as P } from './final.jsx'
import { MOCK_PARTS as M } from './mock.jsx'
import { Person, Face } from './cast.jsx'
import sabaPhoto from './team/saba.jpg'
import derekPhoto from './team/derek.jpg'
import alliePhoto from './team/allie.jpg'

/* "Jordan isn't sick." The Dec 8 showcase, told again from a blank page.

   What changed from the deck shown at the Dec 3 dry run:
   - The opening person is the same real interview (Oct 15, name changed), but
     the story is what sits outside medical care: sleep, stress, eating well.
     Our partners pointed out that a skin problem reads as something a health
     plan should already cover, which hides what is different about an
     allowance.
   - The middle of the talk is the finding, not the feature list: the idea
     held up, and reaching the person is where it broke.
   - The room does two things: a show of hands, and the prototype on their own
     phones. Neither is reported as data.
   - The opening is drawn, not written: the three of us and Jordan appear as
     characters (see cast.jsx), and our own photos introduce us.
   - Jordan carries the whole talk. Slide 3 is the real interview. Slide 4 is
     three months we wrote for Jordan (agreed with our partner), and it says
     so on the slide and in the script: "our story, not our data". The idea
     slide replays the same months with the allowance, and the prototype pays
     for the gym Jordan had to drop.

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
// appears once, for the miss.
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
        {pct > 0 && <circle className="s2-ring-fg" cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, pct))} transform={`rotate(-90 ${size / 2} ${size / 2})`} />}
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

/* The three of us. Names, fields and links are shared by the team slide and
   the close, so an edit to one shows on both. */
const LINK_TO_FILL = 'linkedin.com/in/…'
const PEOPLE = [
  { id: 'saba', first: 'Saba', name: 'Saba Feilizadeh', study: 'Computer Science', photo: sabaPhoto, link: 'linkedin.com/in/saba-feilizadeh' },
  { id: 'derek', first: 'Derek', name: 'Derek Hernandez Alonso', study: 'Integrative Biology', photo: derekPhoto, link: 'linkedin.com/in/derek-hdz-alonso' },
  { id: 'allie', first: 'Allie', name: 'Alexandra Arcaro', study: 'Neuroscience · Public Policy minor', photo: alliePhoto, link: LINK_TO_FILL },
]
const Photo = ({ src, name, size = 200, ring = KPB, gap = CARD }) => (
  <img src={src} alt={name} width={size} height={size} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', display: 'block', flex: 'none', boxShadow: `0 0 0 ${Math.max(3, size / 40)}px ${gap}, 0 0 0 ${Math.max(6, size / 18)}px ${ring}` }} />
)

/* Who is speaking: the speaker's character and first name, bottom left. It is
   for the three of us on the day, so it is left out of edit mode and print. */
function Who({ n }) {
  const { editing } = useDeckContent()
  if (editing) return null
  return (
    <span className="s2-who" aria-hidden="true" style={{ position: 'absolute', left: 16, bottom: 12, zIndex: 5, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 13px 4px 4px', borderRadius: 999, background: 'rgba(0,34,68,.88)', color: '#FFFFFF', fontFamily: SANS, fontSize: 13.5, fontWeight: 700, boxShadow: '0 0 0 1px rgba(255,255,255,.22)' }}>
      <Face who={n.toLowerCase()} size={28} />{n}
    </span>
  )
}
const says = (who, el) => <>{el}<Who n={who} /></>

/* True straight away on a slide at rest, and after a beat on a live one, so
   an arm can be seen going up. */
function useBeat(ms, live) {
  const [on, setOn] = useState(!live)
  useEffect(() => {
    if (!live) return undefined
    const t = setTimeout(() => setOn(true), ms)
    return () => clearTimeout(t)
  }, [ms, live])
  return on
}

/* Something that pops in on its click and keeps its place before it. */
const Pop = ({ on, delay = 0, children, style }) => (
  <div style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'scale(.6)', transition: `opacity .35s ease ${delay}s, transform .5s cubic-bezier(.3,1.5,.5,1) ${delay}s`, ...style }}>{children}</div>
)

/* 1 · The challenge, in the words of the brief, with the three of us hearing
   it. The two rings are the brief's own contrast: who has extras today, and
   who nobody has asked about. */
function Challenge({ at = 1 }) {
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { padding: '56px 80px' })}>
      <div aria-hidden="true" style={{ position: 'absolute', left: 560, top: 240, width: 720, height: 480, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 840, height: 840, borderRadius: '50%', background: TINT }} />
      </div>
      <span className="s2-rise" style={{ ...mono(SKY, 15), position: 'relative' }}><T p="c.ey">The challenge we were given · September 2026</T></span>
      <p className="s2-rise s2-d1" style={{ ...serif(55, '#FFFFFF'), lineHeight: 1.14, marginTop: 26, position: 'relative' }}>
        <T p="c.q">{'“Nobody has seriously asked\nwhat the equivalent might be\nfor an 18 to 30 year old.”'}</T>
      </p>
      <span className="s2-rise s2-d2" style={{ fontSize: 16.5, lineHeight: 1.45, color: FOG, marginTop: 18, maxWidth: 420, position: 'relative' }}><T p="c.src">From the project brief Kaiser Permanente gave us, on supplemental benefits</T></span>
      <div className="s2-rise s2-d3" style={{ display: 'flex', gap: 34, alignItems: 'center', marginTop: 'auto', marginBottom: 34, position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Ring size={112} sw={10}><span style={count(30, '#FFFFFF')}><T p="c.r1">65+</T></span></Ring>
          <span style={{ fontSize: 18.5, lineHeight: 1.32, color: '#FFFFFF', fontWeight: 600, maxWidth: 170 }}><T p="c.r1l">Extra benefits on top of the plan</T></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Ring size={112} sw={10} pct={0} track={SKY} dashed><span style={count(21, SKY)}><T p="c.r2">18 to 30</T></span></Ring>
          <span style={count(64, SKY)}><T p="c.r2l">?</T></span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 646, bottom: 0 }} className="s2-up s2-d2"><Person who="derek" w={292} look={-1} delay={0.6} /></div>
      <div style={{ position: 'absolute', left: 988, bottom: 0 }} className="s2-up s2-d3"><Person who="allie" w={292} look={-1} delay={1.4} /></div>
      <div style={{ position: 'absolute', left: 800, bottom: 0 }} className="s2-up s2-d1"><Person who="saba" w={336} look={-1} /></div>
      <Pop on={at >= 1} style={{ position: 'absolute', left: 742, top: 248, transformOrigin: '50% 100%' }}>
        <div style={{ position: 'relative', background: KPB, borderRadius: 28, padding: '18px 34px 20px', boxShadow: '0 16px 40px rgba(0,25,60,.35)' }}>
          <span style={{ ...big(56, '#FFFFFF'), whiteSpace: 'nowrap', display: 'block' }}><T p="c.a">So we asked.</T></span>
          <span aria-hidden="true" style={{ position: 'absolute', left: 200, bottom: -16, width: 34, height: 34, background: KPB, transform: 'rotate(45deg)', borderRadius: 6 }} />
        </div>
      </Pop>
    </div>
  )
}

/* 2 · Who asked. Our photos, each with the character that stands in for us
   through the rest of the talk. */
const Team = () => (
  <div className="s2" style={page(TINT, TEXT, { padding: '50px 72px 54px', gap: 30, justifyContent: 'center' })}>
    <Top eyp="tw.ey" ey="Who asked" hp="tw.h" h="Three students. One question." size={50} c={NAVY} />
    <div style={{ display: 'flex', gap: 20, alignItems: 'stretch' }}>
      {PEOPLE.map((p, i) => (
        <div key={p.id} className={`s2-rise s2-d${i + 2}`} style={{ flex: 1, background: CARD, borderRadius: 26, padding: '30px 28px 26px', display: 'flex', flexDirection: 'column', boxShadow: '0 14px 40px rgba(0,59,113,.10)' }}>
          <div style={{ position: 'relative', height: 238, borderBottom: `3px solid ${TINT}` }}>
            <div style={{ position: 'absolute', right: -20, bottom: 0 }}><Person who={p.id} w={194} raise="r" wave delay={i * 0.7} /></div>
            <div style={{ position: 'absolute', left: 6, bottom: 18 }}><Photo src={p.photo} name={p.name} size={194} /></div>
          </div>
          <p style={{ ...big(27, NAVY), lineHeight: 1.14, marginTop: 18 }}><T p={`tm.n${i}`}>{p.name}</T></p>
          <p style={{ fontSize: 17.5, lineHeight: 1.35, color: MUTE, margin: '6px 0 0', fontWeight: 500 }}><T p={`tm.s${i}`}>{p.study}</T></p>
        </div>
      ))}
    </div>
  </div>
)

/* 3 · Jordan, as a short story in four beats. Jordan is drawn in one colour
   on purpose: the interview is anonymous. The three wants are editable so
   they can be matched, word for word, to the interview record. */
const WANTS = ['Sleep better', 'Manage stress', 'Stay active']
const FACTS = ['Works', 'Goes to school', 'Insured his whole life']
const ICON = {
  sleep: <path fill="#FFFFFF" d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6z" />,
  calm: <path fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15.5c3-3 6 3 9 0s6 3 9 0" />,
  food: <g><path fill="#FFFFFF" d="M12 8.6c-2.2-2-7-1-7 4s3 8 5 8c.9 0 1.1-.6 2-.6s1.1.6 2 .6c2 0 5-3 5-8s-4.8-6-7-4z" /><path fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" d="M12 8c0-2 1-3.6 3-4" /></g>,
  move: <path fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" d="M4 9.5v5M7.5 7v10M16.5 7v10M20 9.5v5M7.5 12h9" />,
  other: <path fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" d="M12 4v16M4 12h16" />,
}
const iconFor = (t) => {
  const s = String(t).toLowerCase()
  if (/sleep|rest/.test(s)) return ICON.sleep
  if (/stress|calm|anx|mind|mental/.test(s)) return ICON.calm
  if (/eat|food|nutri|diet|cook/.test(s)) return ICON.food
  if (/activ|exerc|fit|gym|mov/.test(s)) return ICON.move
  return ICON.other
}
const SPOTS = [[792, 62], [918, 144], [776, 226]]
function Jordan({ at = 3, live = false }) {
  const { overrides } = useDeckContent()
  const hello = live && at === 0
  return (
    <div className="s2" style={page(TINT, TEXT, { padding: '48px 72px' })}>
      <span className="s2-rise" style={mono(BLUE)}><T p="jd.ey">One of our interviews · October · the name is changed</T></span>
      <p className="s2-rise s2-d1" style={{ ...serif(84, NAVY), marginTop: 12 }}><T p="jd.l1">Jordan is 21.</T></p>
      <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 10, marginTop: 12 }}>
        {FACTS.map((f, i) => (
          <span key={i} style={{ background: CARD, color: NAVY, borderRadius: 999, padding: '7px 18px', fontSize: 19.5, fontWeight: 600, whiteSpace: 'nowrap', boxShadow: '0 2px 10px rgba(0,59,113,.08)' }}><T p={`jd.f${i}`}>{f}</T></span>
        ))}
      </div>
      <Rev on={at >= 1} style={{ marginTop: 14 }}><p style={serif(84, KPB)}><T p="jd.l2">Jordan isn’t sick.</T></p></Rev>

      <div style={{ position: 'absolute', left: 104, bottom: 0 }} className="s2-up s2-d2"><Person who="derek" w={270} prop="note" look={1} delay={0.8} /></div>
      <div style={{ position: 'absolute', right: 66, bottom: 0 }} className="s2-from-r"><Person who="jordan" w={430} look={-1} raise={hello ? 'l' : undefined} wave /></div>

      <Pop on={at >= 1} delay={0.25} style={{ position: 'absolute', left: 1104, top: 372 }}>
        <span style={{ width: 62, height: 62, borderRadius: '50%', background: KPB, display: 'grid', placeItems: 'center', boxShadow: `0 0 0 5px ${TINT}, 0 8px 20px rgba(0,59,113,.25)` }}>
          <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M5 12.6l4.4 4.4L19 7.4" /></svg>
        </span>
      </Pop>

      {[[1010, 318, 9], [996, 298, 6]].map(([x, y, r], i) => (
        <Pop key={i} on={at >= 2} delay={i * 0.08} style={{ position: 'absolute', left: x - r, top: y - r }}>
          <span style={{ display: 'block', width: r * 2, height: r * 2, borderRadius: '50%', background: CARD, boxShadow: '0 2px 8px rgba(0,59,113,.14)' }} />
        </Pop>
      ))}
      {WANTS.map((w, i) => (
        <Pop key={i} on={at >= 2} delay={0.16 + i * 0.16} style={{ position: 'absolute', left: SPOTS[i][0], top: SPOTS[i][1] }}>
          <div className="s2-float" style={{ animationDelay: `${i * 0.9}s`, display: 'flex', alignItems: 'center', gap: 12, background: CARD, borderRadius: 999, padding: '9px 26px 9px 10px', boxShadow: '0 10px 28px rgba(0,59,113,.16)' }}>
            <span style={{ width: 44, height: 44, borderRadius: '50%', background: KPB, display: 'grid', placeItems: 'center', flex: 'none' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">{iconFor(overrides?.[`jd.w${i}`] ?? w)}</svg>
            </span>
            <span style={{ fontSize: 28, fontWeight: 700, color: NAVY, whiteSpace: 'nowrap' }}><T p={`jd.w${i}`}>{w}</T></span>
          </div>
        </Pop>
      ))}

      <Rev on={at >= 3} style={{ position: 'absolute', left: 362, bottom: 50, width: 476 }}>
        <div style={{ background: NAVY, borderRadius: 22, padding: '22px 26px 24px', boxShadow: '0 16px 40px rgba(0,59,113,.25)' }}>
          <p style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.26, color: FOG, margin: 0 }}>
            <T p="jd.q" b="#FFFFFF">{'None of that is a doctor’s visit.\n**So Jordan pays for it himself.**'}</T>
          </p>
        </div>
      </Rev>
    </div>
  )
}

/* The story's three months. They are shown twice: as they go (slide 4), and
   replayed with the allowance (slide 7). Jordan is a real interview; these
   three months are a story we wrote, with our partner's agreement, and both
   slides say so. Nothing in it is reported as a finding. */
const GLYPH = {
  save: () => <text x="12" y="17.6" textAnchor="middle" fontFamily={SANS} fontSize="16" fontWeight="800" fill="#FFFFFF">$</text>,
  bill: (tone) => <g><path fill="#FFFFFF" d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path fill="none" stroke={tone} strokeWidth="2" strokeLinecap="round" d="M9.5 8.5h5M9.5 12.5h5" /></g>,
  care: () => <path fill="#FFFFFF" d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z" />,
}
const MONTHS = [
  { glyph: 'save', lab: 'Month one', h: 'Saved up for one thing', p: 'The gym or the sleep program. Jordan can’t afford both.', then: 'The gym and the sleep program. He doesn’t have to choose.' },
  { glyph: 'bill', lab: 'Month two', h: 'Dad’s accident', p: 'The bills pile up, and Jordan wants to help.', then: 'The bills still come. This money can only go to his wellbeing.' },
  { glyph: 'care', lab: 'Month three', h: 'His sister breaks her hand', p: 'More bills. The family comes first.', then: 'The family still comes first. The gym stays.' },
]
const ITEMS = ['Gym membership', 'Sleep program']
const Kept = ({ ok, p, children }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, alignSelf: 'flex-start', padding: '5px 13px 5px 6px', borderRadius: 999, fontSize: 16.5, fontWeight: 700, whiteSpace: 'nowrap', background: ok ? TINT : '#FCEBE2', color: ok ? BLUE : FLAME_D }}>
    <span style={{ width: 24, height: 24, borderRadius: '50%', background: ok ? KPB : FLAME_D, display: 'grid', placeItems: 'center', flex: 'none' }}>
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" d={ok ? 'M5 12.6l4.4 4.4L19 7.4' : 'M6 6l12 12M18 6L6 18'} /></svg>
    </span>
    <span style={{ textDecoration: ok ? 'none' : 'line-through' }}><T p={p}>{children}</T></span>
  </span>
)
/* `after` is the replay: the same month, with the allowance. */
function Month({ k, m, after }) {
  const tone = after || k === 1 ? KPB : FLAME_D
  const kept = (i) => after || (k === 1 && i === 0)
  return (
    <div style={{ flex: 1, background: CARD, borderRadius: 22, padding: '20px 20px 22px', display: 'flex', flexDirection: 'column', gap: 10, boxShadow: '0 12px 34px rgba(0,59,113,.12)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ width: 46, height: 46, borderRadius: '50%', background: tone, display: 'grid', placeItems: 'center', flex: 'none' }}>
          <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">{GLYPH[m.glyph](tone)}</svg>
        </span>
        <span style={mono(MUTE, 13)}><T p={`sq.l${k}`}>{m.lab}</T></span>
      </div>
      <p style={{ ...big(24, NAVY), lineHeight: 1.14 }}><T p={`sq.h${k}`}>{m.h}</T></p>
      <p style={{ fontSize: 16.5, lineHeight: 1.4, color: MUTE, margin: 0, flex: 1 }}><T p={after ? `rp.p${k}` : `sq.p${k}`}>{after ? m.then : m.p}</T></p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {ITEMS.map((name, i) => <Kept key={i} ok={kept(i)} p={`sq.i${i}`}>{name}</Kept>)}
      </div>
    </div>
  )
}

/* 4 · Then life happened. One click per month, and Jordan's face follows. */
function Months({ at = 3 }) {
  const mood = at <= 0 ? 'happy' : at === 1 ? 'worried' : 'sad'
  return (
    <div className="s2" style={page(TINT, TEXT, { padding: '48px 72px' })}>
      <span className="s2-rise" style={mono(BLUE)}><T p="sq.ey">Jordan’s next three months · this part is our story, not our data</T></span>
      <h2 className="s2-rise s2-d1" style={{ ...big(52, NAVY), marginTop: 12 }}><T p="sq.h">Then life happened.</T></h2>
      <div style={{ position: 'absolute', left: 78, top: 196 }} className="s2-rise s2-d2">
        <Ring size={124} sw={10} pct={0} track={FLAME_D} dashed>
          <span style={num(34, FLAME_D)}><T p="sq.n">$0</T></span>
          <span style={mono(FLAME_D, 10)}><T p="sq.nl">set aside</T></span>
        </Ring>
      </div>
      <div style={{ position: 'absolute', left: 28, bottom: 0 }} className="s2-up s2-d1"><Person who="jordan" w={340} mood={mood} look={1} /></div>
      <div style={{ position: 'absolute', left: 400, top: 176, width: 808, display: 'flex', gap: 16, alignItems: 'stretch' }}>
        {MONTHS.map((m, i) => (
          <Rev key={i} on={at >= i} style={{ flex: 1, display: 'flex' }}><Month k={i + 1} m={m} /></Rev>
        ))}
      </div>
      <Rev on={at >= 3} style={{ position: 'absolute', left: 400, bottom: 50, width: 808 }}>
        <p style={serif(33, NAVY)}><T p="sq.l1">Jordan still isn’t sick.</T></p>
        <p style={serif(33, KPB)}><T p="sq.l2">But the first thing to go was what keeps him well.</T></p>
      </Rev>
    </div>
  )
}

/* 5 · The room's turn. The only slide on bright blue, so it reads as a change
   of mode. We put our own hands up first. The second step says plainly which
   part is evidence. */
function Room({ at = 1, live = false }) {
  const { counts } = useFindings()
  const up = useBeat(650, live)
  return (
    <div className="s2" style={page(KPB, '#FFFFFF', { padding: '52px 80px' })}>
      <span className="s2-rise" style={mono('#FFFFFF', 15)}><T p="rm.ey">Your turn · a show of hands</T></span>
      <p className="s2-rise s2-d1" style={{ ...big(60, '#FFFFFF'), lineHeight: 1.08, maxWidth: 1090, marginTop: 20 }}>
        <T p="rm.q">Hands up if you have ever cancelled a gym membership, a class or an app to save money.</T>
      </p>
      <div style={{ position: 'absolute', left: 676, bottom: 0 }} className="s2-up s2-d2"><Person who="derek" w={262} raise={up ? 'l' : undefined} high delay={0.5} /></div>
      <div style={{ position: 'absolute', left: 1036, bottom: 0 }} className="s2-up s2-d3"><Person who="allie" w={244} raise={up ? 'r' : undefined} high delay={1.3} /></div>
      <div style={{ position: 'absolute', left: 818, bottom: 0 }} className="s2-up s2-d1"><Person who="saba" w={300} raise={up ? 'r' : undefined} high /></div>
      <Rev on={at >= 1} style={{ position: 'absolute', left: 80, bottom: 54, width: 600 }}>
        <div style={{ background: NAVY, borderRadius: 20, padding: '20px 26px', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 16px 40px rgba(0,30,70,.3)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: 'none', minWidth: 104 }}>
            <span style={num(56, SKY)}>{dash(counts.interviews)}</span>
            <span style={mono(FOG, 12)}><T p="rm.nl">interviews</T></span>
          </div>
          <p style={{ fontSize: 19.5, lineHeight: 1.38, color: '#DCE9F4', margin: 0 }}>
            <T p="rm.f" b="#FFFFFF">**This room is not our data. Our interviews are.** Cost gets in the way, even for small things: one person backed out of a calorie tracking app the moment it asked for a subscription.</T>
          </p>
        </div>
      </Rev>
    </div>
  )
}

/* 6 · The word "equivalent", answered. Figures are from the team's market
   review; the source says two thirds of plans, so the slide says plans. */
const PLANS = ['Oscar', 'UnitedHealthcare', 'Aetna', 'Anthem', 'Cigna', 'Blue Shield CA', 'Anthem Blue Cross', 'Health Net', 'Molina', 'Aetna CA']
const Equivalent = () => (
  <div className="s2" style={page(MIST, TEXT, { gap: 22 })}>
    <Top eyp="eq.ey" ey="The equivalent of what?" hp="eq.h" h={'An allowance is not new to health plans.\nIt is new to our generation.'} size={42} />
    <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 18, flex: 1, minHeight: 0 }}>
      <div style={{ flex: 1, background: NAVY, borderRadius: 20, padding: '28px 32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <span style={mono(FOG)}><T p="eq.ml">Medicare Advantage · for people on Medicare</T></span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span style={num(128, SKY)}><T p="eq.n1">66%</T></span>
          <span style={{ fontSize: 24, lineHeight: 1.28, color: '#FFFFFF', fontWeight: 600 }}><T p="eq.n1l">of plans include an over-the-counter allowance</T></span>
        </div>
        <div style={{ borderTop: `2px solid ${LINE}`, paddingTop: 20, display: 'flex', alignItems: 'center', gap: 20 }}>
          <span style={num(68, '#FFFFFF')}><T p="eq.n2">≈$276</T></span>
          <span style={{ fontSize: 20, lineHeight: 1.35, color: FOG }}><T p="eq.n2l">{'a year,\nabout $23 a month'}</T></span>
        </div>
        <span style={{ fontSize: 13.5, lineHeight: 1.4, color: FOG }}><T p="eq.src">Sources: KFF 2026 (66% of plans) and Milliman 2026 (about $23 a month). Full list on our research site.</T></span>
      </div>
      <div style={{ ...paperCard, flex: 1.08, padding: '28px 32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <span style={mono(BLUE)}><T p="eq.yl">For members 18 to 30 · our market review</T></span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span style={count(104, TEXT)}><T p="eq.n3">0 of 10</T></span>
          <span style={{ fontSize: 22, lineHeight: 1.28, color: TEXT, fontWeight: 600 }}><T p="eq.n3l">offerings we reviewed are built for 18 to 30 year olds</T></span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {PLANS.map((x) => (<span key={x} style={{ border: `1px solid ${RULE}`, background: MIST, borderRadius: 999, padding: '6px 13px', fontSize: 15.5, color: MUTE, fontWeight: 600 }}>{x}</span>))}
        </div>
        <p style={{ fontSize: 17, lineHeight: 1.42, color: MUTE, margin: 0 }}><T p="eq.f">Five national and five in California, from eight insurers. What they offer young adults is mostly discount portals and apps.</T></p>
      </div>
    </div>
  </div>
)

/* 7 · The idea: the same three months, replayed with the money set aside.
   Same layout as slide 4 on purpose, so the only things that change are the
   ring, the ticks and Jordan's face. */
const Idea = () => (
  <div className="s2" style={page(TINT, TEXT, { padding: '48px 72px' })}>
    <span className="s2-rise" style={mono(BLUE)}><T p="id.ey">The idea · a student concept, not an existing benefit</T></span>
    <h2 className="s2-rise s2-d1" style={{ ...big(48, NAVY), marginTop: 12 }}><T p="id.h">What if the money was already set aside?</T></h2>
    <div style={{ position: 'absolute', left: 78, top: 196 }} className="s2-rise s2-d2">
      <Ring size={124} sw={10} color={KPB} track={RULE}>
        <span style={num(31, NAVY)}><T p="id.n">$300</T></span>
        <span style={mono(BLUE, 10)}><T p="id.nl">a year</T></span>
      </Ring>
    </div>
    <div style={{ position: 'absolute', left: 28, bottom: 0 }} className="s2-up s2-d1"><Person who="jordan" w={340} look={1} /></div>
    <div style={{ position: 'absolute', left: 400, top: 176, width: 808, display: 'flex', gap: 16, alignItems: 'stretch' }}>
      {MONTHS.map((m, i) => (
        <div key={i} className={`s2-rise s2-d${i + 2}`} style={{ flex: 1, display: 'flex' }}><Month k={i + 1} m={m} after /></div>
      ))}
    </div>
    <div className="s2-rise s2-d4" style={{ position: 'absolute', left: 400, bottom: 44, width: 808, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ background: NAVY, borderRadius: 18, padding: '16px 24px 18px' }}>
        <p style={{ fontSize: 21, lineHeight: 1.36, color: '#DCE9F4', margin: 0 }}>
          <T p="id.bar" b="#FFFFFF">**A wellbeing allowance.** $300 a year on top of the health plan, that can only go to health and wellbeing.</T>
        </p>
      </div>
      <span style={mono(MUTE, 12)}><T p="id.foot">At our example prices these three months use $220 of the $300. No price has been set.</T></span>
    </div>
  </div>
)

/* 8 · The prototype, driven by hand, and on the room's own phones. The phone
   is the same component the public /try page shows; it records nothing. In
   the story it is Jordan's parent who adds it, which is what our partners
   told us: the subscriber is the one who chooses. */
const Beat = ({ k, h, p }) => (
  <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
    <span style={{ ...num(26, BLUE), width: 30, flex: 'none', paddingTop: 2 }}>{k}</span>
    <div>
      <p style={{ fontSize: 22, fontWeight: 700, color: TEXT, margin: 0, lineHeight: 1.2 }}><T p={`dm.h${k}`}>{h}</T></p>
      <p style={{ fontSize: 17, lineHeight: 1.4, color: MUTE, margin: '3px 0 0' }}><T p={`dm.p${k}`}>{p}</T></p>
    </div>
  </div>
)
const PLUM = '#583985'
const Demo = () => (
  <div className="s2" style={page(MIST, TEXT, { flexDirection: 'row', alignItems: 'center', gap: 48, padding: '40px 72px' })}>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <span className="s2-rise" style={mono(BLUE)}><T p="dm.ey">What we built · live · in our story, Jordan’s mom adds it</T></span>
      <div className="s2-rise s2-d1" style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 172, borderBottom: `3px solid ${TINT}` }}>
        <Person who="mom" w={160} look={1} delay={0.4} />
        <div style={{ flex: 1, alignSelf: 'center', position: 'relative', background: PLUM, borderRadius: 22, padding: '16px 22px 18px', marginLeft: 6 }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: -9, top: '50%', width: 22, height: 22, marginTop: -11, background: PLUM, transform: 'rotate(45deg)', borderRadius: 4 }} />
          <p style={{ ...big(25, '#FFFFFF'), lineHeight: 1.2, position: 'relative' }}><T p="dm.say">“I added something to our plan. Take a look.”</T></p>
        </div>
        <Person who="jordan" w={160} look={-1} />
      </div>
      <Beat k="1" h="Add it at enrollment" p="One extra option, where the plan is already being chosen." />
      <Beat k="2" h="Pick what helps" p="Three ways to spend it to start: everyday health, mental wellbeing, physical wellbeing." />
      <Beat k="3" h="Pay with the allowance" p="The balance moves. Nothing comes out of pocket." />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: NAVY, borderRadius: 18, padding: '12px 22px 12px 12px' }}>
        <span style={{ display: 'block', borderRadius: 10, overflow: 'hidden', flex: 'none', lineHeight: 0 }}>{P.TRY_QR}</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <span style={big(25, SKY)}><T p="dm.qr">Your turn. Scan it and spend the $300.</T></span>
          <span style={{ fontSize: 15, lineHeight: 1.4, color: FOG }}><T p="dm.foot">A student concept. Prices are examples, and no plan’s name is on it.</T></span>
        </div>
      </div>
    </div>
    <div style={{ width: 306, height: 594, position: 'relative', flex: 'none' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(.9)', transformOrigin: '0 0' }}>
        <Prototype hands name="Jordan" />
      </div>
    </div>
  </div>
)

/* 9 · Three bets, each with the bar that was set before it ran. */
function Bets() {
  const { r1, r2 } = P.useProof()
  const people = r1.n + r2.n
  const Bet = ({ k, q, ring, t, foot, fc = MUTE }) => (
    <div style={{ ...paperCard, flex: 1, padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <span style={mono(BLUE)}>Bet #{k}</span>
      <p style={{ ...big(28, TEXT), lineHeight: 1.12 }}><T p={`bt.q${k}`}>{q}</T></p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, flex: 1 }}>
        {ring}
        <p style={{ fontSize: 19, lineHeight: 1.38, color: TEXT, margin: 0 }}><T p={`bt.t${k}`} b={BLUE}>{t}</T></p>
      </div>
      <span style={{ ...mono(fc, 12), lineHeight: 1.55, borderTop: `1px solid ${RULE}`, paddingTop: 12, minHeight: 37 }}><T p={`bt.f${k}`}>{foot}</T></span>
    </div>
  )
  return (
    <div className="s2" style={page(MIST, TEXT, { gap: 22, justifyContent: 'center' })}>
      <Top eyp="bt.ey" ey="How we tested it" hp="bt.h" h="Three bets. We set the bar before each one." size={46} />
      <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 16, alignItems: 'stretch' }}>
        <Bet k="1" q="Would people want the choice?"
          ring={<Ring size={130} sw={11} color={BLUE} track={RULE}><span style={count(28, TEXT)}><T p="bt.n1">5 of 5</T></span></Ring>}
          t="chose **money they control** over a bundle someone picked for them."
          foot="Bar for Bet #1 · met" fc={BLUE} />
        <Bet k="2" q="What belongs in it?"
          ring={<Ring size={130} sw={11} pct={0} track={RULE}><span style={num(40, TEXT)}>{people || '–'}</span><span style={mono(MUTE, 10.5)}>aged 18 to 30</span></Ring>}
          t="each made **ten trade-offs** between two packages of equal value."
          foot="Two rounds, read separately · nobody was asked what they would pay" />
        <Bet k="3" q="Would people act on it?"
          ring={<Ring size={130} sw={11} pct={0} track={FLAME_D} dashed><span style={count(28, FLAME_D)}><T p="bt.n3">0 of 5</T></span></Ring>}
          t="clicked through from our first flyer in the first minute."
          foot="Bar for Bet #3: 4 of 5 within one minute, unprompted · missed" fc={FLAME_D} />
      </div>
      <div className="s2-rise s2-d3" style={{ background: NAVY, borderRadius: 16, padding: '18px 28px' }}>
        <p style={{ fontSize: 21, lineHeight: 1.4, color: '#DCE9F4', margin: 0 }}>
          <T p="bt.bar" b={SKY}>**Saying you want something is not the same as doing something.** So the bet we missed taught us the most.</T>
        </p>
      </div>
    </div>
  )
}

/* 10 · How a long list became three. Every count is read live, and round 1
   and round 2 are shown side by side, never added together. */
function Chose() {
  const { counts } = useFindings()
  const { r1, r2 } = P.useProof()
  const Step = ({ k, n, lab, h, p }) => (
    <div style={{ ...paperCard, flex: 1, padding: '12px 20px', display: 'flex', gap: 18, alignItems: 'center' }}>
      <span style={{ ...num(46, TEXT), minWidth: 70, textAlign: 'center', flex: 'none' }}>{n}</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <span style={mono(BLUE, 12)}><T p={`ch.l${k}`}>{lab}</T></span>
        <p style={{ fontSize: 20.5, fontWeight: 700, color: TEXT, margin: 0, lineHeight: 1.2 }}><T p={`ch.h${k}`}>{h}</T></p>
        <p style={{ fontSize: 16, lineHeight: 1.38, color: MUTE, margin: 0 }}><T p={`ch.p${k}`}>{p}</T></p>
      </div>
    </div>
  )
  return (
    <div className="s2" style={page(MIST, TEXT, { gap: 18, padding: '48px 72px' })}>
      <Top eyp="ch.ey" ey="Bet #2 · what we learned" hp="ch.h" h="We did not ask what people want. We made them choose." size={41} />
      <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 18, flex: 1, minHeight: 0 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Step k="1" n={dash(counts.interviews)} lab="Interviews" h="Cost gets in the way" p="So does not knowing what a plan already covers." />
          <Step k="2" n={r1.n || '–'} lab="Survey round 1 · aged 18 to 30" h="Dental came first" p="But dental and vision already come with most plans, so they cannot set an offer apart." />
          <Step k="3" n="2" lab="Taken out" h="Dental and vision" p="A supplemental benefit should add something, not repeat it." />
        </div>
        <div style={{ flex: 1.05, background: NAVY, borderRadius: 20, padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 9, justifyContent: 'center' }}>
          <span style={mono(SKY, 13)}>Survey round 2 · {r2.n} aged 18 to 30 · live</span>
          {r2.n === 0
            ? <p style={{ fontSize: 20, color: '#FFFFFF', margin: 0 }}>Round 2 is collecting.</p>
            : r2.benefits.map((b, i) => (
              <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 196, flex: 'none', fontSize: 16.5, fontWeight: i < 2 ? 700 : 500, color: i < 2 ? '#FFFFFF' : FOG }}>{R2_BY_ID[b.id]?.name || b.id}</span>
                <span style={{ flex: 1, height: 18, background: NAVY2, borderRadius: 999, position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 999, width: `${b.mean * 100}%`, background: i < 2 ? SKY : '#5F93C2' }} />
                  <span style={{ position: 'absolute', left: '50%', top: -4, bottom: -4, borderLeft: `2px dashed ${FOG}` }} />
                </span>
                <span style={{ ...num(17, i < 2 ? SKY : FOG), width: 46, flex: 'none', textAlign: 'right', letterSpacing: 0 }}>{Math.round(b.mean * 100)}%</span>
              </div>
            ))}
          <span style={{ fontSize: 13.5, lineHeight: 1.4, color: FOG, marginTop: 4 }}><T p="ch.cap">How often each benefit was in the package people picked. The dashed line is an even split. A small sample: a direction, not a ranking.</T></span>
        </div>
      </div>
      <div className="s2-rise s2-d3" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <span style={mono(BLUE)}><T p="ch.rl">Where it landed</T></span>
        {/* Everyday health is the lead idea, so it is listed first. */}
        <span style={{ background: NAVY, color: SKY, borderRadius: 999, padding: '8px 18px', fontSize: 18, fontWeight: 700 }}><T p="ch.c1">Everyday health · in no plan we reviewed</T></span>
        <span style={{ background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '8px 18px', fontSize: 18, fontWeight: 700 }}><T p="ch.c2">Mental wellbeing</T></span>
        <span style={{ background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '8px 18px', fontSize: 18, fontWeight: 700 }}><T p="ch.c3">Physical wellbeing</T></span>
      </div>
    </div>
  )
}

/* 11 · The minute. The room watches the first flyer for one minute, played
   in six seconds, and sees what the five people saw: nothing to press. */
const RUN_MS = 6000
function Clock({ phase, n }) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (phase !== 'run') return undefined
    setT(0)
    const t0 = performance.now()
    let raf = 0
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / RUN_MS)
      setT(p)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase])
  const running = phase === 'run' && t < 1
  const missed = phase === 'missed' || (phase === 'run' && t >= 1)
  const secs = Math.floor(t * 60)
  if (phase === 'after') return (
    <Ring size={212} sw={15}>
      <span style={num(66, '#FFFFFF')}>{dash(n)}</span>
      <span style={{ ...mono(SKY, 11.5), lineHeight: 1.45 }}>finished<br />on their own</span>
    </Ring>
  )
  if (missed) return (
    <Ring size={212} sw={15} color={FLAME} pct={1}>
      <span style={count(52, FLAME)}><T p="mn.n">0 of 5</T></span>
      <span style={mono(FOG, 12)}>clicked</span>
    </Ring>
  )
  return (
    <Ring size={212} sw={15} color="#FFFFFF" pct={running ? t : 0}>
      <span style={num(58, '#FFFFFF')}>{running ? `0:${String(secs).padStart(2, '0')}` : '1:00'}</span>
      <span style={mono(FOG, 12)}>{running ? 'ten times speed' : 'on the clock'}</span>
    </Ring>
  )
}
function Minute({ at = 4 }) {
  const n = M.useFinished()
  const phase = at <= 0 ? 'idle' : at === 1 ? 'run' : at === 2 ? 'missed' : 'after'
  const after = phase === 'after'
  const say = {
    idle: ['mn.s0', 'Five people. One minute each. Would they click through on their own?'],
    run: ['mn.s1', 'One minute, shown at ten times speed.'],
    missed: ['mn.s2', 'Nobody clicked in the first minute. **The only button sat below the bottom of the screen.**'],
    after: ['mn.s3', 'The first flyer: 0 of 5 clicked in the first minute. Rebuilt within the week, then sent out **with nobody there to explain it.**'],
  }[phase]
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { padding: '42px 60px', gap: 16 })}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 24 }}>
        <span className="s2-rise" style={mono(SKY)}><T p="mn.ey">Bet #3 · would people act on it?</T></span>
        <span className="s2-rise" style={mono(FOG, 12.5)}><T p="mn.bar">Bar for Bet #3, set Nov 12: 4 of 5 click through within one minute, unprompted</T></span>
      </div>
      <h2 className="s2-rise s2-d1" style={big(38, '#FFFFFF')}><T p="mn.h">We handed five people our first flyer and started a timer.</T></h2>
      <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 34, alignItems: 'center' }}>
        <div style={{ width: 700, flex: 'none', borderRadius: 14, overflow: 'hidden', background: '#FFFFFF', boxShadow: '0 22px 60px rgba(0,0,0,.45)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', background: '#E9EBEE' }}>
            {[0, 1, 2].map((i) => <span key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: '#C3C8D1' }} />)}
            <span style={{ marginLeft: 8, fontSize: 12.5, fontWeight: 600, color: MUTE }}>{after ? 'The rebuilt flyer' : 'The first flyer, as it opened on a laptop'}</span>
          </div>
          <div style={{ position: 'relative', aspectRatio: '16 / 9' }}>
            <img src="/final/flyer-v1.png" alt="The first version of the flyer" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: after ? 0 : 1, transition: 'opacity .6s ease' }} />
            <img src="/final/flyer-v2.png" alt="The rebuilt flyer, with its button in view" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: after ? 1 : 0, transition: 'opacity .6s ease' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: FLAME_D, color: '#FFFFFF', fontSize: 15, fontWeight: 700, padding: '7px 14px', textAlign: 'center', opacity: phase === 'missed' ? 1 : 0, transition: 'opacity .4s ease' }}>
              <T p="mn.edge">The only button was below this edge</T>
            </div>
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, minWidth: 0 }}>
          <Clock phase={phase} n={n} />
          <p key={phase} className="s2-rise" style={{ fontSize: 21, lineHeight: 1.38, color: '#DCE9F4', margin: 0, textAlign: 'center', minHeight: 116 }}>
            <T p={say[0]} b="#FFFFFF">{say[1]}</T>
          </p>
        </div>
      </div>
      <Rev on={at >= 4} style={{ marginTop: 'auto' }}>
        <p style={{ ...serif(42, SKY), textAlign: 'center' }}><T p="mn.line">The idea was not the problem. Reaching the person was.</T></p>
      </Rev>
    </div>
  )
}

/* 12 · How it reaches Jordan. Shaped by what the partners said on Dec 3,
   and marked as not yet tested. */
const MOMENTS = [
  ['1', 'At open enrollment', 'The subscriber adds it for the family', 'One extra option next to the plan, chosen by the person who enrolls the household.'],
  ['2', 'After enrollment', 'Offered to households with an 18 to 30 year old', 'A follow-up offer once the plan is chosen, so it is not buried in the first decision.'],
  ['3', 'At 26', 'The balance rolls over to their own plan', 'Aging off a parent’s plan becomes a reason to stay, not a moment to leave.'],
]
const Reach = () => (
  <div className="s2" style={page(MIST, TEXT, { gap: 20 })}>
    <Top eyp="rc.ey" ey="How it reaches Jordan · proposed, not yet tested" hp="rc.h" h={'Jordan is on a parent’s plan.\nSo there are three moments to offer it.'} size={40} />
    <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
      {MOMENTS.map(([n, lab, h, p], i) => (
        <div key={n} style={{ flex: 1, ...(i === 2 ? { background: NAVY, borderRadius: 18 } : paperCard), padding: '20px 24px 22px', display: 'flex', flexDirection: 'column', gap: 9 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
            <span style={num(40, i === 2 ? SKY : BLUE)}>{n}</span>
            <span style={mono(i === 2 ? FOG : MUTE, 13)}><T p={`rc.l${n}`}>{lab}</T></span>
          </div>
          <p style={{ ...big(25, i === 2 ? '#FFFFFF' : TEXT), lineHeight: 1.16 }}><T p={`rc.h${n}`}>{h}</T></p>
          <p style={{ fontSize: 17, lineHeight: 1.42, color: i === 2 ? FOG : MUTE, margin: 0 }}><T p={`rc.p${n}`}>{p}</T></p>
        </div>
      ))}
    </div>
    <div className="s2-rise s2-d3" style={{ display: 'flex', alignItems: 'center', gap: 36, flex: 1, minHeight: 0, borderTop: `2px solid ${RULE}`, paddingTop: 6 }}>
      <div style={{ flex: 1 }}>
        <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 31, fontWeight: 500, lineHeight: 1.24, color: TEXT, margin: 0 }}>
          <T p="rc.q">“I would want it to be affordable. If money isn’t used here, it can roll over to the next.”</T>
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10 }}>
          <Face who="jordan" size={40} bg={CARD} ring={KPB} style={{ marginLeft: 3 }} />
          <span style={mono(MUTE, 12)}><T p="rc.qw">Jordan, on what a benefit like this should be</T></span>
        </div>
      </div>
      <p style={{ fontSize: 16.5, lineHeight: 1.42, color: MUTE, margin: 0, width: 310, flex: 'none' }}><T p="rc.f" b={TEXT}>**These three moments came out of our partners’ feedback.** It fits a plan, an add-on, or an offer to dependents.</T></p>
    </div>
  </div>
)

/* 13 · The research site, live. */
const TOOLS = [
  ['Choice survey', 'Ranks any set of benefits head to head.'],
  ['Live results', 'Every answer and every step, as it happens.'],
  ['Interview log', 'Question sets, quotes and follow-ups in one place.'],
  ['Market review', 'What ten insurer offerings include, side by side.'],
]
const Site = () => (
  <div className="s2" style={page(NAVY, '#EAF3FA', { flexDirection: 'row', gap: 32, padding: '42px 50px', alignItems: 'stretch' })}>
    <div style={{ flex: 'none', width: 404, display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'center' }}>
      <span className="s2-rise" style={mono(SKY)}><T p="st.ey">The tool behind every number</T></span>
      <h2 className="s2-rise s2-d1" style={big(37, '#FFFFFF')}><T p="st.h">We built our own research site, and it stays with our partner.</T></h2>
      <div className="s2-rise s2-d2" style={{ display: 'flex', flexDirection: 'column', gap: 11, marginTop: 4 }}>
        {TOOLS.map(([h, p], i) => (
          <div key={h} style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: SKY, flex: 'none', transform: 'translateY(-2px)' }} />
            <p style={{ fontSize: 18, lineHeight: 1.36, color: FOG, margin: 0 }}><b style={{ color: '#FFFFFF' }}><T p={`st.h${i}`}>{h}</T></b> <T p={`st.p${i}`}>{p}</T></p>
          </div>
        ))}
      </div>
      <p className="s2-rise s2-d3" style={{ fontSize: 17.5, lineHeight: 1.4, color: SKY, fontWeight: 600, margin: '6px 0 0' }}><T p="st.f">Point it at another question or age group, and it runs again.</T></p>
    </div>
    <div className="s2-rise s2-d2" style={{ flex: 1, borderRadius: 14, overflow: 'hidden', background: '#FFFFFF', display: 'flex', flexDirection: 'column', boxShadow: '0 22px 60px rgba(0,0,0,.45)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 14px', background: '#E9EBEE' }}>
        {[0, 1, 2].map((i) => <span key={i} style={{ width: 11, height: 11, borderRadius: '50%', background: '#C3C8D1' }} />)}
        <span style={{ marginLeft: 10, fontSize: 13, fontWeight: 600, color: MUTE }}>Benefits Research · live</span>
      </div>
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <iframe title="The research site, live" src="/bets/2?embed=1" style={{ position: 'absolute', left: 0, top: 0, width: '142.86%', height: '142.86%', border: 0, transform: 'scale(.7)', transformOrigin: '0 0' }} />
      </div>
    </div>
  </div>
)

/* 14 · What our partner could do next. A recommendation, marked as one. */
function Next() {
  const n = M.useFinished()
  const Do = ({ k, lab, h, p }) => (
    <div style={{ flex: 1, background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 18, padding: '24px 26px 26px', display: 'flex', flexDirection: 'column', gap: 11 }}>
      <span style={mono(SKY, 13)}><T p={`nx.l${k}`}>{lab}</T></span>
      <p style={{ ...big(27, '#FFFFFF'), lineHeight: 1.12 }}><T p={`nx.h${k}`}>{h}</T></p>
      <p style={{ fontSize: 18.5, lineHeight: 1.42, color: FOG, margin: 0 }}><T p={`nx.p${k}`}>{p}</T></p>
    </div>
  )
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { gap: 20, padding: '50px 72px', justifyContent: 'center' })}>
      <Top eyp="nx.ey" ey="What Kaiser Permanente could do next · our recommendation" hp="nx.h" h="Pilot a wellbeing allowance with members 18 to 30." size={46} c="#FFFFFF" ec={SKY} />
      <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 14 }}>
        <Do k="1" lab="First" h="One conversation" p="Thirty minutes with whoever runs enrollment. We will bring the prototype." />
        <Do k="2" lab="Then" h="Pilot it at one moment" p="Set the bar before it starts, the way we did: who adds it, who uses it, and on what." />
        <Do k="3" lab="And" h="Let the pilot set price" p="We never tested price, on purpose. Real use should answer it." />
      </div>
      <div className="s2-rise s2-d3" style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
        <div style={{ flex: 1.15, background: SKY, borderRadius: 18, padding: '24px 28px 26px', display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
          <span style={mono(NAVY, 13)}><T p="nx.wl">Why it fits</T></span>
          <p style={{ ...big(30, NAVY), lineHeight: 1.18 }}><T p="nx.w">It is prevention: supporting people earlier and helping them stay healthy, before they need medical care.</T></p>
        </div>
        <div style={{ flex: 1, border: `1px solid ${LINE}`, borderRadius: 18, padding: '24px 28px 26px', display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
          <span style={mono(FOG, 13)}><T p="nx.el">Why we believe it</T></span>
          <p style={{ fontSize: 21, lineHeight: 1.42, color: '#DCE9F4', margin: 0 }}>
            <b style={{ color: '#FFFFFF' }}>5 of 5</b> <T p="nx.e1">chose money they control over a fixed bundle, and</T> <b style={{ color: SKY }}>{dash(n)}</b> <T p="nx.e2">people have finished it on their own from a link.</T>
          </p>
        </div>
      </div>
      <span className="s2-rise s2-d4" style={mono(FOG, 12)}><T p="nx.foot">A student recommendation. Nothing on this slide is a decision by Kaiser Permanente.</T></span>
    </div>
  )
}

/* 15 · The close, and the team. It stays up for questions, with the
   prototype one scan away. Jordan is back at the gym, inside the ring: the
   allowance, already set aside. A link shows once there is a real one. */
function Close() {
  const { overrides, editing } = useDeckContent()
  const hasLink = (i) => { const v = String(overrides?.[`tm.k${i}`] ?? PEOPLE[i].link).trim(); return v !== '' && v !== LINK_TO_FILL }
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { padding: '44px 80px 50px', justifyContent: 'space-between' })}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40 }}>
        <span className="s2-rise" style={mono(FOG)}><T p="tm.ey">Thank you · we would love your questions</T></span>
        <div className="s2-rise s2-d2" style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
            <span style={num(30, '#FFFFFF')}><T p="tm.n">$300</T></span>
            <span style={mono(SKY, 11)}><T p="tm.nl">set aside</T></span>
          </div>
          <Ring size={212} sw={14}>
            <span aria-hidden="true" style={{ width: 170, height: 170, borderRadius: '50%', overflow: 'hidden', background: TINT, display: 'block' }}>
              <Person who="jordan" w={150} raise="r" hold="weight" wave style={{ margin: '18px 0 0 -2px' }} />
            </span>
          </Ring>
        </div>
      </div>
      <div>
        <p className="s2-rise s2-d1" style={{ ...serif(100, '#FFFFFF'), whiteSpace: 'nowrap' }}><T p="tm.l1">Jordan isn’t sick.</T></p>
        <p className="s2-rise s2-d3" style={{ ...serif(100, SKY), whiteSpace: 'nowrap' }}><T p="tm.l2">Let’s keep it that way.</T></p>
      </div>
      <div className="s2-rise s2-d4" style={{ display: 'flex', gap: 12, alignItems: 'stretch' }}>
        {PEOPLE.map((p, i) => (
          <div key={p.id} style={{ flex: 1, background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 18, padding: '14px 16px', display: 'flex', gap: 14, alignItems: 'center', minWidth: 0 }}>
            <Photo src={p.photo} name={p.name} size={62} ring={SKY} gap={NAVY2} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
              <p style={{ ...big(19, '#FFFFFF'), lineHeight: 1.16 }}><T p={`tm.n${i}`}>{p.name}</T></p>
              <p style={{ fontSize: 14, lineHeight: 1.3, color: FOG, margin: 0 }}><T p={`tm.s${i}`}>{p.study}</T></p>
              {(editing || hasLink(i)) && <p style={{ fontSize: 13, color: SKY, margin: 0, fontWeight: 600, overflowWrap: 'anywhere' }}><T p={`tm.k${i}`}>{p.link}</T></p>}
            </div>
          </div>
        ))}
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 12, background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 18, padding: '10px 18px 10px 10px' }}>
          <span style={{ display: 'block', borderRadius: 10, overflow: 'hidden', lineHeight: 0 }}>{P.TRY_QR}</span>
          <span style={{ ...big(18, '#FFFFFF'), lineHeight: 1.2, maxWidth: 96 }}><T p="tm.qr">Try the prototype</T></span>
        </div>
      </div>
    </div>
  )
}

const showcase2 = {
  id: 'showcase2',
  title: 'Jordan isn’t sick · Showcase, Dec 8',
  motion: true,
  slides: [
    /* Notes are the spoken script, word for word. `who` is the speaker: it
       sets the label in the corner and the name in the script, and is never
       read out. Counts that are read live are not spoken as figures: the
       presenter reads them off the screen. */
    { id: 'challenge', who: 'Saba', node: says('Saba', <Challenge />), steps: 2, build: (at) => says('Saba', <Challenge at={at} />), notes:
      "In September, Kaiser Permanente gave us a challenge. Many health plans give members over sixty five extra benefits on top of their plan. And one line in our brief stayed with us. Nobody has seriously asked what the equivalent might be for an eighteen to thirty year old.\n\nSo we asked." },

    { id: 'team', who: 'Saba', node: says('Saba', <Team />), notes:
      "I'm Saba, and this is Derek and Allie. We're the three students who asked." },

    { id: 'jordan', who: 'Derek', node: says('Derek', <Jordan />), steps: 4, build: (at) => says('Derek', <Jordan at={at} live />), notes:
      "One of the people we asked was Jordan. I sat down with him in October. Jordan's twenty one. He works, he goes to school, and he's had health insurance his whole life.\n\nAnd Jordan isn't sick. He doesn't need to see a doctor.\n\nBut Jordan wants to sleep better, manage stress, and stay active.\n\nNone of that is a doctor's visit. So Jordan pays for it himself." },

    { id: 'months', who: 'Derek', node: says('Derek', <Months />), steps: 4, build: (at) => says('Derek', <Months at={at} />), notes:
      "Now picture Jordan's next three months. This part is our story, not our data.\n\nHe's saved up for one thing. He picks the gym, and lets the sleep program go.\n\nThen his dad's in an accident. The bills pile up, and the gym's the first thing Jordan drops.\n\nNext month, his sister breaks her hand. No gym again.\n\nJordan still isn't sick. But the first thing to go was what keeps him well." },

    { id: 'room', who: 'Derek', node: says('Derek', <Room />), steps: 2, build: (at) => says('Derek', <Room at={at} live />), notes:
      "Quick show of hands. Who here has ever cancelled a gym membership, a class, or an app to save money?\n\nLook around. That's just this room. It isn't our data.\n\nBut it's what our interviews told us. Cost gets in the way, even for small things." },

    { id: 'equivalent', who: 'Allie', node: says('Allie', <Equivalent />), notes:
      "So back to that word from our brief. The equivalent of what?\n\nOf this. About two thirds of Medicare Advantage plans include an over the counter allowance, worth about two hundred seventy six dollars a year.\n\nThen we looked at what's out there for people our age. We reviewed ten offerings from eight insurers, and not one is built for eighteen to thirty year olds. It's mostly discount portals and apps.\n\nSo an allowance isn't new to health plans. It's new to our generation." },

    { id: 'idea', who: 'Allie', node: says('Allie', <Idea />), notes:
      "So what if Jordan had one? Picture those same three months again.\n\nThe accident still happens. The bills still come. But Jordan doesn't drop the gym, and he doesn't have to choose.\n\nThat's our idea. A wellbeing allowance. Three hundred dollars a year, on top of the health plan, that can only go to health and wellbeing.\n\nSaba will show you." },

    { id: 'demo', who: 'Saba', node: says('Saba', <Demo />), notes:
      "In our story, Jordan's mom adds it when she enrolls the family.\n\nThis is a working prototype, and you can try it too.\n\nOne extra option at enrollment, the wellbeing allowance. She turns it on, and continues.\n\nNow Jordan has three hundred dollars for the year, and three ways to use it. He opens physical wellbeing, and picks the gym.\n\nPaid. It comes off the balance, and nothing comes out of his pocket. And the sleep program he gave up? There's room for that too.\n\nTo be clear, this is our concept, not an existing benefit, and the prices are examples." },

    { id: 'bets', who: 'Allie', node: says('Allie', <Bets />), notes:
      "But a good demo isn't evidence. So we made three bets, and we set the bar for each one before we ran it.\n\nBet one. Would people want the choice at all? Five out of five chose money they control over a bundle someone picked for them.\n\nBet two asked what belongs in it. And bet three asked whether people would act on it. We missed that one, and it taught us the most. Derek has both." },

    { id: 'chose', who: 'Derek', node: says('Derek', <Chose />), notes:
      "For bet two, we didn't ask people what they'd like. We made them choose between two packages of equal value.\n\nIn round one, dental came first. But dental and vision already come with most plans, so we took both out and ran it again.\n\nRound two is on the right, live. Mental wellbeing and fitness are in front. It's a small sample, mostly twenty one to twenty three year olds, so we read it as a direction, not a ranking.\n\nThat's how a long list became three. Everyday health, which none of the plans we reviewed offers, plus mental and physical wellbeing." },

    { id: 'minute', who: 'Derek', node: says('Derek', <Minute />), steps: 5, build: (at) => says('Derek', <Minute at={at} />), notes:
      "Bet three is the one we missed. We handed five people our first flyer and started a timer. This is that minute, sped up.\n\nNobody clicked. When we looked again, we saw why. The only button sat below the bottom of the screen.\n\nSo we rebuilt it within the week, and sent it out with nobody there to explain it. The number in the ring is how many people have finished it on their own.\n\nFive people is a small test. But what failed wasn't the idea. It was whether the idea could reach the person." },

    { id: 'reach', who: 'Derek', node: says('Derek', <Reach />), notes:
      "So how does it reach Jordan? Our partners pushed us on exactly this.\n\nJordan is on a parent's plan, so Jordan isn't the one who chooses. That gives us three moments. At open enrollment, the subscriber adds it for the family, the way his mom did in our story. After enrollment, it's offered to households with someone eighteen to thirty. And at twenty six, the balance rolls over into his own plan.\n\nIn the real Jordan's words, if money isn't used here, it can roll over to the next.\n\nWe haven't tested these three moments yet." },

    { id: 'site', who: 'Saba', node: says('Saba', <Site />), notes:
      "Everything you've seen today comes from one place. We built our own research site.\n\nIt runs the survey, tracks every step, logs our interviews, and holds the market review.\n\nPoint it at a different question or a different age group, and it runs again. And it stays with our partner." },

    { id: 'next', who: 'Saba', node: says('Saba', <Next />), notes:
      "So what could Kaiser Permanente do next? We recommend piloting a wellbeing allowance with members eighteen to thirty.\n\nFirst, one conversation. Thirty minutes with whoever runs enrollment, and we'll bring the prototype.\n\nThen pilot it at one of those three moments, and set the bar before it starts, the way we did.\n\nAnd let the pilot set the price. We chose not to test it.\n\nThis fits something Kaiser Permanente already believes in, and that's prevention. Supporting people earlier and helping them stay healthy, instead of waiting until they need medical care." },

    { id: 'close', who: 'Saba', node: says('Saba', <Close />), notes:
      "Jordan isn't sick. Let's keep it that way.\n\nThank you. The prototype is on the screen if you want to try it, and we'd love your questions." },
  ],
}

export default showcase2
