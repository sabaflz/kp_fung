import { T, useDeckContent } from './content.jsx'
import { useFindings } from '../lib/findings.js'
import { PARTS as P } from './final.jsx'
import { MOCK_PARTS as M } from './mock.jsx'

/* Showcase, Dec 8: the eight-minute talk, rebuilt after the partner dry run on
   Dec 3. It opens on the challenge in the partner's own words, shows the road
   from a long list to three benefits, what other plans offer, the research
   site behind every number, and who actually chooses the allowance. The
   earlier decks are untouched; this one only borrows their slides. */
const { base, card, tag, NAVY, SERIF, BAR, Head, useProof } = P
const { Moment, Demo, Flyer, Rec } = M
const navyTag = { ...tag('#6FB0EC'), fontSize: 15, letterSpacing: '2.5px' }

/* 1 · The challenge, quoted from the brief the team was handed. */
const Challenge = () => (
  <div style={{ ...base(NAVY, '#EEF3FA'), padding: '70px 90px', gap: 0, justifyContent: 'space-between' }}>
    <span style={navyTag}><T p="ch.ey">The challenge we were given · September 2026</T></span>
    <div style={{ display: 'flex', gap: 26 }}>
      <span style={{ fontFamily: SERIF, fontSize: 190, lineHeight: 0.72, color: '#3D5FA8', flex: 'none' }} aria-hidden="true">“</span>
      <p style={{ fontFamily: SERIF, fontSize: 56, fontWeight: 600, lineHeight: 1.14, color: '#FFFFFF', margin: 0 }}>
        <T p="ch.q">Nobody has seriously asked what the equivalent might be for an 18 to 30 year old.</T>
      </p>
    </div>
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', borderTop: '2px solid #2B4A73', paddingTop: 24 }}>
      <span style={{ fontFamily: SERIF, fontSize: 60, fontWeight: 600, color: '#8FC3F2' }}><T p="ch.a">So we asked.</T></span>
      <span style={{ fontSize: 17, color: '#8FA6C6' }}><T p="ch.src">From our partner’s project brief, on supplemental benefits</T></span>
    </div>
  </div>
)

/* 4 · How a long list became three. Counts are read live. */
function Journey() {
  const { counts } = useFindings()
  const { r1, r2 } = useProof()
  const n = (v) => (v ? v : '–')
  const Stage = ({ k, big, lab, h, p, hot }) => (
    <div style={{ flex: 1, background: hot ? '#003087' : '#FFFFFF', border: hot ? 'none' : '1px solid #E2E5EB', borderRadius: 16, padding: '22px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ fontFamily: SERIF, fontSize: 76, fontWeight: 600, lineHeight: 1, color: hot ? '#FFFFFF' : '#003087' }}>{big}</span>
        <span style={{ ...tag(hot ? '#8FC3F2' : '#7A8291') }}><T p={`j.l${k}`}>{lab}</T></span>
      </div>
      <p style={{ fontFamily: SERIF, fontSize: 27, fontWeight: 600, lineHeight: 1.18, color: hot ? '#FFFFFF' : '#16233E', margin: 0 }}><T p={`j.h${k}`}>{h}</T></p>
      <p style={{ fontSize: 18, lineHeight: 1.42, color: hot ? '#D6E4F7' : '#5B6678', margin: 0 }}><T p={`j.p${k}`}>{p}</T></p>
    </div>
  )
  const Chip = ({ k, t, c, bg }) => (<span style={{ background: bg, color: c, borderRadius: 999, padding: '9px 18px', fontSize: 19, fontWeight: 700 }}><T p={`j.c${k}`}>{t}</T></span>)
  return (
    <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 16 }}>
      {BAR}
      <Head eyp="j.ey" ey="How we got here" hp="j.h2" h="From a long list of benefits to three, one test at a time." />
      <div style={{ display: 'flex', gap: 12, alignItems: 'stretch', flex: 1 }}>
        <Stage k="1" big={n(counts.interviews)} lab="interviews" h="What gets in the way?" p="Cost, and not knowing what a plan already covers." />
        <Stage k="2" big={n(r1.n)} lab="survey, round 1" h="Dental came first" p="But dental and vision are already offered almost everywhere." />
        <Stage k="3" big="2" lab="benefits removed" h="So we took them out" p="A supplemental benefit should add something, not repeat it." />
        <Stage k="4" hot big={n(r2.n)} lab="survey, round 2" h="Wellbeing led" p="Mental and physical wellbeing came out on top." />
      </div>
      <div style={{ ...card, flexDirection: 'row', alignItems: 'center', gap: 14, padding: '16px 22px', flexWrap: 'wrap' }}>
        <span style={tag('#0067A8')}><T p="j.rl">Where it landed</T></span>
        {/* Everyday health is the lead idea, so it is listed first. The keys stay as they were so saved text follows its chip. */}
        <Chip k="3" t="Everyday health · in no plan we reviewed" c="#003087" bg="#E7EEF9" />
        <Chip k="1" t="Mental wellbeing" c="#FFFFFF" bg="#003087" />
        <Chip k="2" t="Physical wellbeing" c="#FFFFFF" bg="#003087" />
        <Chip k="4" t="Next to add: skin care, what Jordan needed" c="#166534" bg="#E4F3E9" />
      </div>
    </div>
  )
}

/* 5 · What other plans offer. Figures are from the team's market review. */
const PLANS = ['Oscar', 'UnitedHealthcare', 'Aetna', 'Anthem', 'Cigna', 'Blue Shield CA', 'Anthem Blue Cross', 'Health Net', 'Molina', 'Aetna CA']
const Market = () => (
  <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 16 }}>
    {BAR}
    <Head eyp="mk.ey" ey="What is already out there" hp="mk.h2" h="Most members over 65 already get an allowance. Members our age do not." />
    <div style={{ display: 'flex', gap: 16, flex: 1 }}>
      <div style={{ ...card, flex: 1.1, padding: '22px 24px', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <span style={{ fontFamily: SERIF, fontSize: 78, fontWeight: 600, lineHeight: 1, color: '#003087', whiteSpace: 'nowrap', flex: 'none' }}><T p="mk.n">0 of 10</T></span>
          <span style={{ fontSize: 20, lineHeight: 1.3, color: '#16233E', fontWeight: 600 }}><T p="mk.nl">offerings we reviewed are built for 18 to 30 year olds</T></span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
          {PLANS.map((x) => (<span key={x} style={{ border: '1px solid #D5DAE3', borderRadius: 999, padding: '5px 12px', fontSize: 14.5, color: '#5B6678', fontWeight: 600 }}>{x}</span>))}
        </div>
        <p style={{ fontSize: 16.5, lineHeight: 1.4, color: '#5B6678', margin: 'auto 0 0' }}><T p="mk.f">Five national and five in California, from eight insurers. What they offer young adults is mostly discount portals and apps.</T></p>
      </div>
      <div style={{ flex: 1, background: NAVY, borderRadius: 16, padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <span style={tag('#8FC3F2')}><T p="mk.ml">Medicare Advantage, for comparison</T></span>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <span style={{ fontFamily: SERIF, fontSize: 64, fontWeight: 600, lineHeight: 1, color: '#FFFFFF' }}><T p="mk.m1">≈$276</T></span>
          <span style={{ fontSize: 18, lineHeight: 1.3, color: '#D6E4F7' }}><T p="mk.m1l">a year in over-the-counter allowance, in about two thirds of plans</T></span>
        </div>
        <div style={{ borderTop: '2px solid #2B4A73', paddingTop: 14, display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <span style={{ fontFamily: SERIF, fontSize: 64, fontWeight: 600, lineHeight: 1, color: '#8FC3F2' }}><T p="mk.m2">$300</T></span>
          <span style={{ fontSize: 18, lineHeight: 1.3, color: '#D6E4F7' }}><T p="mk.m2l">a year is the same idea, reimagined for the next generation</T></span>
        </div>
        <span style={{ fontSize: 13.5, color: '#8FA6C6', marginTop: 'auto' }}><T p="mk.src">KFF 2026 (66% of plans) and Milliman 2026 (about $23 a month). Full source list on our research site.</T></span>
      </div>
    </div>
  </div>
)

/* 10 · The research site, live, and what it does. */
const Tool = () => (
  <div style={{ ...base(NAVY, '#C9D6EA'), flexDirection: 'row', gap: 30, padding: '40px 48px', alignItems: 'stretch' }}>
    <div style={{ flex: 'none', width: 400, display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'center' }}>
      <span style={navyTag}><T p="tl.ey">The tool behind every number</T></span>
      <h2 style={{ fontFamily: SERIF, fontSize: 40, fontWeight: 600, lineHeight: 1.08, color: '#FFFFFF', margin: 0 }}><T p="tl.h2">We built our own research site, and it stays with our partner.</T></h2>
      {[['Choice survey', 'Ranks any set of benefits head to head.'], ['Live results', 'Every answer and every step, as it happens.'], ['Interview log', 'Question sets, quotes and follow-ups in one place.'], ['Market review', 'What ten insurer offerings include, side by side.']].map(([h, p], i) => (
        <div key={h} style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#8FC3F2', flex: 'none', transform: 'translateY(-2px)' }} />
          <p style={{ fontSize: 18.5, lineHeight: 1.36, color: '#D6E4F7', margin: 0 }}><b style={{ color: '#FFFFFF' }}><T p={`tl.h${i}`}>{h}</T></b> <T p={`tl.p${i}`}>{p}</T></p>
        </div>
      ))}
      <p style={{ fontSize: 17, color: '#8FC3F2', fontWeight: 600, margin: '6px 0 0' }}><T p="tl.f">Point it at another question or age group, and it runs again.</T></p>
    </div>
    <div style={{ flex: 1, borderRadius: 14, overflow: 'hidden', background: '#FFFFFF', display: 'flex', flexDirection: 'column', boxShadow: '0 18px 50px rgba(0,0,0,.35)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 14px', background: '#E7EAF0' }}>
        {[0, 1, 2].map((i) => <span key={i} style={{ width: 11, height: 11, borderRadius: '50%', background: '#D7DBE3' }} />)}
        <span style={{ marginLeft: 10, fontSize: 13, color: '#5B6678' }}>Benefits Research · live</span>
      </div>
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <iframe title="The research site, live" src="/bets/2?embed=1" style={{ position: 'absolute', left: 0, top: 0, width: '142.86%', height: '142.86%', border: 0, transform: 'scale(.7)', transformOrigin: '0 0' }} />
      </div>
    </div>
  </div>
)

/* 11 · Who actually chooses it. Shaped by what the partners said on Dec 3. */
const Reach = () => (
  <div style={{ ...base('#F5F4F0', '#4A5568'), gap: 16 }}>
    {BAR}
    <Head eyp="rc.ey" ey="How it reaches Jordan" hp="rc.h2" h="Jordan is on a parent’s plan, so there are three moments to offer it." />
    <div style={{ display: 'flex', gap: 14, flex: 1 }}>
      {[['1', 'At open enrollment', 'The subscriber adds it for the family', 'One extra option next to the plan, chosen by the person who enrolls the household.'],
        ['2', 'After enrollment', 'Offered to households with an 18 to 30 year old', 'A follow-up offer once the plan is chosen, so it is not buried in the first decision.'],
        ['3', 'At 26', 'The balance rolls over to their own plan', 'Aging off a parent’s plan becomes a reason to stay, not a moment to leave.']].map(([n, lab, h, p], i) => (
        <div key={n} style={{ flex: 1, background: i === 2 ? '#003087' : '#FFFFFF', border: i === 2 ? 'none' : '1px solid #E2E5EB', borderRadius: 16, padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ fontFamily: SERIF, fontSize: 54, fontWeight: 600, lineHeight: 1, color: i === 2 ? '#8FC3F2' : '#0067A8' }}>{n}</span>
          <span style={tag(i === 2 ? '#8FC3F2' : '#7A8291')}><T p={`rc.l${n}`}>{lab}</T></span>
          <p style={{ fontFamily: SERIF, fontSize: 27, fontWeight: 600, lineHeight: 1.16, color: i === 2 ? '#FFFFFF' : '#16233E', margin: 0 }}><T p={`rc.h${n}`}>{h}</T></p>
          <p style={{ fontSize: 17.5, lineHeight: 1.42, color: i === 2 ? '#D6E4F7' : '#5B6678', margin: 0 }}><T p={`rc.p${n}`}>{p}</T></p>
        </div>
      ))}
    </div>
    <p style={{ fontSize: 17, lineHeight: 1.4, color: '#5B6678', margin: 0 }}><T p="rc.f" b="#003087">**It fits every route:** built into a plan, sold as an add-on, or offered to dependents. These three moments came out of our partners’ feedback.</T></p>
  </div>
)

/* 13 · The team. Stays up for questions. Names and links are editable. */
const LINK_TO_FILL = 'linkedin.com/in/…'
const PEOPLE = [
  ['Saba Feilizadeh', 'Computer Science', LINK_TO_FILL],
  ['Derek Hernandez Alonso', 'Integrative Biology', LINK_TO_FILL],
  ['Alexandra Arcaro', 'Neuroscience · Public Policy minor', LINK_TO_FILL],
]
const Team = () => {
  // A link line shows once someone has typed a real one through Edit text.
  // Until then it is left off the slide; it is always there while editing.
  const { overrides, editing } = useDeckContent()
  const hasLink = (i) => { const v = String(overrides?.[`tm.k${i}`] ?? LINK_TO_FILL).trim(); return v !== '' && v !== LINK_TO_FILL }
  return (
  <div style={{ ...base(NAVY, '#EEF3FA'), padding: '64px 80px', gap: 0, justifyContent: 'space-between' }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <span style={navyTag}><T p="tm.ey">Thank you</T></span>
      <h2 style={{ fontFamily: SERIF, fontSize: 58, fontWeight: 600, lineHeight: 1.05, color: '#FFFFFF', margin: 0 }}><T p="tm.h2">Already set aside.</T></h2>
      <p style={{ fontSize: 22, color: '#AEC2DD', margin: 0 }}><T p="tm.sub">A wellbeing allowance for the next generation of members.</T></p>
    </div>
    <div style={{ display: 'flex', gap: 18 }}>
      {PEOPLE.map(([name, study, link], i) => (
        <div key={name} style={{ flex: 1, background: '#15264A', borderRadius: 18, padding: '24px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ width: 62, height: 62, borderRadius: '50%', background: '#1D3A6E', display: 'grid', placeItems: 'center', fontFamily: SERIF, fontSize: 26, fontWeight: 600, color: '#8FC3F2' }}>{name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
          <p style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 600, lineHeight: 1.12, color: '#FFFFFF', margin: 0 }}><T p={`tm.n${i}`}>{name}</T></p>
          <p style={{ fontSize: 17.5, color: '#AEC2DD', margin: 0 }}><T p={`tm.s${i}`}>{study}</T></p>
          {(editing || hasLink(i)) && <p style={{ fontSize: 16.5, color: '#8FC3F2', margin: 0, fontWeight: 600, overflowWrap: 'anywhere' }}><T p={`tm.k${i}`}>{link}</T></p>}
        </div>
      ))}
    </div>
  </div>
  )
}

const showcase = {
  id: 'showcase',
  title: 'Showcase · Dec 8',
  showSpeaker: true,
  motion: true,
  slides: [
    /* Notes are the spoken script, word for word. `who` is the speaker label
       and is never read out. */
    { id: 'challenge', who: 'Saba', node: <Challenge />, notes:
      "In September, our partner gave us a challenge, and one line in it stayed with us. Nobody has seriously asked what the equivalent might be for an eighteen to thirty year old.\n\nSo we asked." },

    { id: 'moment', who: 'Derek', node: <Moment />, steps: 5, build: (at) => <Moment at={at} />, notes:
      "Let me tell you about someone we met. In October I sat down with Jordan. They're 21. They work, they go to school, and they've had health insurance their whole life.\n\nThis summer, Jordan noticed something wrong with the skin around their eyes. Around the same time, their dad had hurt his shoulder, and Jordan figured the family's money for health was already used up.\n\nSo Jordan did what a lot of us might do. They asked an AI what it might be.\n\nBut Jordan never got it checked." },

    { id: 'why', who: 'Derek', node: P.S2, notes:
      "And Jordan isn't alone. Four in ten adults under thirty skipped or put off care they needed last year because of cost.\n\nWhat stuck with us is that Jordan actually had insurance. Having coverage doesn't mean you feel like you can afford to use it.\n\nSo we asked: what if some money was already set aside, just for their wellbeing?" },

    { id: 'journey', who: 'Allie', node: <Journey />, notes:
      "Getting to that idea took most of the semester. We started with sixteen interviews and a long list of possible benefits.\n\nOur first survey had people choose between packages, and dental came out on top. But dental and vision are already offered almost everywhere, and they wouldn't set our idea apart. So we took them out and ran a second round.\n\nThis time, mental and physical wellbeing led. We kept everyday health, because none of the plans we reviewed offers it. And the next benefit people would add is skin care, which is exactly what Jordan needed." },

    { id: 'market', who: 'Derek', node: <Market />, notes:
      "We also looked at what's already out there. We reviewed ten offerings, five national and five in California. Not one is built for people our age.\n\nMeanwhile, most members over sixty five already get something like this. About two thirds of Medicare Advantage plans include an over the counter allowance, worth about two hundred seventy six dollars a year.\n\nSo our idea isn't new to health plans. It's new to our generation." },

    { id: 'idea', who: 'Allie', node: P.S4, notes:
      "Here's the idea. Picture the 24th of the month. Rent went out last week.\n\nToday, a doctor's visit or a gym membership comes out of the same money as rent and food, so most of the time, health loses.\n\nNow the same day with a wellbeing allowance: three hundred dollars a year, on top of your health plan, that can only be spent on your health and wellbeing. Nothing competes with it." },

    { id: 'demo', who: 'Saba', node: <Demo />, notes:
      "So we built a prototype, and I'll show you live.\n\nThis is what you'd see at enrollment. There's one extra option, the wellbeing allowance. I turn it on, and continue.\n\nNow I have three hundred dollars for the year and three ways to use it. We kept it to three on purpose, because more choices don't make it easier to choose.\n\nLet's say I want a yoga class. I pick it, and pay with the allowance. Twenty two dollars comes out of my balance, and I pay nothing myself." },

    { id: 'tests', who: 'Derek', node: <P.ProofSlide t3="people were handed our first flyer and **none clicked in the first minute**. The page was the problem, so we rebuilt it within the week. The next two slides show it." />, notes:
      "But a good idea isn't evidence. So we ran three tests, and set the bar for each one first.\n\nWould people want the choice? Five out of five chose money they control over a fixed bundle.\n\nWhich benefits belong in it? That's the survey you just heard about, thirty one responses across two rounds.\n\nAnd would people actually act on it? That one taught us the most." },

    { id: 'flyer', who: 'Allie', node: <Flyer />, notes:
      "We made a flyer and showed it to five people. Nobody clicked in the first minute, and when we looked again we saw why. The only button sat below the bottom of the screen.\n\nSo we rebuilt it, and sent it out with nobody there to explain it. The number in green is how many people went all the way through on their own.\n\nWe saw the same thing in our survey. Both times, the idea wasn't the problem. The design was." },

    { id: 'tool', who: 'Saba', node: <Tool />, notes:
      "Everything you've seen comes from one place. We built our own research site.\n\nIt runs the survey, tracks every step people take from the flyer to the finish, logs our interviews, and holds the market review. What's on the right is the real thing, updating live.\n\nAnd it's not tied to this project. Point it at a different question or a different age group, and it runs again. It stays with our partner." },

    { id: 'reach', who: 'Allie', node: <Reach />, notes:
      "So how would this reach someone like Jordan? Our partners pushed us on this, and it made the idea better.\n\nJordan is on a parent's plan, so the parent is the one who chooses. That gives us three moments. At open enrollment, the subscriber adds it for the family. After enrollment, it's offered to households with someone eighteen to thirty. And at twenty six, the balance rolls over into their own plan, which is a reason to stay." },

    { id: 'rec', who: 'Saba', node: <Rec />, notes:
      "So here's our recommendation. Pilot the wellbeing allowance with members eighteen to thirty.\n\nOffer it at enrollment, let members use it, and learn from what they do. The one thing we'd leave to the pilot is price, because we chose not to test it.\n\nAnd think back to Jordan. Jordan waited because the family's health money felt used up. With this, there would be money that was Jordan's own, already set aside.\n\nThank you." },

    { id: 'team', node: <Team />, notes:
      "" },
  ],
}

export default showcase
