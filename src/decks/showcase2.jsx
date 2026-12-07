import { cloneElement, useEffect, useState } from 'react'
import { T, useDeckContent } from './content.jsx'
import { useFindings } from '../lib/findings.js'
import { BENEFIT_BY_ID, R2_BY_ID } from '../data/packages.js'
import Prototype from '../pages/Prototype.jsx'
import { PARTS as P } from './final.jsx'
import { MOCK_PARTS as M } from './mock.jsx'
import { Person, Face, Peep } from './cast.jsx'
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
   - Wherever a slide can show something, it shows it: the months are drawn
     panels, a count of people is a row of people, the survey rounds are live
     charts, and the last slide is the three of us. Words on a slide are what
     the picture cannot say: a name, a number, a source, a limit.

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
// marks what goes wrong: the bet we missed, and the months Jordan goes without.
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
  { id: 'allie', first: 'Allie', name: 'Alexandra Arcaro', study: 'Neuroscience · Public Policy minor', photo: alliePhoto, link: 'linkedin.com/in/\nalexandra-arcaro-5457a4352' },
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

/* 1 · The challenge, in the words of the brief. The brief's own contrast is
   drawn: an older member beside a full ring, and Jordan beside an empty one.
   That ring is the deck's one picture, and it is his from here to the end. */
function Challenge({ at = 1 }) {
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { padding: '56px 80px' })}>
      <div aria-hidden="true" style={{ position: 'absolute', left: 734, top: 420, width: 546, height: 300, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 600, height: 600, borderRadius: '50%', background: TINT }} />
      </div>
      <span className="s2-rise" style={{ ...mono(SKY, 15), position: 'relative' }}><T p="c.ey">The challenge we were given · September 2026</T></span>
      <p className="s2-rise s2-d1" style={{ ...serif(50, '#FFFFFF'), lineHeight: 1.14, marginTop: 24, position: 'relative' }}>
        <T p="c.q">{'“Nobody has seriously asked\nwhat the equivalent might be\nfor an 18 to 30 year old.”'}</T>
      </p>
      <span className="s2-rise s2-d2" style={{ fontSize: 16, lineHeight: 1.45, color: FOG, marginTop: 16, position: 'relative' }}><T p="c.src">From the project brief Kaiser Permanente gave us, on supplemental benefits</T></span>

      <div className="s2-rise s2-d3" style={{ position: 'absolute', left: 30, bottom: 0, width: 316, height: 356 }}>
        <div style={{ position: 'absolute', left: 0, bottom: 0 }}><Person who="elder" h={286} look={1} delay={0.3} /></div>
        <div style={{ position: 'absolute', left: 174, top: 0 }}>
          <Ring size={142} sw={12}>
            <span style={count(35, '#FFFFFF')}><T p="c.r1">65+</T></span>
            <span style={{ fontSize: 14.5, fontWeight: 600, color: FOG }}><T p="c.r1s">extra benefits</T></span>
          </Ring>
        </div>
      </div>
      <div className="s2-rise s2-d4" style={{ position: 'absolute', left: 356, bottom: 0, width: 316, height: 356 }}>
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

/* 2 · Who asked. Our photos, each with the character that stands in for us
   through the rest of the talk. */
const Team = () => (
  <div className="s2" style={page(TINT, TEXT, { padding: '46px 72px 50px', gap: 26, justifyContent: 'center' })}>
    <Top eyp="tw.ey" ey="Who asked" hp="tw.h" h="Three students. One question." size={50} c={NAVY} />
    <div style={{ display: 'flex', gap: 20, alignItems: 'stretch' }}>
      {PEOPLE.map((p, i) => (
        <div key={p.id} className={`s2-rise s2-d${i + 2}`} style={{ flex: 1, background: CARD, borderRadius: 26, padding: '28px 28px 26px', display: 'flex', flexDirection: 'column', boxShadow: '0 14px 40px rgba(0,59,113,.10)' }}>
          <div style={{ position: 'relative', height: 262, borderBottom: `3px solid ${TINT}` }}>
            <div style={{ position: 'absolute', left: 4, bottom: 34 }}><Photo src={p.photo} name={p.name} size={184} /></div>
            <div style={{ position: 'absolute', right: -26, bottom: 0 }}><Person who={p.id} h={252} raise="r" wave delay={i * 0.7} /></div>
          </div>
          <p style={{ ...big(27, NAVY), lineHeight: 1.14, marginTop: 18 }}><T p={`tm.n${i}`}>{p.name}</T></p>
          <p style={{ fontSize: 17.5, lineHeight: 1.35, color: MUTE, margin: '6px 0 0', fontWeight: 500 }}><T p={`tm.s${i}`}>{p.study}</T></p>
        </div>
      ))}
    </div>
  </div>
)

/* 3 · Jordan, as a short story in four beats. The interview is real and the
   name is changed; the drawing is made up. The three wants are editable so
   they can be matched, word for word, to the interview record. On the last
   beat each want gets a price tag: Jordan pays for all of it himself. */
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
const SPOTS = [[786, 50], [922, 128], [776, 206]]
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

      <div style={{ position: 'absolute', left: 92, bottom: 0 }} className="s2-up s2-d2"><Person who="derek" h={300} hold="note" look={1} delay={0.8} /></div>
      <div style={{ position: 'absolute', right: 64, bottom: 0 }} className="s2-from-r"><Person who="jordan" h={424} look={-1} raise={hello ? 'l' : undefined} wave /></div>

      <Pop on={at >= 1} delay={0.25} style={{ position: 'absolute', left: 1096, top: 286 }}>
        <span style={{ width: 62, height: 62, borderRadius: '50%', background: KPB, display: 'grid', placeItems: 'center', boxShadow: `0 0 0 5px ${TINT}, 0 8px 20px rgba(0,59,113,.25)` }}>
          <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M5 12.6l4.4 4.4L19 7.4" /></svg>
        </span>
      </Pop>

      {[[986, 298, 8], [974, 280, 5]].map(([x, y, r], i) => (
        <Pop key={i} on={at >= 2} delay={i * 0.08} style={{ position: 'absolute', left: x - r, top: y - r }}>
          <span style={{ display: 'block', width: r * 2, height: r * 2, borderRadius: '50%', background: CARD, boxShadow: '0 2px 8px rgba(0,59,113,.14)' }} />
        </Pop>
      ))}
      {WANTS.map((w, i) => (
        <Pop key={i} on={at >= 2} delay={0.16 + i * 0.16} style={{ position: 'absolute', left: SPOTS[i][0], top: SPOTS[i][1] }}>
          <div className="s2-float" style={{ animationDelay: `${i * 0.9}s`, position: 'relative', display: 'flex', alignItems: 'center', gap: 12, background: CARD, borderRadius: 999, padding: '9px 26px 9px 10px', boxShadow: '0 10px 28px rgba(0,59,113,.16)' }}>
            <span style={{ width: 44, height: 44, borderRadius: '50%', background: KPB, display: 'grid', placeItems: 'center', flex: 'none' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">{iconFor(overrides?.[`jd.w${i}`] ?? w)}</svg>
            </span>
            <span style={{ fontSize: 28, fontWeight: 700, color: NAVY, whiteSpace: 'nowrap' }}><T p={`jd.w${i}`}>{w}</T></span>
            <span aria-hidden="true" style={{ position: 'absolute', right: -13, top: -13, width: 36, height: 36, borderRadius: '50%', background: FLAME_D, color: '#FFFFFF', display: 'grid', placeItems: 'center', fontSize: 20, fontWeight: 800, boxShadow: `0 0 0 3px ${TINT}`, opacity: at >= 3 ? 1 : 0, transform: at >= 3 ? 'none' : 'scale(.4)', transition: `opacity .3s ease ${0.1 + i * 0.14}s, transform .45s cubic-bezier(.3,1.5,.5,1) ${0.1 + i * 0.14}s` }}>$</span>
          </div>
        </Pop>
      ))}

      <Rev on={at >= 3} style={{ position: 'absolute', left: 364, bottom: 50, width: 480 }}>
        <div style={{ background: NAVY, borderRadius: 22, padding: '22px 26px 24px', boxShadow: '0 16px 40px rgba(0,59,113,.25)' }}>
          <p style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.26, color: FOG, margin: 0 }}>
            <T p="jd.q" b="#FFFFFF">{'None of that is a doctor’s visit.\n**So Jordan pays for it himself.**'}</T>
          </p>
        </div>
      </Rev>
    </div>
  )
}

/* The story's three months, as three drawn panels. They are shown twice: as
   they go (slide 4), and replayed with the allowance (slide 7). Jordan is a
   real interview; these three months are a story we wrote, with our
   partner's agreement, and both slides say so. Nothing in it is a finding. */
const MONTHS = [
  { lab: 'Month one', h: 'Saved up for one thing' },
  { lab: 'Month two', h: 'Dad’s accident' },
  { lab: 'Month three', h: 'His sister breaks her hand' },
]
const ITEMS = ['Gym', 'Sleep program']
const WARM = '#FCEBE2'
const Kept = ({ ok, p, children }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 13px 5px 6px', borderRadius: 999, fontSize: 16.5, fontWeight: 700, whiteSpace: 'nowrap', background: ok ? TINT : WARM, color: ok ? BLUE : FLAME_D }}>
    <span style={{ width: 24, height: 24, borderRadius: '50%', background: ok ? KPB : FLAME_D, display: 'grid', placeItems: 'center', flex: 'none' }}>
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" d={ok ? 'M5 12.6l4.4 4.4L19 7.4' : 'M6 6l12 12M18 6L6 18'} /></svg>
    </span>
    <span style={{ textDecoration: ok ? 'none' : 'line-through' }}><T p={p}>{children}</T></span>
  </span>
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
/* What Jordan is doing that month. `after` is the replay, with the allowance:
   the bills still come, and the gym stays. */
function Scene({ k, after }) {
  const trouble = !after && k > 1
  const lifting = { raise: 'both', hold: 'weight', holdL: 'weight' }
  const pose = after ? (k === 1 ? lifting : { raise: 'r', hold: 'weight', mood: 'calm' })
    : k === 1 ? lifting
      : k === 2 ? { hold: 'bill', mood: 'worried' }
        : { mood: 'sad', tilt: 9, l: 3, r: 3 }
  return (
    <div aria-hidden="true" style={{ height: 258, borderRadius: 14, background: trouble ? WARM : TINT, position: 'relative', overflow: 'hidden' }}>
      <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 30, background: trouble ? '#F6D9CB' : '#D3E7F2' }} />
      <div style={{ position: 'absolute', left: k === 1 ? 40 : 8, bottom: 4 }}><Person who="jordan" h={236} look={k === 1 ? 0 : 1} {...pose} /></div>
      {k === 1 && !after && <div style={{ position: 'absolute', right: 26, bottom: 20 }}><Coins /></div>}
      {k > 1 && <div style={{ position: 'absolute', right: 20, bottom: 18 }}><Bills n={k === 2 ? 3 : 6} /></div>}
      {after && (
        <div style={{ position: 'absolute', right: 12, top: 12 }}>
          <Ring size={54} sw={6} color={KPB} track={RULE}><span style={{ fontSize: 19, fontWeight: 800, color: NAVY, lineHeight: 1 }}>$</span></Ring>
        </div>
      )}
    </div>
  )
}
function Month({ k, m, after }) {
  const kept = (i) => after || (k === 1 && i === 0)
  return (
    <div style={{ flex: 1, background: CARD, borderRadius: 22, padding: 16, display: 'flex', flexDirection: 'column', gap: 9, boxShadow: '0 12px 34px rgba(0,59,113,.12)' }}>
      <Scene k={k} after={after} />
      <span style={{ ...mono(MUTE, 12.5), marginTop: 2 }}><T p={`sq.m${k}`}>{m.lab}</T></span>
      <p style={{ ...big(25, NAVY), lineHeight: 1.12 }}><T p={`sq.h${k}`}>{m.h}</T></p>
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        {ITEMS.map((name, i) => <Kept key={i} ok={kept(i)} p={`sq.k${i}`}>{name}</Kept>)}
      </div>
    </div>
  )
}

/* 4 · Then life happened. One click per month. */
function Months({ at = 3 }) {
  return (
    <div className="s2" style={page(TINT, TEXT, { padding: '44px 72px 56px' })}>
      <span className="s2-rise" style={mono(BLUE)}><T p="sq.ey">Jordan’s next three months · this part is our story, not our data</T></span>
      <h2 className="s2-rise s2-d1" style={{ ...big(52, NAVY), marginTop: 10 }}><T p="sq.h">Then life happened.</T></h2>
      <div style={{ position: 'absolute', right: 72, top: 28 }} className="s2-rise s2-d2">
        <Ring size={112} sw={9} pct={0} track={FLAME_D} dashed>
          <span style={num(31, FLAME_D)}><T p="sq.n">$0</T></span>
          <span style={mono(FLAME_D, 9.5)}><T p="sq.nl">set aside</T></span>
        </Ring>
      </div>
      <div style={{ display: 'flex', gap: 18, marginTop: 22, alignItems: 'stretch' }}>
        {MONTHS.map((m, i) => (
          <Rev key={i} on={at >= i} style={{ flex: 1, display: 'flex' }}><Month k={i + 1} m={m} /></Rev>
        ))}
      </div>
      <Rev on={at >= 3} style={{ marginTop: 'auto' }}>
        <p style={serif(34, NAVY)}><T p="sq.l1">Jordan still isn’t sick.</T></p>
        <p style={serif(34, KPB)}><T p="sq.l2">But the first thing to go was what keeps him well.</T></p>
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
      <div style={{ position: 'absolute', left: 716, bottom: 0 }} className="s2-up s2-d2"><Person who="derek" h={300} raise={up ? 'l' : undefined} high delay={0.5} /></div>
      <div style={{ position: 'absolute', left: 1024, bottom: 0 }} className="s2-up s2-d3"><Person who="allie" h={300} raise={up ? 'r' : undefined} high delay={1.3} /></div>
      <div style={{ position: 'absolute', left: 862, bottom: 0 }} className="s2-up s2-d1"><Person who="saba" h={324} raise={up ? 'l' : undefined} high /></div>
      <Rev on={at >= 1} style={{ position: 'absolute', left: 80, bottom: 54, width: 590 }}>
        <div style={{ background: NAVY, borderRadius: 20, padding: '20px 28px', display: 'flex', alignItems: 'center', gap: 24, boxShadow: '0 16px 40px rgba(0,30,70,.3)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: 'none', minWidth: 104 }}>
            <span style={num(60, SKY)}>{dash(counts.interviews)}</span>
            <span style={mono(FOG, 12)}><T p="rm.nl">interviews</T></span>
          </div>
          <p style={{ fontSize: 23, lineHeight: 1.32, color: '#DCE9F4', margin: 0, fontWeight: 500 }}>
            <T p="rm.say" b="#FFFFFF">{'This room is not our data.\n**Our interviews are: cost gets in the way, even for small things.**'}</T>
          </p>
        </div>
      </Rev>
    </div>
  )
}

/* 6 · The word "equivalent", answered with two people and two rings. Figures
   are from the team's market review; the source says two thirds of plans, so
   the slide says plans. */
const Equivalent = () => (
  <div className="s2" style={page(MIST, TEXT, { gap: 18, padding: '46px 72px 44px' })}>
    <Top eyp="eq.ey" ey="The equivalent of what?" hp="eq.h" h={'An allowance is not new to health plans.\nIt is new to our generation.'} size={42} />
    <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 18, flex: 1, minHeight: 0 }}>
      <div style={{ flex: 1, background: NAVY, borderRadius: 22, padding: '22px 30px 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={mono(FOG, 13)}><T p="eq.ml">Medicare Advantage · for people on Medicare</T></span>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flex: 1, minHeight: 0 }}>
          <Person who="elder" h={340} look={1} delay={0.4} style={{ marginLeft: -36 }} />
          <div style={{ flex: 1, alignSelf: 'center', display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 14 }}>
            <Ring size={176} sw={18} pct={0.66}>
              <span style={num(48, '#FFFFFF')}><T p="eq.n1">66%</T></span>
            </Ring>
            <span style={{ fontSize: 20, lineHeight: 1.26, color: '#FFFFFF', fontWeight: 600 }}><T p="eq.n1l">of plans include an over-the-counter allowance</T></span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, borderTop: `2px solid ${LINE}`, paddingTop: 10 }}>
              <span style={num(32, SKY)}><T p="eq.n2">≈$276</T></span>
              <span style={{ fontSize: 15, lineHeight: 1.3, color: FOG }}><T p="eq.n2l">{'a year,\nabout $23 a month'}</T></span>
            </div>
          </div>
        </div>
      </div>
      <div style={{ ...paperCard, borderRadius: 22, flex: 1, padding: '22px 30px 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={mono(BLUE, 13)}><T p="eq.yl">For members 18 to 30 · our market review</T></span>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flex: 1, minHeight: 0 }}>
          <Person who="jordan" h={340} look={1} mood="worried" delay={1.1} style={{ marginLeft: -36 }} />
          <div style={{ flex: 1, alignSelf: 'center', display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 14 }}>
            <Ring size={176} sw={18} pct={0} track="#9AA7BA" dashed>
              <span style={count(36, TEXT)}><T p="eq.n3">0 of 10</T></span>
            </Ring>
            <span style={{ fontSize: 20, lineHeight: 1.26, color: TEXT, fontWeight: 600 }}><T p="eq.n3l">offerings we reviewed are built for 18 to 30 year olds</T></span>
            {/* ten offerings, and not one is filled in */}
            <div aria-hidden="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 36px)', gap: 7, borderTop: `2px solid ${RULE}`, paddingTop: 12 }}>
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} style={{ height: 24, borderRadius: 7, border: `2px dashed #9AA7BA`, background: MIST }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
    <span className="s2-rise s2-d3" style={{ fontSize: 13.5, lineHeight: 1.4, color: MUTE }}><T p="eq.src3">Sources: KFF 2026 (66% of plans) and Milliman 2026 (about $23 a month). Our review, five national and five in California: Oscar, UnitedHealthcare, Aetna, Anthem, Cigna, Blue Shield CA, Anthem Blue Cross, Health Net, Molina and Aetna CA. What they offer young adults is mostly discount portals and apps.</T></span>
  </div>
)

/* 7 · The idea: the same three months, replayed with the money set aside.
   Same panels as slide 4 on purpose, so the only things that change are the
   ring, the ticks and Jordan. */
const Idea = () => (
  <div className="s2" style={page(TINT, TEXT, { padding: '44px 72px 56px' })}>
    <span className="s2-rise" style={mono(BLUE)}><T p="id.ey">The idea · a student concept, not an existing benefit</T></span>
    <h2 className="s2-rise s2-d1" style={{ ...big(48, NAVY), marginTop: 10, lineHeight: 1.14 }}><T p="id.h">What if the money was already set aside?</T></h2>
    <div style={{ position: 'absolute', right: 72, top: 28 }} className="s2-rise s2-d2">
      <Ring size={112} sw={9} color={KPB} track={RULE}>
        <span style={num(28, NAVY)}><T p="id.n">$300</T></span>
        <span style={mono(BLUE, 9.5)}><T p="id.nl">a year</T></span>
      </Ring>
    </div>
    <div style={{ display: 'flex', gap: 18, marginTop: 22, alignItems: 'stretch' }}>
      {MONTHS.map((m, i) => (
        <div key={i} className={`s2-rise s2-d${i + 2}`} style={{ flex: 1, display: 'flex' }}><Month k={i + 1} m={m} after /></div>
      ))}
    </div>
    <div className="s2-rise s2-d4" style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ background: NAVY, borderRadius: 16, padding: '13px 24px 15px' }}>
        <p style={{ fontSize: 20.5, lineHeight: 1.34, color: '#DCE9F4', margin: 0 }}>
          <T p="id.bar" b="#FFFFFF">**A wellbeing allowance.** $300 a year on top of the health plan, that can only go to health and wellbeing.</T>
        </p>
      </div>
      <span style={mono(MUTE, 11.5)}><T p="id.foot">At our example prices these three months use $220 of the $300. No price has been set.</T></span>
    </div>
  </div>
)

/* 8 · The prototype, driven by hand, and on the room's own phones. The phone
   is the same component the public /try page shows; it records nothing. In
   the story it is Jordan's parent who adds it, which is what our partners
   told us: the subscriber is the one who chooses. */
const PLUM = '#583985'
const STEPS = ['Add it at enrollment', 'Pick what helps', 'Pay with the allowance']
const Demo = () => (
  <div className="s2" style={page(MIST, TEXT, { flexDirection: 'row', alignItems: 'center', gap: 44, padding: '38px 64px' })}>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
      <span className="s2-rise" style={mono(BLUE)}><T p="dm.ey">What we built · live · in our story, Jordan’s mom adds it</T></span>
      <div className="s2-rise s2-d1" style={{ display: 'flex', alignItems: 'flex-end', height: 296, background: TINT, borderRadius: 24, padding: '0 6px' }}>
        <Person who="mom" h={276} look={1} hold="phone" delay={0.4} style={{ marginLeft: -22 }} />
        <div style={{ flex: 1, alignSelf: 'center', position: 'relative', background: PLUM, borderRadius: 24, padding: '18px 24px 20px', margin: '0 0 40px -8px' }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: -9, top: '50%', width: 24, height: 24, marginTop: -12, background: PLUM, transform: 'rotate(45deg)', borderRadius: 4 }} />
          <p style={{ ...big(28, '#FFFFFF'), lineHeight: 1.2, position: 'relative' }}><T p="dm.say">“I added something to our plan. Take a look.”</T></p>
        </div>
        <Person who="jordan" h={276} look={-1} style={{ marginRight: -22, marginLeft: -26 }} />
      </div>
      <div className="s2-rise s2-d2" style={{ display: 'flex', alignItems: 'stretch', gap: 8 }}>
        {STEPS.map((h, i) => (
          <div key={i} style={{ ...paperCard, borderRadius: 16, flex: 1, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 38, height: 38, borderRadius: '50%', background: KPB, color: '#FFFFFF', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: 19, fontWeight: 500, flex: 'none' }}>{i + 1}</span>
            <span style={{ fontSize: 19, fontWeight: 700, color: TEXT, lineHeight: 1.18 }}><T p={`dm.h${i + 1}`}>{h}</T></span>
          </div>
        ))}
      </div>
      <div className="s2-rise s2-d3" style={{ display: 'flex', alignItems: 'center', gap: 20, background: NAVY, borderRadius: 18, padding: '12px 24px 12px 12px' }}>
        <span style={{ display: 'block', borderRadius: 10, overflow: 'hidden', flex: 'none', lineHeight: 0 }}>{P.TRY_QR}</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={big(30, SKY)}><T p="dm.qr">Your turn. Scan it and spend the $300.</T></span>
          <span style={{ fontSize: 15, lineHeight: 1.4, color: FOG }}><T p="dm.foot">A student concept. Prices are examples, and no plan’s name is on it.</T></span>
        </div>
      </div>
    </div>
    <div style={{ width: 326, height: 634, position: 'relative', flex: 'none' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(.96)', transformOrigin: '0 0' }}>
        <Prototype hands name="Jordan" />
      </div>
    </div>
  </div>
)

/* 9 · Three bets, each with the bar that was set before it ran. The answer
   is the picture: five people who did, five who did not. */
const Peeps = ({ n = 5, of = 5, color = KPB, off = '#C9CFD9', size = 44 }) => (
  <div aria-hidden="true" style={{ display: 'flex', gap: 7, alignItems: 'flex-end' }}>
    {Array.from({ length: of }, (_, i) => <Peep key={i} size={size} color={i < n ? color : off} />)}
  </div>
)
const Pack = ({ c }) => (
  <span style={{ width: 92, height: 66, borderRadius: 14, border: `2.5px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, flex: 'none' }}>
    {[1, 0.7, 0.45].map((o) => <span key={o} style={{ width: 17, height: 17, borderRadius: 5, background: c, opacity: o }} />)}
  </span>
)
function Bets() {
  const { r1, r2 } = P.useProof()
  const people = r1.n + r2.n
  const Bet = ({ k, q, pic, n, t, foot, fc = MUTE, tone = TEXT }) => (
    <div style={{ ...paperCard, flex: 1, padding: '22px 24px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <span style={mono(BLUE)}>Bet #{k}</span>
      <p style={{ fontSize: 21.5, fontWeight: 600, lineHeight: 1.2, color: MUTE, margin: 0, minHeight: 52 }}><T p={`bt.q${k}`}>{q}</T></p>
      <div style={{ height: 84, display: 'flex', alignItems: 'flex-end', gap: 10, marginTop: 6 }}>{pic}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 4 }}>{n(tone)}</div>
      <p style={{ fontSize: 19, lineHeight: 1.36, color: TEXT, margin: 0, flex: 1 }}><T p={`bt.t${k}`} b={BLUE}>{t}</T></p>
      <span style={{ ...mono(fc, 12), lineHeight: 1.55, borderTop: `1px solid ${RULE}`, paddingTop: 12, minHeight: 37 }}><T p={`bt.f${k}`}>{foot}</T></span>
    </div>
  )
  return (
    <div className="s2" style={page(MIST, TEXT, { gap: 16, justifyContent: 'center', padding: '38px 72px 56px' })}>
      <Top eyp="bt.ey" ey="How we tested it" hp="bt.h" h="Three bets. We set the bar before each one." size={46} />
      <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 16, alignItems: 'stretch' }}>
        <Bet k="1" q="Would people want the choice?" tone={BLUE}
          pic={<Peeps n={5} />}
          n={(c) => <span style={count(62, c)}><T p="bt.n1">5 of 5</T></span>}
          t="chose **money they control** over a bundle someone picked for them."
          foot="Bar for Bet #1 · met" fc={BLUE} />
        <Bet k="2" q="What belongs in it?"
          pic={<><Pack c={KPB} /><span style={{ ...mono(MUTE, 13), alignSelf: 'center' }}>or</span><Pack c={NAVY} /><span style={{ ...count(27, MUTE), alignSelf: 'center', marginLeft: 4 }}>× 10</span></>}
          n={(c) => <><span style={{ ...num(62, c), letterSpacing: '-0.03em' }}>{people || '–'}</span><span style={mono(MUTE, 13)}>aged 18 to 30</span></>}
          t="each made **ten trade-offs** between two packages of equal value."
          foot="Two rounds, read separately · nobody was asked what they would pay" />
        <Bet k="3" q="Would people act on it?" tone={FLAME_D}
          pic={<Peeps n={0} />}
          n={(c) => <span style={count(62, c)}><T p="bt.n3">0 of 5</T></span>}
          t="clicked through from our first flyer in the first minute."
          foot="Bar for Bet #3: 4 of 5 within one minute, unprompted · missed" fc={FLAME_D} />
      </div>
      <div className="s2-rise s2-d3" style={{ background: NAVY, borderRadius: 16, padding: '17px 28px' }}>
        <p style={{ fontSize: 21, lineHeight: 1.4, color: '#DCE9F4', margin: 0 }}>
          <T p="bt.bar" b={SKY}>**Saying you want something is not the same as doing something.** So the bet we missed taught us the most.</T>
        </p>
      </div>
    </div>
  )
}

/* 10 · How a long list became three, as two live charts. Round 1 and round 2
   sit side by side and are never added together. Dental and vision are
   crossed out where they stood: wanted, and already in most plans. */
const TAKEN_OUT = ['dental', 'vision']
function Bars({ rows, nameOf, dark, mark = 0, out = [] }) {
  const ink = dark ? '#FFFFFF' : TEXT
  const soft = dark ? FOG : MUTE
  return rows.map((b, i) => {
    const gone = out.includes(b.id)
    const lead = !gone && i < mark
    return (
      <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '2px 0' }}>
        <span style={{ width: 206, flex: 'none', fontSize: 18.5, fontWeight: lead || gone ? 700 : 500, color: gone ? FLAME_D : lead ? ink : soft, textDecoration: gone ? 'line-through' : 'none', whiteSpace: 'nowrap' }}>{nameOf(b.id)}</span>
        <span style={{ flex: 1, height: 22, background: dark ? NAVY2 : '#E3EAF1', borderRadius: 999, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 999, width: `${b.mean * 100}%`, background: gone ? '#F3B596' : dark ? (lead ? SKY : '#5F93C2') : KPB }} />
          <span style={{ position: 'absolute', left: '50%', top: -4, bottom: -4, borderLeft: `2px dashed ${dark ? FOG : '#8E9AAD'}` }} />
        </span>
        <span style={{ ...num(17.5, gone ? FLAME_D : lead ? SKY : soft), width: 48, flex: 'none', textAlign: 'right', letterSpacing: 0 }}>{Math.round(b.mean * 100)}%</span>
      </div>
    )
  })
}
function Chose() {
  const { r1, r2 } = P.useProof()
  return (
    <div className="s2" style={page(MIST, TEXT, { gap: 16, padding: '46px 72px' })}>
      <Top eyp="ch.ey" ey="Bet #2 · what we learned" hp="ch.h" h="We did not ask what people want. We made them choose." size={41} />
      <div className="s2-rise s2-d2" style={{ display: 'flex', flex: 1, minHeight: 0, alignItems: 'stretch' }}>
        <div style={{ ...paperCard, borderRadius: 20, flex: 1, padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 11, justifyContent: 'center' }}>
          <span style={mono(BLUE, 13)}>Survey round 1 · {r1.n} aged 18 to 30 · live</span>
          {r1.n === 0
            ? <p style={{ fontSize: 20, color: TEXT, margin: 0 }}>Round 1 is loading.</p>
            : <Bars rows={r1.benefits} nameOf={(id) => BENEFIT_BY_ID[id]?.name || id} out={TAKEN_OUT} />}
          <p style={{ fontSize: 19, lineHeight: 1.36, color: TEXT, margin: '8px 0 0', fontWeight: 500 }}>
            <T p="ch.out" b={FLAME_D}>**Dental and vision** already come with most plans, so we took both out.</T>
          </p>
        </div>
        <span aria-hidden="true" style={{ alignSelf: 'center', flex: 'none', margin: '0 -13px', zIndex: 1, width: 46, height: 46, borderRadius: '50%', background: KPB, display: 'grid', placeItems: 'center', boxShadow: `0 0 0 5px ${MIST}` }}>
          <svg width="24" height="24" viewBox="0 0 24 24"><path fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" /></svg>
        </span>
        <div style={{ flex: 1.04, background: NAVY, borderRadius: 20, padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
          <span style={mono(SKY, 13)}>Survey round 2 · {r2.n} aged 18 to 30 · live</span>
          {r2.n === 0
            ? <p style={{ fontSize: 20, color: '#FFFFFF', margin: 0 }}>Round 2 is collecting.</p>
            : <Bars rows={r2.benefits} nameOf={(id) => R2_BY_ID[id]?.name || id} dark mark={2} />}
          <span style={{ fontSize: 13.5, lineHeight: 1.4, color: FOG, marginTop: 4 }}><T p="ch.cap">How often each benefit was in the package people picked. The dashed line is an even split. A small sample: a direction, not a ranking.</T></span>
        </div>
      </div>
      <div className="s2-rise s2-d3" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <span style={mono(BLUE)}><T p="ch.rl">Where it landed</T></span>
        {/* Everyday health is the lead idea, so it is listed first. */}
        <span style={{ background: NAVY, color: SKY, borderRadius: 999, padding: '9px 20px', fontSize: 19, fontWeight: 700 }}><T p="ch.c1">Everyday health · in no plan we reviewed</T></span>
        <span style={{ background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '9px 20px', fontSize: 19, fontWeight: 700 }}><T p="ch.c2">Mental wellbeing</T></span>
        <span style={{ background: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '9px 20px', fontSize: 19, fontWeight: 700 }}><T p="ch.c3">Physical wellbeing</T></span>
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

/* 12 · How it reaches Jordan: three moments, each drawn. Shaped by what the
   partners said on Dec 3, and marked as not yet tested. The quote is the
   real interview's. */
const Toggle = ({ on = true, w = 50 }) => {
  const h = Math.round(w * 0.56)
  return (
    <span aria-hidden="true" style={{ width: w, height: h, borderRadius: 999, background: on ? KPB : '#C3C8D1', position: 'relative', display: 'block', flex: 'none' }}>
      <span style={{ position: 'absolute', top: 3, left: on ? w - h + 3 : 3, width: h - 6, height: h - 6, borderRadius: '50%', background: '#FFFFFF' }} />
    </span>
  )
}
const slip = { background: CARD, borderRadius: 12, boxShadow: '0 6px 18px rgba(0,59,113,.14)' }
const tiny = (c) => ({ fontSize: 13.5, fontWeight: 700, color: c, whiteSpace: 'nowrap' })
const PICS = [
  // The subscriber turns it on, where the plan is already being chosen.
  <>
    <div style={{ position: 'absolute', left: 4, bottom: 2 }}><Person who="mom" h={172} look={1} /></div>
    <div style={{ ...slip, position: 'absolute', left: 140, top: 34, width: 180, padding: '13px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={tiny(MUTE)}>Health plan</span>
        <svg width="20" height="20" viewBox="0 0 24 24"><path fill="none" stroke={KPB} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" d="M5 12.6l4.4 4.4L19 7.4" /></svg>
      </div>
      <span style={{ height: 1, background: RULE }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={tiny(NAVY)}>Allowance</span><Toggle />
      </div>
    </div>
  </>,
  // A follow-up offer to a household with someone 18 to 30 in it.
  <>
    <div style={{ position: 'absolute', left: -2, bottom: 2 }}><Person who="mom" h={152} look={1} /></div>
    <div style={{ position: 'absolute', left: 70, bottom: 2 }}><Person who="jordan" h={152} look={1} mood="calm" /></div>
    <div style={{ ...slip, position: 'absolute', right: 12, top: 18, padding: '10px 16px 10px 10px', display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ width: 32, height: 32, borderRadius: '50%', background: KPB, display: 'grid', placeItems: 'center', flex: 'none' }}>
        <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#FFFFFF" d="M12 3a6 6 0 0 0-6 6v4.2L4.3 16.6c-.4.7.1 1.4.9 1.4h13.6c.8 0 1.3-.7.9-1.4L18 13.2V9a6 6 0 0 0-6-6zM9.6 19.6a2.5 2.5 0 0 0 4.8 0z" /></svg>
      </span>
      <span style={tiny(NAVY)}>Add it?</span>
    </div>
  </>,
  // At 26 the balance goes with him.
  <>
    <div style={{ position: 'absolute', left: 4, bottom: 2 }}><Person who="jordan" h={172} look={1} /></div>
    <div style={{ position: 'absolute', left: 138, top: 24, width: 186, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <span style={{ ...tiny(MUTE), background: CARD, border: `1px solid ${RULE}`, borderRadius: 999, padding: '4px 14px' }}>Parent’s plan</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Ring size={46} sw={6} color={KPB} track={RULE}><span style={{ fontSize: 16, fontWeight: 800, color: NAVY, lineHeight: 1 }}>$</span></Ring>
        <svg width="22" height="34" viewBox="0 0 22 34"><path fill="none" stroke={KPB} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" d="M11 3v26M3 21l8 8 8-8" /></svg>
      </div>
      <span style={{ ...tiny('#FFFFFF'), background: NAVY, borderRadius: 999, padding: '5px 16px' }}>His own plan</span>
    </div>
  </>,
]
const MOMENTS = [
  ['1', 'At open enrollment', 'The subscriber adds it for the family'],
  ['2', 'After enrollment', 'Offered to households with an 18 to 30 year old'],
  ['3', 'At 26', 'The balance rolls over to their own plan'],
]
const Reach = () => (
  <div className="s2" style={page(MIST, TEXT, { gap: 16, padding: '44px 72px 0' })}>
    <Top eyp="rc.ey" ey="How it reaches Jordan · proposed, not yet tested" hp="rc.h" h={'Jordan is on a parent’s plan.\nSo there are three moments to offer it.'} size={40} />
    <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
      {MOMENTS.map(([n, lab, h], i) => (
        <div key={n} style={{ ...paperCard, flex: 1, padding: 14, display: 'flex', flexDirection: 'column', gap: 9 }}>
          <div aria-hidden="true" style={{ height: 180, borderRadius: 12, background: TINT, position: 'relative', overflow: 'hidden' }}>{PICS[i]}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 2 }}>
            <span style={{ width: 30, height: 30, borderRadius: '50%', background: KPB, color: '#FFFFFF', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: 16, fontWeight: 500, flex: 'none' }}>{n}</span>
            <span style={mono(MUTE, 13)}><T p={`rc.l${n}`}>{lab}</T></span>
          </div>
          <p style={{ ...big(21.5, TEXT), lineHeight: 1.18 }}><T p={`rc.h${n}`}>{h}</T></p>
        </div>
      ))}
    </div>
    <div className="s2-rise s2-d3" style={{ display: 'flex', alignItems: 'flex-end', gap: 6, flex: 1, minHeight: 0 }}>
      <Person who="jordan" h={206} look={1} style={{ marginLeft: 44 }} />
      <div style={{ flex: 1, alignSelf: 'center', position: 'relative', background: CARD, borderRadius: 24, padding: '18px 28px 16px', boxShadow: '0 12px 34px rgba(0,59,113,.12)', marginBottom: 8 }}>
        <span aria-hidden="true" style={{ position: 'absolute', left: -9, top: '50%', width: 24, height: 24, marginTop: -12, background: CARD, transform: 'rotate(45deg)', borderRadius: 4 }} />
        <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 28, fontWeight: 500, lineHeight: 1.22, color: TEXT, margin: 0, position: 'relative' }}>
          <T p="rc.q">“I would want it to be affordable. If money isn’t used here, it can roll over to the next.”</T>
        </p>
        <span style={{ ...mono(MUTE, 12), display: 'block', marginTop: 8 }}><T p="rc.qw">Jordan, on what a benefit like this should be</T></span>
      </div>
      <p style={{ fontSize: 16, lineHeight: 1.4, color: MUTE, margin: '0 0 8px 22px', width: 212, flex: 'none', alignSelf: 'center' }}><T p="rc.f2" b={TEXT}>**These three moments came out of our partners’ feedback.**</T></p>
    </div>
  </div>
)

/* 13 · The research site, live. The site is the picture; the words are only
   the names of what it does. */
const TOOLS = ['Choice survey', 'Live results', 'Interview log', 'Market review']
const Site = () => (
  <div className="s2" style={page(NAVY, '#EAF3FA', { flexDirection: 'row', gap: 30, padding: '40px 48px', alignItems: 'stretch' })}>
    <div style={{ flex: 'none', width: 336, display: 'flex', flexDirection: 'column', gap: 16, justifyContent: 'center' }}>
      <span className="s2-rise" style={mono(SKY)}><T p="st.ey">The tool behind every number</T></span>
      <h2 className="s2-rise s2-d1" style={big(35, '#FFFFFF')}><T p="st.h">We built our own research site, and it stays with our partner.</T></h2>
      <div className="s2-rise s2-d2" style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 4 }}>
        {TOOLS.map((h, i) => (
          <div key={h} style={{ display: 'flex', gap: 14, alignItems: 'center', background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 14, padding: '10px 16px' }}>
            <span style={{ ...num(20, SKY), width: 22, flex: 'none' }}>{i + 1}</span>
            <span style={{ fontSize: 21, fontWeight: 700, color: '#FFFFFF' }}><T p={`st.h${i}`}>{h}</T></span>
          </div>
        ))}
      </div>
      <p className="s2-rise s2-d3" style={{ fontSize: 18.5, lineHeight: 1.36, color: SKY, fontWeight: 600, margin: '2px 0 0' }}><T p="st.f">Point it at another question or age group, and it runs again.</T></p>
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
  const Do = ({ k, h, s }) => (
    <div style={{ flex: 1, background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 18, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
      <span style={{ width: 56, height: 56, borderRadius: '50%', background: SKY, color: NAVY, display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: 27, fontWeight: 500, flex: 'none' }}>{k}</span>
      <div>
        <p style={{ ...big(25, '#FFFFFF'), lineHeight: 1.14 }}><T p={`nx.h${k}`}>{h}</T></p>
        <p style={{ fontSize: 16.5, lineHeight: 1.34, color: FOG, margin: '5px 0 0' }}><T p={`nx.s${k}`}>{s}</T></p>
      </div>
    </div>
  )
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { gap: 18, padding: '46px 72px', justifyContent: 'center' })}>
      <Top eyp="nx.ey" ey="What Kaiser Permanente could do next · our recommendation" hp="nx.h" h="Pilot a wellbeing allowance with members 18 to 30." size={46} c="#FFFFFF" ec={SKY} />
      <div className="s2-rise s2-d2" style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
        <Do k="1" h="One conversation" s="30 minutes with whoever runs enrollment" />
        <Do k="2" h="Pilot it at one moment" s="Set the bar before it starts" />
        <Do k="3" h="Let the pilot set price" s="We never tested price, on purpose" />
      </div>
      <div className="s2-rise s2-d3" style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
        <div style={{ flex: 1.2, background: SKY, borderRadius: 18, padding: '0 26px 0 6px', display: 'flex', alignItems: 'flex-end', gap: 4 }}>
          <Person who="jordan" h={216} raise="both" hold="weight" holdL="weight" style={{ marginTop: 14 }} />
          <div style={{ alignSelf: 'center', display: 'flex', flexDirection: 'column', gap: 8, padding: '18px 0' }}>
            <span style={mono(NAVY, 13)}><T p="nx.wl">Why it fits</T></span>
            <p style={{ ...big(25, NAVY), lineHeight: 1.2 }}><T p="nx.w">It is prevention: supporting people earlier and helping them stay healthy, before they need medical care.</T></p>
          </div>
        </div>
        <div style={{ flex: 1, border: `1px solid ${LINE}`, borderRadius: 18, padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'center' }}>
          <span style={mono(FOG, 13)}><T p="nx.el">Why we believe it</T></span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Peeps n={5} color={SKY} size={30} />
            <p style={{ fontSize: 18.5, lineHeight: 1.32, color: '#DCE9F4', margin: 0 }}><b style={{ color: '#FFFFFF' }}>5 of 5</b> <T p="nx.e1b">chose money they control over a fixed bundle</T></p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, borderTop: `1px solid ${LINE}`, paddingTop: 14 }}>
            <span style={{ ...num(50, SKY), minWidth: 78, textAlign: 'center', flex: 'none' }}>{dash(n)}</span>
            <p style={{ fontSize: 18.5, lineHeight: 1.32, color: '#DCE9F4', margin: 0 }}><T p="nx.e2b">people have finished it on their own, from a link</T></p>
          </div>
        </div>
      </div>
      <span className="s2-rise s2-d4" style={mono(FOG, 12)}><T p="nx.foot">A student recommendation. Nothing on this slide is a decision by Kaiser Permanente.</T></span>
    </div>
  )
}

/* 15 · The close, and the team. It stays up for questions, so the three of
   us are the picture: large photos, names and links, with the prototype one
   scan away. Jordan is back at the gym, inside the ring: the allowance,
   already set aside. A link shows once there is a real one. */
function Close() {
  const { overrides, editing } = useDeckContent()
  const hasLink = (i) => { const v = String(overrides?.[`tm.k${i}`] ?? PEOPLE[i].link).trim(); return v !== '' && v !== LINK_TO_FILL }
  return (
    <div className="s2" style={page(NAVY, '#EAF3FA', { padding: '34px 72px 46px', gap: 24, justifyContent: 'center' })}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 30 }}>
        <div>
          <span className="s2-rise" style={mono(FOG)}><T p="tm.ey">Thank you · we would love your questions</T></span>
          <p className="s2-rise s2-d1" style={{ ...serif(58, '#FFFFFF'), whiteSpace: 'nowrap', marginTop: 12 }}><T p="tm.l1">Jordan isn’t sick.</T></p>
          <p className="s2-rise s2-d2" style={{ ...serif(58, SKY), whiteSpace: 'nowrap' }}><T p="tm.l2">Let’s keep it that way.</T></p>
        </div>
        <div className="s2-rise s2-d2" style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
            <span style={num(30, '#FFFFFF')}><T p="tm.n">$300</T></span>
            <span style={mono(SKY, 11)}><T p="tm.nl">set aside</T></span>
          </div>
          <Ring size={172} sw={12}>
            <span aria-hidden="true" style={{ width: 140, height: 140, borderRadius: '50%', overflow: 'hidden', background: TINT, display: 'grid', placeItems: 'center' }}>
              <Person who="jordan" h={128} raise="both" hold="weight" holdL="weight" shadow={false} style={{ marginTop: 6 }} />
            </span>
          </Ring>
        </div>
      </div>
      <div className="s2-rise s2-d3" style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
        {PEOPLE.map((p, i) => (
          <div key={p.id} style={{ flex: 1, minWidth: 0, background: NAVY2, border: `1px solid ${LINE}`, borderRadius: 22, padding: '24px 14px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Photo src={p.photo} name={p.name} size={244} ring={SKY} gap={NAVY2} />
              <Face who={p.id} size={68} bg={TINT} ring={NAVY2} style={{ position: 'absolute', right: -10, bottom: -6 }} />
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
