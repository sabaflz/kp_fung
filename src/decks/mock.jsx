import { useEffect, useState } from 'react'
import { T } from './content.jsx'
import { supabase, isConfigured } from '../lib/supabase.js'
import Prototype from '../pages/Prototype.jsx'
import { PARTS as P } from './final.jsx'

/* Mock pitch, Dec 1: the Dec 8 talk cut to about four minutes for the last
   class before demo day. It reuses the Final Showcase slides, so a fix there
   shows here too. Two slides are its own: the demo, driven live by hand, and
   the three answers the instructor asked every team to bring. */
const { base, card, tag, NAVY, SERIF, BAR, Head, Point, TRY_QR, Shot, Missed } = P

/* The opening, built in steps on a timeline. At 0 the name stands alone in
   the middle. On the first press it moves up to the corner and the first stop
   lights; each press after lights the next, and the last stays lit. */
const STOPS = [
  ['This summer', 'Skin problem around the eyes'],
  ['Same month', 'Dad got hurt. The family’s health money felt used up'],
  ['So instead', 'Asked an AI what it might be'],
  ['In the end', 'Never got it checked'],
]
const Moment = ({ at = 4 }) => {
  const open = at === 0
  const ease = 'all .55s cubic-bezier(.2,.7,.2,1)'
  return (
    <div style={{ ...base(NAVY, '#EEF3FA'), padding: 0, position: 'relative' }}>
      <div style={{ position: 'absolute', left: open ? 640 : 80, top: open ? 360 : 150, transform: open ? 'translate(-50%,-50%)' : 'translate(0,-50%)', transition: ease, whiteSpace: 'nowrap' }}>
        <p style={{ fontFamily: SERIF, fontSize: open ? 150 : 96, fontWeight: 600, lineHeight: 1, color: '#FFFFFF', margin: 0, transition: ease }}><T p="mo.name">Jordan, 21</T></p>
      </div>
      <span style={{ position: 'absolute', left: 80, top: 62, ...tag('#6FB0EC'), fontSize: 15, letterSpacing: '2.5px', opacity: open ? 0 : 1, transition: 'opacity .5s .2s' }}><T p="mo.ey">From our interviews</T></span>
      <span style={{ position: 'absolute', left: 80, top: 222, fontSize: 22, color: '#AEC2DD', fontWeight: 600, opacity: open ? 0 : 1, transition: 'opacity .5s .25s' }}><T p="mo.facts">Works · In school · Insured since childhood</T></span>
      <div style={{ position: 'absolute', right: 86, top: 44, transform: 'scale(.74)', transformOrigin: 'top right', opacity: open ? 0 : 1, transition: 'opacity .5s .3s' }}>{Missed}</div>
      <div style={{ position: 'absolute', left: 80, right: 80, top: 400, display: 'flex', opacity: open ? 0 : 1, transition: 'opacity .5s .3s' }}>
        <span style={{ position: 'absolute', left: 14, right: '13%', top: 13, borderTop: '4px solid #2B4A73' }} />
        {STOPS.map(([k, h], i) => {
          const now = at === i + 1, seen = at > i + 1, end = i === 3 && at >= 4
          const lit = now || end
          return (
            <div key={k} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14, position: 'relative', opacity: lit || seen ? 1 : 0.3, transition: 'opacity .35s' }}>
              <span style={{ width: 30, height: 30, borderRadius: '50%', background: lit ? '#8FC3F2' : NAVY, border: `4px solid ${lit ? '#8FC3F2' : '#5676B8'}`, boxShadow: `0 0 0 8px ${NAVY}${lit ? ', 0 0 0 12px rgba(143,195,242,.28)' : ''}`, zIndex: 1, transition: 'all .35s' }} />
              <span style={{ ...tag('#6FB0EC'), fontSize: 14 }}><T p={`mo.k${i}`}>{k}</T></span>
              <p style={{ fontFamily: SERIF, fontSize: 34, fontWeight: 600, lineHeight: 1.16, color: lit ? '#8FC3F2' : '#FFFFFF', margin: 0, paddingRight: 26, transition: 'color .35s' }}><T p={`mo.h${i}`}>{h}</T></p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* The demo, live. The phone on the right is the real prototype and nothing
   plays by itself: the speaker taps it. */
const Demo = () => (
  <div style={{ ...base('#F5F4F0', '#4A5568'), flexDirection: 'row', alignItems: 'center', gap: 44, padding: '44px 64px' }}>
    {BAR}
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Head eyp="d.ey" ey="What we built · live" hp="d.h2" h="$300 a year, set aside for wellbeing. One tap to add it." />
      <Point k="1" h="One tap at enrollment" p="No new app and no separate sign-up." />
      <Point k="2" h="Three ways to use it, up to five" p="Everyday health like pharmacy basics, mental wellbeing like coaching or a mindfulness app, physical wellbeing like a gym or a class." />
      <Point k="3" h="Pay with the allowance" p="The balance updates, and the year so far shows where it went." />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: '#FFFFFF', border: '1px solid #E2E5EB', borderRadius: 16, padding: '12px 18px 12px 12px' }}>
        {TRY_QR}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontFamily: SERIF, fontSize: 25, fontWeight: 600, color: '#16233E' }}><T p="d.qr">Scan and try it on your phone.</T></span>
          <span style={{ fontSize: 15, color: '#8A909C', lineHeight: 1.4 }}><T p="d.foot">A student concept. No plan’s name is on it, and no price has been set.</T></span>
        </div>
      </div>
    </div>
    <div style={{ flex: 'none', transform: 'scale(.9)', transformOrigin: 'center' }}>
      <Prototype hands name="Jordan" />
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
      setN((data || []).filter((e) => e.source && e.source !== 'direct' && e.source !== 'test' && !/^interview|^supervised|^class/.test(e.source)).length)
    })
    return () => { alive = false }
  }, [])
  return n
}

/* The third test, told forward: what the first flyer taught us, the rebuild,
   and what people have done with the new one since. */
function Flyer() {
  const n = useFinished()
  const Bul = ({ k, c, items }) => (
    <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 7 }}>
      {items.map((t, i) => <li key={i} style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.3, color: c }}><T p={`fl3.${k}${i}`}>{t}</T></li>)}
    </ul>
  )
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 0, justifyContent: 'space-between' }}>
      {BAR}
      <Head eyp="fl3.ey" ey="What testing taught us" hp="fl3.h2" h="Twice, people got stuck. Twice, we fixed it." />
      <div style={{ display: 'flex', gap: 30, alignItems: 'stretch' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={tag('#9A5B13')}><T p="fl3.la">First flyer</T></span>
          <Shot src="/final/flyer-v1.png" alt="The first version of the flyer" w={370} />
          <Bul k="a" c="#9A5B13" items={['Button below the screen', 'Benefits could not be tapped']} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={tag('#166534')}><T p="fl3.lb">Rebuilt flyer</T></span>
          <Shot src="/final/flyer-v2.png" alt="The rebuilt flyer" w={370} />
          <Bul k="b" c="#166534" items={['One clear button, always in view', 'Tap any benefit to see what is included']} />
        </div>
        <div style={{ flex: 1, background: '#15803D', borderRadius: 16, padding: '24px 26px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
          <span style={{ ...tag('#D7F5E0') }}><T p="fl.l">Since the rebuild</T></span>
          <span style={{ fontFamily: SERIF, fontSize: 96, fontWeight: 600, lineHeight: 1, color: '#FFFFFF' }}>{n == null ? '–' : n}</span>
          <p style={{ fontSize: 18.5, lineHeight: 1.42, color: '#FFFFFF', margin: 0 }}><T p="fl.t">people opened a link we sent and went all the way through, with nobody there to explain it.</T></p>
        </div>
      </div>
      <div style={{ background: '#FFFFFF', border: '1px solid #E2E5EB', borderLeft: '6px solid #003087', borderRadius: 12, padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={tag('#0067A8')}><T p="fl3.sl">Same lesson in our survey</T></span>
        <p style={{ fontSize: 19, lineHeight: 1.42, color: '#16233E', margin: 0 }}>
          <T p="fl3.st" b="#003087">The first version showed benefit names only, and people asked what they meant. **We added a plain description to each one, and the questions stopped.**</T>
        </p>
      </div>
    </div>
  )
}

/* The recommendation as a pilot in three steps, each with a small picture,
   then the evidence and the story's close. */
const body7 = { fontSize: 17.5, lineHeight: 1.4, color: '#5B6678', margin: 0 }
const PilotToggle = (
  <svg width="200" height="92" viewBox="0 0 200 92" aria-hidden="true">
    <rect x="1" y="1" width="198" height="90" rx="14" fill="#fff" stroke="#D5DAE3" strokeWidth="2" />
    <text x="15" y="33" fontFamily="Inter,sans-serif" fontWeight="700" fontSize="14.5" fill="#16233E">Wellbeing allowance</text>
    <text x="15" y="54" fontFamily="Inter,sans-serif" fontSize="12" fill="#5B6678">$300 a year. Spend it your way.</text>
    <rect x="141" y="62" width="44" height="22" rx="11" fill="#15803D" /><circle cx="174" cy="73" r="8" fill="#fff" />
  </svg>
)
/* A phone the size of a thumbnail, showing the same switch: a reminder that
   this is the screen from the demo. */
const PilotPhone = (
  <svg width="58" height="104" viewBox="0 0 58 104" aria-hidden="true">
    <rect x="1.5" y="1.5" width="55" height="101" rx="11" fill="#0E1E3A" />
    <rect x="5" y="5" width="48" height="94" rx="8" fill="#F5F7FB" />
    <rect x="5" y="5" width="48" height="16" rx="8" fill="#003087" /><rect x="5" y="13" width="48" height="8" fill="#003087" />
    <rect x="10" y="10.5" width="20" height="4" rx="2" fill="#AEC2DD" />
    <rect x="9" y="27" width="40" height="30" rx="5" fill="#fff" stroke="#D5DAE3" />
    <rect x="13" y="32" width="22" height="4" rx="2" fill="#16233E" /><rect x="13" y="40" width="16" height="3" rx="1.5" fill="#B7BFCC" />
    <rect x="32" y="46" width="13" height="7" rx="3.5" fill="#15803D" /><circle cx="41.5" cy="49.5" r="2.4" fill="#fff" />
    <rect x="9" y="62" width="40" height="12" rx="4" fill="#fff" stroke="#E2E5EB" />
    <rect x="9" y="84" width="40" height="10" rx="5" fill="#003087" />
  </svg>
)
const PilotRing = (
  <svg width="100" height="100" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="40" fill="none" stroke="#E2E7F0" strokeWidth="11" />
    <circle cx="50" cy="50" r="40" fill="none" stroke="#003087" strokeWidth="11" strokeLinecap="round" strokeDasharray="251" strokeDashoffset="62" transform="rotate(-90 50 50)" />
    <text x="50" y="56" textAnchor="middle" fontFamily="Georgia,serif" fontWeight="700" fontSize="21" fill="#16233E">$278</text>
  </svg>
)
const PilotBars = (
  <svg width="170" height="92" viewBox="0 0 170 92" aria-hidden="true">
    {[[0, 66, 'Who adds it'], [1, 44, 'Who uses it'], [2, 54, 'What they pick']].map(([i, w, l]) => (
      <g key={l}><text x="0" y={16 + i * 30} fontFamily="Inter,sans-serif" fontSize="12" fontWeight="600" fill="#5B6678">{l}</text>
        <rect x="0" y={21 + i * 30} width="170" height="7" rx="3.5" fill="#E2E7F0" /><rect x="0" y={21 + i * 30} width={w * 1.7} height="7" rx="3.5" fill="#3D5FA8" /></g>
    ))}
  </svg>
)
function Rec() {
  const n = useFinished()
  const St = ({ k, lab, h, p, pic }) => (
    <div style={{ ...card, flex: 1, padding: '18px 20px', gap: 8 }}>
      <div style={{ height: 108, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>{pic}</div>
      <span style={tag('#0067A8')}><T p={`pl.l${k}`}>{lab}</T></span>
      <p style={{ fontFamily: SERIF, fontSize: 25, fontWeight: 600, lineHeight: 1.15, color: '#16233E', margin: 0 }}><T p={`pl.h${k}`}>{h}</T></p>
      <p style={body7}><T p={`pl.p${k}`}>{p}</T></p>
    </div>
  )
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 14 }}>
      {BAR}
      <Head eyp="r.ey" ey="Our recommendation" hp="r.h2" h="Pilot the wellbeing allowance with members 18 to 30." />
      <div style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
        <St k="1" lab="1 · Offer it" h="One tap at enrollment" p="$300 a year, as one extra option next to the plan." pic={<>{PilotToggle}{PilotPhone}</>} />
        <St k="2" lab="2 · Members use it" h="Three ways to spend it" p="Everyday health, mental wellbeing and physical wellbeing, with room for two more." pic={PilotRing} />
        <St k="3" lab="3 · Learn from it" h="The pilot answers what we could not" p="Who adds it, who uses it, and what it should cost. We never tested price, on purpose." pic={PilotBars} />
      </div>
      <p style={{ fontSize: 18.5, lineHeight: 1.4, color: '#16233E', margin: 0 }}>
        <span style={{ ...tag('#0067A8'), marginRight: 12 }}><T p="pl.wl">Why we believe it</T></span>
        <b style={{ color: '#003087' }}>5 of 5</b> <T p="pl.w1">chose money they control over a fixed bundle, and</T> <b style={{ color: '#003087' }}>{n == null ? '–' : n}</b> <T p="pl.w2">people have finished it on their own from a link.</T>
      </p>
      <div style={{ background: '#003087', borderRadius: 14, padding: '16px 24px' }}>
        <p style={{ fontFamily: SERIF, fontSize: 24, fontWeight: 600, lineHeight: 1.25, color: '#FFFFFF', margin: 0 }}>
          <T p="r.close">Jordan waited because the family’s health money felt used up. This is money that would be Jordan’s own, already set aside.</T>
        </p>
      </div>
    </div>
  )
}

/* The three answers. */
function Answers() {
  const n = useFinished()
  const Q = ({ k, num, h, p }) => (
    <div style={{ ...card, flex: 1, gap: 8, padding: '18px 22px' }}>
      <p style={{ fontFamily: SERIF, fontSize: 25, fontWeight: 600, lineHeight: 1.18, color: '#16233E', margin: 0 }}><span style={{ color: '#0067A8', marginRight: 10 }}>{num}</span><T p={`q.h${k}`}>{h}</T></p>
      <p style={{ fontSize: 17.5, lineHeight: 1.4, color: '#5B6678', margin: 0 }}><T p={`q.p${k}`}>{p}</T></p>
    </div>
  )
  const Stat = ({ k, v, l }) => (
    <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', gap: 12 }}>
      <span style={{ fontFamily: SERIF, fontSize: 58, fontWeight: 600, lineHeight: 1, color: '#FFFFFF' }}>{v}</span>
      <span style={{ fontSize: 17, lineHeight: 1.25, color: '#C9D6EA', fontWeight: 600 }}><T p={`sc.l${k}`}>{l}</T></span>
    </div>
  )
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 14 }}>
      {BAR}
      <Head eyp="sc.ey" ey="One semester" hp="sc.h2" h="What we built, and where your expertise comes in" />
      <div style={{ display: 'flex', gap: 22, background: NAVY, borderRadius: 16, padding: '20px 28px' }}>
        <Stat k="1" v="11" l="interviews" />
        <Stat k="2" v="3" l="tests, each with a bar set first" />
        <Stat k="3" v="1" l="working prototype" />
        <Stat k="4" v={n == null ? '–' : n} l="people finished it on their own" />
      </div>
      <div style={{ display: 'flex', gap: 14, flex: 1 }}>
        <Q k="1" num="1" h="Does the recommendation hold up?" p="A pilot at enrollment for members 18 to 30. What would make it stronger, and what would stop it?" />
        <Q k="2" num="2" h="How big is the moment?" p="Roughly how many members aged 18 to 30 go through enrollment each year?" />
        <Q k="3" num="3" h="Would Jordan ever see it?" p="Jordan is on a parent’s plan. If someone else handles the family’s enrollment, where should this offer appear?" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: '#003087', borderRadius: 14, padding: '10px 22px 10px 10px' }}>
        <div style={{ borderRadius: 8, overflow: 'hidden', flex: 'none', lineHeight: 0, transform: 'scale(.86)', margin: -8 }}>{TRY_QR}</div>
        <p style={{ fontFamily: SERIF, fontSize: 25, fontWeight: 600, lineHeight: 1.25, color: '#FFFFFF', margin: 0 }}><T p="q.qr">Try the prototype yourself while we talk. Scan and tap around.</T></p>
      </div>
    </div>
  )
}

const mock = {
  id: 'mock',
  // A small name tag in the corner of each slide while presenting, so a large
  // call can tell who is speaking without anyone announcing it.
  showSpeaker: true,
  // A short settle-and-sweep when the slide changes.
  motion: true,
  title: 'Partner pitch · Dec 3',
  slides: [
    /* Notes are the spoken script, word for word. `who` is the speaker label
       and is never read out. */
    { id: 'moment', nk: 'mock5-moment', who: 'Derek', node: <Moment />, steps: 5, build: (at) => <Moment at={at} />, notes:
      "I want to start with someone we interviewed. Jordan is 21, works, goes to school, and has had health insurance their whole life.\n\nThis summer, Jordan noticed something wrong with the skin around their eyes. But Jordan's dad had hurt his shoulder that same month, and Jordan felt like the family had already spent too much on health.\n\nSo instead of seeing a doctor, Jordan asked an AI what it might be. And never got it checked." },

    { id: 'why', nk: 'mock5-why', who: 'Derek', node: P.S2, notes:
      "Jordan had insurance. What stopped Jordan was money.\n\nAnd that's really common. Four in ten adults under thirty put off care they needed last year because of the cost.\n\nEven with insurance, health has to compete with everything else they pay for.\n\nSo we asked: what if some money was already set aside, just for their wellbeing?" },

    { id: 'compare', nk: 'mock5-compare', who: 'Allie', node: P.S4, notes:
      "Think about the end of the month, right after rent is paid.\n\nRight now, a doctor's visit or a gym membership comes out of the same money as rent and food. So most of the time, health loses.\n\nOur idea is a wellbeing allowance. It's three hundred dollars a year, on top of your health plan, that you can only spend on your health and wellbeing. Things like cold medicine, a coaching session or a meditation app, a gym membership or a yoga class.\n\nThe money is already there, so you're not choosing between that and groceries." },

    { id: 'demo', nk: 'mock5-demo', who: 'Saba', node: <Demo />, notes:
      "So we built it, and I'll show you live.\n\nThis is what you'd see when you sign up for your health plan. There's one extra option, the wellbeing allowance. I turn it on, and continue.\n\nNow I have three hundred dollars for the year, and three ways to use it: everyday health, mental wellbeing and physical wellbeing.\n\nLet's say I want a yoga class. I pick it, and I pay with the allowance. Twenty two dollars comes out of my balance, and I pay nothing myself." },

    { id: 'proof', nk: 'mock5-proof', who: 'Derek', node: P.S6, notes:
      "But building it doesn't mean people want it. So we tested it three times, and each time we decided ahead of time what would count as success.\n\nFirst, we asked five people to choose between a fixed bundle of benefits and money they control. All five chose the money they control. That's why it's an allowance and not a bundle.\n\nSecond, we built a survey where people pick between two packages, ten times. That shows which benefits matter most. It's a small sample, so it's still running.\n\nAnd third, we tested whether people would actually do something with it." },

    { id: 'flyer', nk: 'mock5-flyer', who: 'Allie', node: <Flyer />, notes:
      "For that third test, we made a flyer and showed it to five people.\n\nThe first version is on the left. Nobody clicked, and when we looked again we saw why. The only button was below the bottom of the screen.\n\nSo we rebuilt it. On the right, there's one clear button and everything fits.\n\nThen we sent the new one out, with nobody there to explain it. The number in green is how many people have gone all the way through on their own since then." },

    { id: 'rec', nk: 'mock5-rec', who: 'Saba', node: <Rec />, notes:
      "So here's our recommendation. Pilot the wellbeing allowance with members eighteen to thirty, offered right at enrollment.\n\nStart with the three categories you saw, and let members' own choices decide what gets added.\n\nThe one thing we'd leave to the pilot is price, because we never tested it.\n\nAnd think back to Jordan. Jordan waited because the family's health money felt used up. With this, there would be money that was Jordan's own, already set aside." },

    { id: 'answers', nk: 'mock6-answers', who: 'Saba', node: <Answers />, notes:
      "That's our pitch. And since this is a dry run, there are three places where your expertise would help us most before the showcase.\n\nFirst, does the recommendation hold up? A pilot at enrollment for members eighteen to thirty. We'd like to know what would make it stronger, and what would stop it.\n\nSecond, how big is that moment? Roughly how many members that age go through enrollment each year?\n\nAnd third, Jordan is on a parent's plan. If someone else handles the family's enrollment, where would this offer need to appear for Jordan to see it?\n\nAnd while we talk, the prototype is yours to try. Just scan the code. Thank you." },
  ],
}

/* Pieces the Dec 8 showcase deck reuses. Exporting them changes nothing here. */
export const MOCK_PARTS = { Moment, Demo, Flyer, Rec, useFinished }

export default mock
