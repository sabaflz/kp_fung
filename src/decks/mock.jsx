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
    { id: 'moment', nk: 'mock2-moment', who: 'Derek', node: P.S1, notes:
      "I want to start with someone we interviewed. Jordan is 21, works, goes to school, and has had health insurance their whole life.\n\nThis summer, Jordan noticed something wrong with the skin around their eyes. But Jordan's dad had hurt his shoulder that same month, and Jordan thought the family had already spent too much on health.\n\nSo instead of seeing a doctor, Jordan asked an AI what it might be. And never got it checked." },

    { id: 'why', nk: 'mock2-why', who: 'Derek', node: P.S2, notes:
      "Jordan had insurance. What stopped Jordan was money.\n\nAnd that's really common. Four in ten adults under thirty put off care they needed last year because of the cost.\n\nSo the problem we worked on isn't getting young people insured. It's that even with insurance, health has to compete with everything else they pay for.\n\nSo we asked: what if some money was already set aside, just for their wellbeing?" },

    { id: 'compare', nk: 'mock2-compare', who: 'Allie', node: P.S4, notes:
      "Here's what that looks like. Think about the end of the month, right after rent is paid.\n\nRight now, a doctor's visit or a gym membership comes out of the same money as rent and food. So every time, you have to decide if it's worth it. And most of the time, health loses.\n\nOur idea is a wellbeing allowance. It's three hundred dollars a year, on top of your health plan, that you can only spend on your health and wellbeing. The money is already there, so you're not choosing between that and groceries." },

    { id: 'demo', nk: 'mock2-demo', who: 'Saba', node: <Demo />, notes:
      "So we built it, and I'll show you live.\n\nThis is what you'd see when you sign up for your health plan. There's one extra option, the wellbeing allowance. I turn it on, and continue.\n\nNow I have three hundred dollars for the year, and three ways to use it: everyday health, mental wellbeing and physical wellbeing.\n\nLet's say I want a yoga class. I pick it, and I pay with the allowance. Twenty two dollars comes out of my balance, and I pay nothing myself.\n\nIf you want to try it, scan the code on the screen." },

    { id: 'proof', nk: 'mock2-proof', who: 'Derek', node: P.S6, notes:
      "But building it doesn't mean people want it. So we tested it three times, and each time we decided ahead of time what would count as success.\n\nFirst, we asked five people to choose between a fixed bundle of benefits and money they control. All five chose the money they control.\n\nSecond, we built a survey where people pick between two packages, ten times, so we can see which benefits matter most. That one is still running, and there's no clear winner yet.\n\nThird, we wanted to see if people would actually do something, not just say they like it. So we made a flyer and showed it to five people. None of them clicked." },

    { id: 'flyer2', nk: 'mock2-flyer2', who: 'Allie', node: P.SF2, notes:
      "When we looked at why, the problem was the flyer, not the idea.\n\nOn the left is what those five people saw. The only button was below the bottom of the screen, so it looked like a poster with nothing to press.\n\nOn the right is the new one. It's the same offer, but now there's one clear button and everything fits on the screen.\n\nThis week we started sending it to people who fit our target user, to see what they do on their own." },

    { id: 'call', nk: 'mock2-call', who: 'Saba', node: P.S9, notes:
      "So here's what we recommend. Test a three hundred dollar wellbeing allowance at enrollment, for members eighteen to thirty.\n\nWe want to be clear about what we don't know. We never tested price, and our numbers are small.\n\nSo what we're asking our partner for is small too. Thirty minutes with someone who runs enrollment, to choose one group of members and agree on what result would justify a real pilot." },

    { id: 'answers', nk: 'mock2-answers', who: 'Allie', node: <Answers />, notes:
      "Last, the three questions for today.\n\nHow many of our five real users do we have? The number on the screen is live from our site. It counts people who finished the whole survey on their own, from a link we sent them.\n\nWhat's most likely to break? Not getting to five. We sent our first invitations last night, and that was late.\n\nAnd what we need from you: tell us where you got confused, and whether our evidence convinced you.\n\nThank you." },
  ],
}

export default mock
