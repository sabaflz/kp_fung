import { useEffect, useState } from 'react'
import { T } from './content.jsx'
import { supabase, isConfigured } from '../lib/supabase.js'
import Prototype from '../pages/Prototype.jsx'
import { PARTS as P } from './final.jsx'

/* Mock pitch, Dec 1: the Dec 8 talk cut to about four minutes for the last
   class before demo day. It reuses the Final Showcase slides, so a fix there
   shows here too. Two slides are its own: the demo, driven live by hand, and
   the three answers the instructor asked every team to bring. */
const { base, card, tag, NAVY, SERIF, BAR, Head, Point, TRY_QR } = P

/* The demo, live. The phone on the right is the real prototype and nothing
   plays by itself: the speaker taps it. */
const Demo = () => (
  <div style={{ ...base('#F5F4F0', '#4A5568'), flexDirection: 'row', alignItems: 'center', gap: 44, padding: '44px 64px' }}>
    {BAR}
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Head eyp="d.ey" ey="What we built · live" hp="d.h2" h="$300 a year, set aside for wellbeing. One tap to add it." />
      <Point k="1" h="One tap at enrollment" p="No new app and no separate sign-up." />
      <Point k="2" h="Three ways to use it, up to five" p="Everyday health, mental wellbeing and physical wellbeing. Our survey decides what else earns a place." />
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

/* The three answers. The first is read from the site: finished runs that came
   through a link we sent, leaving out bare visits and our supervised sessions. */
function Answers() {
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
  const A = ({ k, q, children }) => (
    <div style={{ ...card, flex: 1, gap: 12, padding: '22px 24px' }}>
      <span style={tag('#7A8291')}><T p={`a.q${k}`}>{q}</T></span>
      {children}
    </div>
  )
  const body = { fontSize: 19.5, lineHeight: 1.42, color: '#16233E', margin: 0 }
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 18 }}>
      {BAR}
      <Head eyp="a.ey" ey="Where we are today" hp="a.h2" h="Three answers before Dec 8" />
      <div style={{ display: 'flex', gap: 16, flex: 1 }}>
        <A k="1" q="1 · How many of our 5 real users?">
          <span style={{ fontFamily: SERIF, fontSize: 76, fontWeight: 600, lineHeight: 1, color: '#003087' }}>{n == null ? '–' : n} <span style={{ fontSize: 34, color: '#7A8291' }}>of 5</span></span>
          <p style={body}><T p="a.p1">finished the ten picks on their own, from a link we sent. Live from our site. Invitations went out the night of Nov 30.</T></p>
        </A>
        <A k="2" q="2 · What is most likely to break?">
          <p style={{ ...body, fontFamily: SERIF, fontSize: 30, fontWeight: 600, lineHeight: 1.18 }}><T p="a.h2b">Not reaching five.</T></p>
          <p style={body}><T p="a.p2">We started outreach late, finals are close, and people who know us may be polite or silent. Each of us is inviting ten people by Wednesday.</T></p>
        </A>
        <A k="3" q="3 · What we need from you">
          <p style={{ ...body, fontFamily: SERIF, fontSize: 30, fontWeight: 600, lineHeight: 1.18 }}><T p="a.h3b">Tell us where you got lost.</T></p>
          <p style={body}><T p="a.p3">And whether the proof convinced you. If you are 18 to 30 and handle your own coverage, scan the code and try it.</T></p>
        </A>
      </div>
    </div>
  )
}

const mock = {
  id: 'mock',
  title: 'Mock pitch · Dec 1',
  slides: [
    /* Notes are the spoken script, word for word. `who` is the speaker label
       and is never read out. */
    { id: 'moment', nk: 'mock-moment', who: 'Derek', node: P.S1, notes:
      "In October I sat down with Jordan. Jordan's 21, works, goes to school, and has had health insurance their whole life.\n\nThis summer Jordan noticed something wrong with the skin around their eyes. Jordan's dad had hurt his shoulder that month, and Jordan figured the family's health money was used up.\n\nSo Jordan asked an AI what it might be.\n\nJordan never got it checked." },

    { id: 'why', nk: 'mock-why', who: 'Derek', node: P.S2, notes:
      "Jordan isn't unusual. Four in ten adults under thirty skipped or put off care they needed last year because of cost.\n\nAnd remember, Jordan has insurance. So here's the question we spent this semester on. What if the money for wellbeing was already set aside?" },

    { id: 'compare', nk: 'mock-compare', who: 'Allie', node: P.S4, notes:
      "Picture the 24th of the month. Rent went out last week.\n\nToday, every health cost comes out of the same money as rent and food, so it has to win. It loses.\n\nNow imagine three hundred dollars a year that's already set aside, and can only go to your wellbeing. There's nothing to weigh it against." },

    { id: 'demo', nk: 'mock-demo', who: 'Allie', node: <Demo />, notes:
      "So this is what we built, and I'm going to use it live.\n\nI'm enrolling in my health plan, and here's one extra. One tap, and it's added. Three hundred dollars a year, set aside for wellbeing.\n\nHere's my balance. I'll open physical wellbeing, pick a class, and pay with the allowance.\n\nTwenty two dollars from the allowance. Zero from my own pocket.\n\nAnd you can try it right now. Scan the code and tap around on your own phone." },

    { id: 'proof', nk: 'mock-proof', who: 'Saba', node: P.S6, notes:
      "So, a nice idea isn't evidence. We ran three bets, and we set the bar before each one.\n\nFive out of five chose money they control over a bundle picked for them.\n\nThen we had people trade packages against each other, ten times each, which ranks the benefits without ever asking about price. It's a small sample, with no clear winner yet.\n\nAnd then we tested whether people act. We handed five people our first flyer, and none of them clicked." },

    { id: 'flyer2', nk: 'mock-flyer2', who: 'Derek', node: P.SF2, notes:
      "The button was below the bottom of the screen, and the whole page read like a poster. That's a layout problem, not an idea problem.\n\nSo we rebuilt it that same week. And now we're sending it to people who aren't sitting next to us." },

    { id: 'call', nk: 'mock-call', who: 'Saba', node: P.S9, notes:
      "So here's our call. Test a three hundred dollar wellbeing allowance at enrollment, with members eighteen to thirty.\n\nWe don't know what it should cost, because we never asked. And our numbers are small.\n\nSo our ask is thirty minutes with one person who runs enrollment, to pick one group of members and decide what result would be worth a pilot." },

    { id: 'answers', nk: 'mock-answers', who: 'Saba', node: <Answers />, notes:
      "And three quick answers for today.\n\nHow many of our five real users do we have? The number on the screen is live. That's how many people finished the whole thing on their own, from a link we sent.\n\nWhat's most likely to break before December eighth? Not reaching five. Our invitations only went out last night.\n\nAnd what do we need from you? Tell us where you got lost, and whether you believed the proof." },
  ],
}

export default mock
