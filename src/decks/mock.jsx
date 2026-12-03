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

/* The opening. The speaker tells the story; the slide only has to hold a
   person in mind: a name, three facts, and how it ended. */
const Moment = () => (
  <div style={{ ...base(NAVY, '#EEF3FA'), padding: '64px 84px', gap: 0, justifyContent: 'space-between' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <span style={{ ...tag('#6FB0EC'), fontSize: 15, letterSpacing: '2.5px' }}><T p="mo.ey">From our interviews</T></span>
        <p style={{ fontFamily: SERIF, fontSize: 124, fontWeight: 600, lineHeight: 0.95, color: '#FFFFFF', margin: 0 }}><T p="mo.name">Jordan, 21</T></p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {['Works', 'In school', 'Insured since childhood'].map((t, i) => (
            <span key={t} style={{ border: '2px solid #3D5FA8', color: '#D6E4F7', borderRadius: 999, padding: '9px 18px', fontSize: 20, fontWeight: 600 }}><T p={`mo.c${i}`}>{t}</T></span>
          ))}
        </div>
      </div>
      <div style={{ flex: 'none', transform: 'scale(.86)', transformOrigin: 'right center' }}>{Missed}</div>
    </div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 26, borderTop: '2px solid #2B4A73', paddingTop: 26 }}>
      <span style={{ fontFamily: SERIF, fontSize: 34, fontWeight: 600, color: '#AEC2DD' }}><T p="mo.b1">Noticed a skin problem.</T></span>
      <span style={{ fontFamily: SERIF, fontSize: 34, fontWeight: 600, color: '#AEC2DD' }}><T p="mo.b2">Asked an AI.</T></span>
      <span style={{ fontFamily: SERIF, fontSize: 34, fontWeight: 600, color: '#8FC3F2' }}><T p="mo.b3">Never got it checked.</T></span>
    </div>
  </div>
)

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

/* The recommendation, with the package spelled out and the story closed. */
function Rec() {
  const n = useFinished()
  const C = ({ k, lab, children }) => (
    <div style={{ ...card, flex: 1, gap: 10, padding: '20px 22px' }}>
      <span style={tag('#0067A8')}><T p={`r.l${k}`}>{lab}</T></span>
      {children}
    </div>
  )
  const body = { fontSize: 18.5, lineHeight: 1.42, color: '#16233E', margin: 0 }
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 16 }}>
      {BAR}
      <Head eyp="r.ey" ey="Our recommendation" hp="r.h2" h="Pilot the wellbeing allowance with members 18 to 30." />
      <div style={{ display: 'flex', gap: 16, flex: 1 }}>
        <C k="1" lab="The package">
          <p style={body}><T p="r.p1" b="#003087">**$300 a year**, added with one tap at enrollment. It starts with **everyday health, mental wellbeing and physical wellbeing**, with room for two more that members’ own choices decide.</T></p>
        </C>
        <C k="2" lab="Why we believe it">
          <p style={body}><T p="r.p2a" b="#003087">**5 of 5** chose money they control over a fixed bundle.</T></p>
          <p style={body}><b style={{ color: '#003087' }}>{n == null ? '–' : n}</b> <T p="r.p2b">people have finished it on their own from a link, with no one explaining.</T></p>
        </C>
        <C k="3" lab="What the pilot settles">
          <p style={body}><T p="r.p3">The price and what happens to unused money. We never tested price, on purpose, so those are decided with our partner.</T></p>
        </C>
      </div>
      <div style={{ background: '#003087', borderRadius: 14, padding: '18px 26px' }}>
        <p style={{ fontFamily: SERIF, fontSize: 27, fontWeight: 600, lineHeight: 1.25, color: '#FFFFFF', margin: 0 }}>
          <T p="r.close">Jordan waited because the family’s health money felt used up. This is money that would be Jordan’s own, already set aside.</T>
        </p>
      </div>
    </div>
  )
}

/* The three answers. */
function Answers() {
  const Q = ({ k, n, h, p }) => (
    <div style={{ ...card, flex: 1, gap: 10, padding: '22px 24px' }}>
      <span style={{ fontFamily: SERIF, fontSize: 50, fontWeight: 600, lineHeight: 1, color: '#0067A8' }}>{n}</span>
      <p style={{ fontFamily: SERIF, fontSize: 27, fontWeight: 600, lineHeight: 1.18, color: '#16233E', margin: 0 }}><T p={`q.h${k}`}>{h}</T></p>
      <p style={{ fontSize: 18.5, lineHeight: 1.42, color: '#5B6678', margin: 0 }}><T p={`q.p${k}`}>{p}</T></p>
    </div>
  )
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 16 }}>
      {BAR}
      <Head eyp="q.ey" ey="Before the showcase" hp="q.h2" h="Three places your expertise would help us most" />
      <div style={{ display: 'flex', gap: 16, flex: 1 }}>
        <Q k="1" n="1" h="Does the recommendation hold up?" p="A pilot at enrollment for members 18 to 30. What would make it stronger, and what would stop it?" />
        <Q k="2" n="2" h="How big is the moment?" p="Roughly how many members aged 18 to 30 go through enrollment each year?" />
        <Q k="3" n="3" h="Would Jordan ever see it?" p="Jordan is on a parent’s plan. If someone else handles the family’s enrollment, where should this offer appear?" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: '#003087', borderRadius: 14, padding: '12px 22px 12px 12px' }}>
        <div style={{ borderRadius: 8, overflow: 'hidden', flex: 'none', lineHeight: 0 }}>{TRY_QR}</div>
        <p style={{ fontFamily: SERIF, fontSize: 26, fontWeight: 600, lineHeight: 1.25, color: '#FFFFFF', margin: 0 }}><T p="q.qr">Try the prototype yourself while we talk. Scan and tap around.</T></p>
      </div>
    </div>
  )
}

const mock = {
  id: 'mock',
  // A small name tag in the corner of each slide while presenting, so a large
  // call can tell who is speaking without anyone announcing it.
  showSpeaker: true,
  title: 'Partner pitch · Dec 3',
  slides: [
    /* Notes are the spoken script, word for word. `who` is the speaker label
       and is never read out. */
    { id: 'moment', nk: 'mock5-moment', who: 'Derek', node: <Moment />, notes:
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

export default mock
