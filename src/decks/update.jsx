import { useEffect, useState } from 'react'
import { T } from './content.jsx'
import { supabase, isConfigured } from '../lib/supabase.js'
import Prototype from '../pages/Prototype.jsx'
import { PARTS as P } from './final.jsx'

/* Class update, Dec 1: three slides, about ninety seconds. Where we are, the
   proof that people used it, and what could break plus the ask. The numbers
   are read live from the site. */
const { base, card, tag, NAVY, SERIF, BAR, Head, Point, TRY_QR } = P

/* For anyone meeting the project cold: the problem, the question we were
   given, and what we did about it. */
const Intro = () => (
  <div style={{ ...base(NAVY, '#C9D6EA'), gap: 22 }}>
    <span style={{ ...tag('#6FB0EC'), fontSize: 15, letterSpacing: '2.5px' }}><T p="i.ey">Our project in one slide</T></span>
    <h2 style={{ fontFamily: SERIF, fontSize: 50, fontWeight: 600, lineHeight: 1.1, color: '#FFFFFF', margin: 0 }}>
      <T p="i.h2">Young adults have health insurance, and still go without care.</T>
    </h2>
    <div style={{ display: 'flex', gap: 18, flex: 1 }}>
      {[['The problem', '**4 in 10 adults under 30** skipped or put off care they needed last year because of cost. Health has to compete with rent and food.'],
        ['The question we were given', 'What extra benefits, on top of a health plan, would people **18 to 30** actually want and use?'],
        ['What we did', 'Interviewed young adults, designed a **wellbeing allowance**, built it, and tested whether people use it.']].map(([h, p], k) => (
        <div key={h} style={{ flex: 1, background: '#15264A', borderRadius: 18, padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={tag('#8FC3F2')}><T p={`i.l${k}`}>{h}</T></span>
          <p style={{ fontSize: 23, lineHeight: 1.4, color: '#D6E4F7', margin: 0 }}><T p={`i.p${k}`} b="#FFFFFF">{p}</T></p>
        </div>
      ))}
    </div>
    <span style={{ fontSize: 14, color: '#8FA6C6' }}><T p="i.src">Source: KFF, 2026.</T></span>
  </div>
)

const Where = () => (
  <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 20 }}>
    {BAR}
    <Head eyp="u1.ey" ey="Where we are" hp="u1.h2" h="A $300 wellbeing allowance, built and in people’s hands." />
    <div style={{ display: 'flex', gap: 18, flex: 1 }}>
      {[['1', 'The idea', '$300 a year, added at enrollment, for people 18 to 30 to spend only on their health and wellbeing.'],
        ['2', 'A working prototype', 'You can tap through it like the real thing. We will use it live in a moment.'],
        ['3', 'A live site behind it', 'It records each step people take, so we report what they did and not what they said.']].map(([k, h, p]) => (
        <div key={k} style={{ ...card, flex: 1, padding: '24px 26px', gap: 12 }}>
          <span style={{ fontFamily: SERIF, fontSize: 54, fontWeight: 600, lineHeight: 1, color: '#0067A8' }}>{k}</span>
          <span style={{ fontFamily: SERIF, fontSize: 29, fontWeight: 600, lineHeight: 1.15, color: '#16233E' }}><T p={`w.h${k}`}>{h}</T></span>
          <p style={{ fontSize: 20, lineHeight: 1.42, color: '#5B6678', margin: 0 }}><T p={`w.p${k}`}>{p}</T></p>
        </div>
      ))}
    </div>
  </div>
)

/* The demo. The phone is the working prototype and nothing plays by itself. */
const Demo = () => (
  <div style={{ ...base('#F5F4F0', '#4A5568'), flexDirection: 'row', alignItems: 'center', gap: 44, padding: '44px 64px' }}>
    {BAR}
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Head eyp="d.ey" ey="Demo · live" hp="d.h2" h="Here is what a member would see." />
      <Point k="1" h="Add it at enrollment" p="One extra option, turned on with one tap." />
      <Point k="2" h="See the balance" p="$300 for the year, and three ways to use it." />
      <Point k="3" h="Pay with the allowance" p="Pick a class. $22 from the balance, $0 from your pocket." />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: '#FFFFFF', border: '1px solid #E2E5EB', borderRadius: 16, padding: '12px 18px 12px 12px' }}>
        {TRY_QR}
        <span style={{ fontFamily: SERIF, fontSize: 25, fontWeight: 600, color: '#16233E' }}><T p="d.qr">Scan and try it on your phone.</T></span>
      </div>
    </div>
    <div style={{ flex: 'none', transform: 'scale(.9)', transformOrigin: 'center' }}>
      <Prototype hands name="Jordan" />
    </div>
  </div>
)

const LINKS = [['net-saba', 'Saba’s invitations'], ['net-derek', 'Derek’s invitations'], ['net-allie', 'Allie’s invitations'], ['discord', 'Discord'], ['telegram', 'Telegram']]
function Proof() {
  const [rows, setRows] = useState(null)
  useEffect(() => {
    if (!isConfigured) return
    let alive = true
    supabase.from('landing_events').select('session, source, event').in('event', ['flyer', 'done']).then(({ data, error }) => {
      if (alive && !error) setRows(data || [])
    })
    return () => { alive = false }
  }, [])
  const real = (rows || []).filter((e) => e.source && e.source !== 'direct' && e.source !== 'test' && !/^interview|^supervised/.test(e.source))
  const n = rows == null ? null : real.filter((e) => e.event === 'done').length
  const stat = (tag) => ({
    opened: new Set(real.filter((e) => e.source === tag && e.event === 'flyer').map((e) => e.session)).size,
    done: real.filter((e) => e.source === tag && e.event === 'done').length,
  })
  const cell = { padding: '9px 14px', fontSize: 19, color: '#16233E', borderTop: '1px solid #E9E7E1' }
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 16 }}>
      {BAR}
      <Head eyp="u2.ey" ey="Proof · live from our site" hp="u2.h2" h="People used it on their own, and the site recorded it." />
      <div style={{ display: 'flex', gap: 18, flex: 1 }}>
        <div style={{ flex: 'none', width: 380, background: '#15803D', borderRadius: 16, padding: '24px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8 }}>
          <span style={tag('#D7F5E0')}><T p="u2.l">Finished the core task</T></span>
          <span style={{ fontFamily: SERIF, fontSize: 120, fontWeight: 600, lineHeight: 1, color: '#FFFFFF' }}>{n == null ? '–' : n}</span>
          <span style={{ fontSize: 22, fontWeight: 700, color: '#D7F5E0' }}><T p="u2.g">Our goal was 5.</T></span>
          <p style={{ fontSize: 18, lineHeight: 1.4, color: '#FFFFFF', margin: 0 }}><T p="u2.t">Each one opened a link we sent and finished all ten picks, with nobody explaining anything.</T></p>
        </div>
        <div style={{ ...card, flex: 1, padding: '18px 22px', gap: 6 }}>
          <span style={tag('#7A8291')}><T p="u2.tl">By link, since Nov 30</T></span>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr>
              <th style={{ ...cell, borderTop: 0, textAlign: 'left', fontSize: 15, color: '#7A8291' }}>Sent through</th>
              <th style={{ ...cell, borderTop: 0, textAlign: 'right', fontSize: 15, color: '#7A8291' }}>Opened</th>
              <th style={{ ...cell, borderTop: 0, textAlign: 'right', fontSize: 15, color: '#7A8291' }}>Finished</th>
            </tr></thead>
            <tbody>
              {LINKS.map(([tagName, label]) => { const s = stat(tagName); return (
                <tr key={tagName}><td style={cell}>{label}</td><td style={{ ...cell, textAlign: 'right' }}>{rows == null ? '–' : s.opened}</td><td style={{ ...cell, textAlign: 'right', fontWeight: 700, color: '#166534' }}>{rows == null ? '–' : s.done}</td></tr>
              ) })}
            </tbody>
          </table>
          <span style={{ fontSize: 14.5, color: '#8A909C', marginTop: 'auto' }}><T p="u2.f">Counts are visits, so one person finishing twice counts twice. Every visit is listed with its time on our site.</T></span>
        </div>
      </div>
    </div>
  )
}

const Li = ({ k, children }) => (
  <p style={{ fontSize: 20.5, lineHeight: 1.4, color: '#16233E', margin: 0 }}><T p={k} b="#003087">{children}</T></p>
)
const Next = () => (
  <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 16 }}>
    {BAR}
    <Head eyp="u3.ey" ey="Before Dec 8" hp="u3.h2" h="What could break, and what we need from you." />
    <div style={{ display: 'flex', gap: 18, flex: 1 }}>
      <div style={{ ...card, flex: 1, padding: '24px 26px', gap: 16, borderTop: '6px solid #B45309' }}>
        <span style={tag('#9A5B13')}><T p="u3.la">What could break</T></span>
        <Li k="u3.a1">**Most people who finished know one of us.** This week we reach people who do not.</Li>
        <Li k="u3.a2">**No clear winner yet** for which benefits to add. The survey sample is still small.</Li>
      </div>
      <div style={{ flex: 1, background: '#003087', borderRadius: 14, padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <span style={tag('#8FC3F2')}><T p="u3.lb">Our ask</T></span>
        <p style={{ fontFamily: SERIF, fontSize: 30, fontWeight: 600, lineHeight: 1.2, color: '#FFFFFF', margin: 0 }}><T p="u3.b1">Tell us where you got lost, and whether the evidence convinced you.</T></p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 'auto' }}>
          <div style={{ borderRadius: 10, overflow: 'hidden', flex: 'none', lineHeight: 0 }}>{TRY_QR}</div>
          <p style={{ fontSize: 19, lineHeight: 1.4, color: '#D6E4F7', margin: 0 }}><T p="u3.b2">18 to 30 and handle your own coverage? Scan and try it.</T></p>
        </div>
      </div>
    </div>
  </div>
)

const update = {
  id: 'update',
  title: 'Class update · Dec 1',
  slides: [
    { id: 'intro', nk: 'intro1', who: 'Derek', node: <Intro />, notes:
      "Quick background on our project. A lot of people our age have health insurance and still skip care, because every health cost has to compete with rent and food. Our partner asked us what extra benefits people eighteen to thirty would actually want and use." },
    { id: 'where', nk: 'where2', who: 'Derek', node: <Where />, notes:
      "We built a wellbeing allowance: three hundred dollars a year, added at enrollment, that people eighteen to thirty can only spend on their health and wellbeing. There's a working prototype you can tap through, and a live site that tracks what people do with it." },
    { id: 'proof', nk: 'proof2', who: 'Allie', node: <Proof />, notes:
      "We sent a link to people who fit our target, with little explanation. Our goal was to get feedback from five real users. Seven have finished the whole survey on their own, and our site recorded every step: who opened it, who tapped through, and who completed all ten picks within the survey. You can see the table live on the screen." },
    { id: 'demo', nk: 'demo2', who: 'Saba', node: <Demo />, notes:
      "And this is the prototype, live.\n\nThis is what you'd see when you sign up for your health plan. There's one extra option, the wellbeing allowance. I turn it on, and continue.\n\nNow I have three hundred dollars for the year, and three ways to use it: everyday health, mental wellbeing and physical wellbeing.\n\nLet's say I want a yoga class. I pick it, and I pay with the allowance. Twenty two dollars comes out of my balance, and I pay nothing myself.\n\nIf you want to try it, scan the code." },
    { id: 'next', nk: 'next2', who: 'Saba', node: <Next />, notes:
      "Two things could break before December eighth. First, most of the people who finished know one of us, so this week we're reaching people who don't. Second, our survey still has no clear winner for which benefits to add, because the sample is small.\n\nAnd our ask. Tell us where you got lost, and whether the evidence convinced you." },
  ],
}

export default update
