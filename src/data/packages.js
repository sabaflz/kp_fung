// Bet #2: pairwise benefit-package preference survey.
//
// Six candidate benefits (the ones that surfaced in Bet #1). Each screen shows
// two packages of three benefits that TOGETHER use all six (a 3-and-3 split).
// There are exactly 10 unique such splits, so the survey is 10 quick choices.
// Because every benefit is weighed against every other an equal number of
// times, each benefit gets a clean win rate at the end.
//
// Framing is intentionally generic (no insurer named), so brand does not sway
// the choice, and every benefit is spelled out so no one is left guessing.

// `canonical` matches the shared benefit labels in data/pool.js (BENEFITS),
// so Bet 2 win rates line up with the interview and survey charts for the
// combined Findings view.
export const BENEFITS = [
  { id: 'dental',    name: 'Dental',                 icon: 'dental',    canonical: 'Expanded dental coverage',
    blurb: 'Cleanings, X-rays, and money toward fillings or other dental work.' },
  { id: 'mental',    name: 'Therapy & mental health', icon: 'mind',     canonical: 'Additional mental health support',
    blurb: 'A set number of covered therapy or counseling sessions.' },
  { id: 'fitness',   name: 'Gym & fitness',          icon: 'fitness',   canonical: 'Fitness reimbursement',
    blurb: 'A monthly credit toward a gym membership or fitness classes.' },
  { id: 'vision',    name: 'Vision',                 icon: 'vision',    canonical: 'Enhanced vision allowance',
    blurb: 'An eye exam plus money toward glasses or contacts.' },
  { id: 'everyday',  name: 'Everyday health',        icon: 'everyday',  canonical: 'Everyday health allowance',
    blurb: 'Over-the-counter items insurance usually skips: cold medicine, vitamins, first aid.' },
  { id: 'nutrition', name: 'Nutrition',              icon: 'nutrition', canonical: 'Personalized nutrition support',
    blurb: 'Sessions with a registered dietitian and support for healthy eating.' },
]

// ROUND 2 of the survey (from Nov 16). Dental and vision came top in round 1,
// and our partners pointed out that both come with most plans already, so
// they tell KP nothing about what would set an offer apart. Round 2 drops
// them and tests what could: rides to care and physical therapy join the
// four that stay, along with dermatology. That makes seven, so each screen
// rests one benefit and splits the other six 3 and 3 (see buildSession).
//
// Round 1 answers are kept and reported on their own. A response belongs to
// round 2 if any of its screens contains one of the new ids, so no database
// change is needed and the two rounds are never mixed in one win rate.
export const BENEFITS_R2 = [
  { id: 'everyday',  name: 'Everyday health',        icon: 'everyday',  canonical: 'Everyday health allowance',
    blurb: 'The things insurance usually skips: cold and allergy medicine, first aid, sunscreen, vitamins.' },
  { id: 'mental',    name: 'Mental wellbeing',       icon: 'mind',      canonical: 'Additional mental health support',
    blurb: 'Therapy or counseling sessions, plus help with stress, burnout and sleep.' },
  { id: 'fitness',   name: 'Fitness & classes',      icon: 'fitness',   canonical: 'Fitness reimbursement',
    blurb: 'Money toward a gym, classes like yoga or climbing, or sessions with a personal trainer.' },
  { id: 'pt',        name: 'Physical therapy',       icon: 'pt',        canonical: 'Physical therapy',
    blurb: 'Visits with a physical therapist for an injury, ongoing pain, or recovery.' },
  { id: 'transport', name: 'Rides to care',          icon: 'transport', canonical: 'Transportation to care',
    blurb: 'A ride to and from appointments, the pharmacy, or urgent care when getting there is hard.' },
  { id: 'derm',      name: 'Skin care & dermatology', icon: 'derm',     canonical: 'Dermatology',
    blurb: 'A dermatology visit for acne, a rash or a skin check, and money toward treatment.' },
  { id: 'nutrition', name: 'Nutrition',              icon: 'nutrition', canonical: 'Personalized nutrition support',
    blurb: 'Sessions with a registered dietitian and support for eating well.' },
]
export const SURVEY_ROUND = 2
export const SURVEY_BENEFITS = BENEFITS_R2
const R2_ONLY = ['pt', 'transport', 'derm']

// Names by round. Both maps hold all eight ids so a row from the other
// round can still be shown without a missing name.
export const BENEFIT_BY_ID = {
  ...Object.fromEntries(BENEFITS_R2.map((b) => [b.id, b])),
  ...Object.fromEntries(BENEFITS.map((b) => [b.id, b])),
}
export const R2_BY_ID = { ...BENEFIT_BY_ID, ...Object.fromEntries(BENEFITS_R2.map((b) => [b.id, b])) }
export const SURVEY_BY_ID = R2_BY_ID
export const ALL_IDS = BENEFITS.map((b) => b.id)
const IDS = { 1: ALL_IDS, 2: BENEFITS_R2.map((b) => b.id) }
export const idsFor = (round) => IDS[round] || ALL_IDS
export const benefitsFor = (round) => (round === 2 ? BENEFITS_R2 : BENEFITS)

export function rowRound(row) {
  for (const ch of row?.choices || []) {
    for (const id of [...(ch.left || []), ...(ch.right || [])]) if (R2_ONLY.includes(id)) return 2
  }
  return 1
}
const inRound = (rows, round) => (rows || []).filter((r) => rowRound(r) === round)

// Every size-3 subset of the six ids.
function combos3(arr) {
  const out = []
  for (let i = 0; i < arr.length; i++)
    for (let j = i + 1; j < arr.length; j++)
      for (let k = j + 1; k < arr.length; k++)
        out.push([arr[i], arr[j], arr[k]])
  return out
}

// The 10 unique ways to split the six benefits into two groups of three.
export function buildSplits(ids = idsFor(SURVEY_ROUND)) {
  const seen = new Set()
  const splits = []
  for (const c of combos3(ids)) {
    const comp = ids.filter((x) => !c.includes(x))
    const key = [c.slice().sort().join(','), comp.slice().sort().join(',')].sort().join('|')
    if (seen.has(key)) continue
    seen.add(key)
    splits.push([c, comp])
  }
  return splits // length 10
}

function shuffle(arr) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// One respondent's run: the 10 splits in random order, each with a random
// left/right assignment so screen position never biases the result.
export function buildSession(ids = idsFor(SURVEY_ROUND)) {
  if (ids.length === 6) {
    return shuffle(buildSplits(ids)).map(([x, y]) =>
      Math.random() < 0.5 ? { left: x, right: y } : { left: y, right: x }
    )
  }
  // More than six benefits: still 10 screens of 3 against 3. Each screen
  // rests one benefit and splits the other six at random. Every benefit
  // rests once before any rests twice, so each appears on 8 or 9 of the 10
  // screens. A win rate is wins over appearances, so resting does not count
  // against a benefit. Balance across pairs holds over many respondents
  // rather than inside one, which is the price of testing a seventh.
  const rests = [...shuffle(ids), ...shuffle(ids)].slice(0, 10)
  const seen = new Set()
  return rests.map((out) => {
    const six = ids.filter((x) => x !== out)
    for (let tries = 0; ; tries++) {
      const s = shuffle(six)
      const left = s.slice(0, 3), right = s.slice(3)
      const key = [left.slice().sort().join(','), right.slice().sort().join(',')].sort().join('|')
      if (!seen.has(key) || tries > 20) { seen.add(key); return { left, right } }
    }
  })
}

// A stable-ish anonymous id for one completed survey (no personal data).
export function newRespondentId() {
  return 'r_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

// ---- Analysis helpers (used by the team results view) ----
// Given all stored response rows, compute each benefit's win rate: the share of
// its appearances where its side was the chosen one. Every benefit appears once
// per screen, so appearances = screens answered.
export function tallyResponses(allRows, { round = 1 } = {}) {
  const ids = idsFor(round)
  const rows = inRound(allRows, round)
  const wins = Object.fromEntries(ids.map((id) => [id, 0]))
  const appear = Object.fromEntries(ids.map((id) => [id, 0]))
  const comboPicks = {} // sorted-3-set key -> times that exact package was chosen
  let screens = 0

  for (const row of rows || []) {
    const choices = row.choices || []
    for (const ch of choices) {
      const left = ch.left || []
      const right = ch.right || []
      const chosen = ch.chosen === 'right' ? right : left
      if (!left.length || !right.length || !chosen.length) continue
      screens++
      for (const id of left) appear[id] = (appear[id] || 0) + 1
      for (const id of right) appear[id] = (appear[id] || 0) + 1
      for (const id of chosen) wins[id] = (wins[id] || 0) + 1
      const key = chosen.slice().sort().join('+')
      comboPicks[key] = (comboPicks[key] || 0) + 1
    }
  }

  const ranking = ids
    .map((id) => ({ id, wins: wins[id], appear: appear[id], rate: appear[id] ? wins[id] / appear[id] : 0 }))
    .sort((a, b) => b.rate - a.rate)

  const topCombos = Object.entries(comboPicks)
    .map(([key, n]) => ({ ids: key.split('+'), n }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 5)

  return { ranking, topCombos, screens, respondents: (rows || []).length }
}

// ---- Deeper analysis (Bet #2 results page, flyer, and the Bet #3 plan) ----
// Everything here is computed from the stored rows, so it stays current as
// responses come in. Nothing is hard-coded.

export const BULLSEYE_AGES = ['18–20', '21–23', '24–26', '27–30']
export const isBullseyeAge = (age) => BULLSEYE_AGES.includes(age)

// Bet #2's agreement bar: at least 4 of 5 people (80%) favouring the SAME
// benefit. This is only half of Bet #2's declared signal; the other half is
// a benefit clearly outperforming the alternatives. All three bets use
// "4 of 5" for different things, so never name this one without its bet.
export const AGREEMENT_BAR = 0.8
// A whole package is ranked only once it has been shown this many times. In
// round 1 that is simply five people. In round 2 it stops a package that came
// up once and was picked once from heading the list at 100%.
export const PACKAGE_MIN_SHOWN = 5
// What we predicted would lead, written down before the survey ran.
export const PREDICTED = { anchor: 'dental', partner: ['fitness', 'everyday'] }

// Two-sided 95% t critical value. With a handful of people the normal 1.96
// would make the margin look tighter than it is.
function tCrit(df) {
  const table = [0, 12.71, 4.30, 3.18, 2.78, 2.57, 2.45, 2.36, 2.31, 2.26, 2.23,
    2.20, 2.18, 2.16, 2.14, 2.13, 2.12, 2.11, 2.10, 2.09, 2.09]
  if (df <= 0) return Infinity
  if (df < table.length) return table[df]
  if (df <= 30) return 2.04
  if (df <= 60) return 2.00
  return 1.96
}

// One person's win rate per benefit: of the screens where it appeared, how
// often they chose its side.
function personRates(row, ids = ALL_IDS) {
  const wins = {}, appear = {}
  let screens = 0
  for (const ch of row.choices || []) {
    const left = ch.left || [], right = ch.right || []
    const chosen = ch.chosen === 'right' ? right : left
    if (!left.length || !right.length || !chosen.length) continue
    screens++
    for (const id of [...left, ...right]) appear[id] = (appear[id] || 0) + 1
    for (const id of chosen) wins[id] = (wins[id] || 0) + 1
  }
  const rates = {}
  for (const id of ids) if (appear[id]) rates[id] = (wins[id] || 0) / appear[id]
  return { rates, screens }
}

// Bullseye is the DEFAULT everywhere, not an option you switch on. We collect
// every response, but the finding we are after is what 18 to 30 year olds want,
// so a caller has to ask for everyone explicitly rather than get them by
// accident. Callers that want the whole sample pass { bullseyeOnly: false }.
export function analyzeResponses(allRows, { bullseyeOnly = true, round = 1 } = {}) {
  const ids = idsFor(round)
  const everyone = inRound(allRows, round).filter((r) => (r.choices || []).length > 0)
  const rows = bullseyeOnly ? everyone.filter((r) => isBullseyeAge(r.age)) : everyone
  const people = rows.map((r) => ({ row: r, ...personRates(r, ids) })).filter((p) => p.screens > 0)
  const n = people.length
  const partial = people.filter((p) => p.screens < 10).length

  // Benefit level. The margin of error treats each PERSON as one data point,
  // not each click: one person's ten picks are not ten independent opinions.
  const benefits = ids.map((id) => {
    const xs = people.map((p) => p.rates[id]).filter((x) => x != null)
    const k = xs.length
    const mean = k ? xs.reduce((a, b) => a + b, 0) / k : 0
    const sd = k > 1 ? Math.sqrt(xs.reduce((a, x) => a + (x - mean) ** 2, 0) / (k - 1)) : 0
    const moe = k > 1 ? tCrit(k - 1) * sd / Math.sqrt(k) : null
    const favored = xs.filter((x) => x > 0.5).length // picked it more often than not
    const lo = moe == null ? null : Math.max(0, mean - moe)
    const hi = moe == null ? null : Math.min(1, mean + moe)
    let call = 'unclear'
    if (lo != null && lo > 0.5) call = 'ahead'
    else if (hi != null && hi < 0.5) call = 'behind'
    return { id, n: k, mean, moe, lo, hi, favored, favoredShare: k ? favored / k : 0, call }
  }).sort((a, b) => b.mean - a.mean)

  // Package level. In round 1 every one of the 20 possible three-benefit
  // packages is shown to each person exactly once, so each gets its own clean
  // pick rate. In round 2 there are 35 and a person sees 20 of them at random,
  // so how often a package came up varies; see PACKAGE_MIN_SHOWN.
  const pk = {}
  for (const p of people) {
    for (const ch of p.row.choices || []) {
      const left = ch.left || [], right = ch.right || []
      if (!left.length || !right.length) continue
      const chosen = ch.chosen === 'right' ? right : left
      for (const side of [left, right]) {
        const key = side.slice().sort().join('+')
        pk[key] = pk[key] || { ids: side.slice().sort(), shown: 0, picked: 0 }
        pk[key].shown++
        if (side === chosen) pk[key].picked++
      }
    }
  }
  const packages = Object.values(pk)
    .map((x) => ({ ...x, rate: x.shown ? x.picked / x.shown : 0 }))
    .sort((a, b) => b.rate - a.rate || b.picked - a.picked)
  const rankedPackages = packages.filter((x) => x.shown >= PACKAGE_MIN_SHOWN)

  // By age band: who leads within each group.
  const byAge = {}
  for (const p of people) {
    const a = p.row.age || 'Not given'
    byAge[a] = byAge[a] || []
    byAge[a].push(p)
  }
  const ageOrder = ['Under 18', ...BULLSEYE_AGES, 'Over 30', 'Not given']
  const ages = ageOrder.filter((a) => byAge[a]).map((a) => {
    const g = byAge[a]
    const means = ids.map((id) => {
      const xs = g.map((p) => p.rates[id]).filter((x) => x != null)
      return { id, mean: xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0 }
    }).sort((x, y) => y.mean - x.mean)
    return { age: a, n: g.length, top: means[0], second: means[1] }
  })

  // The verdict against what the team wrote down before running the survey.
  //
  // Bet #2's declared signal had TWO parts, and an earlier version of this
  // only tested the first, which made the page report failure while the
  // second part was being met:
  //
  //   A. "At least 4 of 5 users consistently favoring packages that include
  //       one or two of the same benefits."
  //   B. "One benefit or package combination clearly outperforming
  //       alternatives across head-to-head matchups, giving us a defensible
  //       basis for naming a strongest preliminary package."
  //
  // And the declared failure was "win rates clustering near 50/50, with no
  // clear leader" — which is B failing, not A.
  //
  // So both are tested, and the verdict says which one is met. B uses the
  // margin of error rather than the raw average: a benefit counts as
  // clearly ahead only when its 95% range sits entirely above a coin flip,
  // which is the honest reading of "clearly outperforming".
  const agreed = benefits.filter((b) => b.n > 0 && b.favoredShare >= AGREEMENT_BAR)
  const ahead = benefits.filter((b) => b.call === 'ahead')
  const signalAgreement = agreed.length >= 1
  const signalSeparation = ahead.length >= 1
  const leader = benefits[0]
  const runnerUp = benefits[1]
  const gap = leader && runnerUp ? leader.mean - runnerUp.mean : 0
  let verdict = 'not-yet'
  if (n >= 5) {
    if (signalAgreement && signalSeparation) verdict = 'supported'
    else if (signalSeparation) verdict = 'leader'
    else if (signalAgreement) verdict = 'agreement'
    else verdict = 'not-supported'
  }
  const predictedAnchorLeads = leader?.id === PREDICTED.anchor
  const predictedPartnerInTop3 = benefits.slice(0, 3).some((b) => PREDICTED.partner.includes(b.id))

  return {
    round, ids,
    n, partial, totalAll: everyone.length,
    bullseyeCount: everyone.filter((r) => isBullseyeAge(r.age)).length,
    benefits, packages, rankedPackages, ages, agreed, ahead, leader, runnerUp, gap,
    signalAgreement, signalSeparation,
    verdict, predictedAnchorLeads, predictedPartnerInTop3,
  }
}

const pctStr = (x) => `${Math.round(x * 100)}%`
let nameOf = (id) => BENEFIT_BY_ID[id]?.name || id

// Plain-language findings, regenerated from the data every time. These are the
// lines the page shows and the "copy summary" button exports.
export function summarize(a, { bullseyeOnly = true } = {}) {
  const who = bullseyeOnly ? 'bullseye respondents (18 to 30)' : 'respondents'
  const names = a.round === 2 ? R2_BY_ID : BENEFIT_BY_ID
  nameOf = (id) => names[id]?.name || id
  if (!a.n) return [`No ${who} yet.`]
  const out = []
  const L = a.leader
  out.push(
    `${nameOf(L.id)} leads. Across ${a.n} ${who}, the average person picked the package containing it ${pctStr(L.mean)} of the time` +
    (L.moe != null ? ` (plus or minus ${Math.round(L.moe * 100)} points).` : '.'),
  )
  out.push(
    `${L.favored} of ${L.n} people picked ${nameOf(L.id).toLowerCase()} more often than not. ` +
    `Bet #2's agreement bar was 4 of 5 (${pctStr(AGREEMENT_BAR)}) favouring the same benefit, and this is ${pctStr(L.favoredShare)}.`,
  )
  if (a.ahead.length) {
    out.push(`Clearly above a coin flip, even allowing for the margin of error: ${a.ahead.map((b) => nameOf(b.id)).join(', ')}.`)
  } else {
    out.push('No benefit is clearly above a coin flip yet once the margin of error is counted. The ranking is directional.')
  }
  const tied = a.benefits.filter((b) => b.call === 'unclear' && b.id !== L.id)
  if (tied.length >= 3) {
    out.push(`${tied.map((b) => nameOf(b.id)).join(', ')} are too close to separate. Second and third place are still open.`)
  }
  const ranked = a.rankedPackages || a.packages
  const top = ranked[0]
  if (top) {
    const ties = ranked.filter((p) => p.rate === top.rate)
    if (ties.length === 1) {
      out.push(`Strongest single package: ${top.ids.map(nameOf).join(' + ')}, picked ${top.picked} of the ${top.shown} times it was shown (${pctStr(top.rate)}).`)
    } else {
      const shared = (a.ids || ALL_IDS).filter((id) => ties.every((p) => p.ids.includes(id)))
      out.push(
        `${ties.length} packages tie for strongest at ${pctStr(top.rate)}` +
        (shared.length ? `, and every one of them contains ${shared.map((id) => nameOf(id).toLowerCase()).join(' and ')}.` : '.') +
        ' No single three-benefit package has pulled ahead yet.',
      )
    }
  }
  const bottom = a.benefits[a.benefits.length - 1]
  if (bottom && bottom.id !== L.id) {
    out.push(`${nameOf(bottom.id)} is last at ${pctStr(bottom.mean)}` + (bottom.call === 'behind' ? ', clearly below a coin flip.' : ', though not clearly below a coin flip.'))
  }
  if (a.n < 20) out.push(`Sample is ${a.n}. Our goal is 20, so treat every number here as a direction, not a result.`)
  if (a.partial) out.push(`${a.partial} of these did not finish all ten screens. Their answers are included for the screens they did complete.`)
  return out
}
