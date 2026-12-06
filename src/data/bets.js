// The bet journey. One entry per weekly bet, so the Bets hub and the Goal page
// tell the story of how we are converging on the best package for 18-30s.
// `live` bets pull their numbers from the app; the rest are written summaries.

export const BETS = [
  {
    id: 1,
    week: 'Bet #1',
    title: 'Flexible wallet vs. a set bundle',
    status: 'Supported',
    summary:
      'All 5 chose a flexible allowance they control over a bundle decided for them. The real barrier turned out to be comprehension.',
    hypothesis:
      'Shown two $300 packages, at least 4 of 5 bullseye users will name a specific benefit or combination they would prioritize, with a reason, within a 15-minute session.',
    result:
      '5 of 5 named a clear priority, and all 5 chose the flexible wallet over the pre-split bundle, across both presentation orders.',
    learning:
      'Young adults want a flexible allowance they control, not a bundle decided for them. The real barrier is comprehension: they could not tell what several benefits meant or what the allowance covers.',
    links: [
      { label: 'Present Bet #1', to: '/present/bet1', primary: true },
      { label: 'See the 5 interviews', to: '/interviews/log' },
    ],
  },
  {
    id: 2,
    week: 'Bet #2',
    title: 'Which benefits win head-to-head',
    status: 'Closed',
    summary:
      'A choice survey that puts benefits head to head, so each one earns a clean win rate. Round 1 put dental first. Round 2, without dental and vision, ranks seven benefits.',
    live: true,
    hypothesis:
      'Across a short balanced choice survey, one or two benefits will win a majority of their head-to-head matchups consistently enough to name one strongest package.',
    result:
      'Each person made ten trade-offs between two packages of equal value, which ranked the benefits without asking anyone what they would pay. In round 1, dental came first. Dental and vision are already offered almost everywhere, so we took them out and ran a second round with seven benefits. The round 2 ranking is live on this bet\u2019s page.',
    learning:
      'A supplemental benefit should add something, not repeat it. That is why dental and vision came out, even with dental leading round 1. The survey also taught us what the flyer did: the first version showed benefit names only and people asked what they meant. We added a plain description to each one, and the questions stopped.',
    links: [
      { label: 'Present Bet #2', to: '/present/bet2', primary: true },
      { label: 'Open live results', to: '/bets/2' },
      { label: 'See the survey as a participant does', to: '/packages?test=1', external: true },
    ],
  },
  {
    id: 3,
    week: 'Bet #3',
    title: 'Does the flyer make people act',
    status: 'Bar not met',
    summary:
      'Five sessions showed the first flyer read as a printed poster and hid its own button. We rebuilt it that week and sent it out with nobody there to explain it.',
    hypothesis:
      'Shown the flyer with a clear next step, at least 4 of 5 bullseye users will click through to find out more within one minute, without being prompted.',
    // Learning first, the record second: the problem this bet exposed is fixed.
    learning:
      'People read the first flyer the way you read a poster on a wall. Its one button sat below the bottom of the screen, so most never saw there was anything to press. That is a layout problem, and the sessions never really got to test the offer itself. The flyer now fits one screen, has one clear button, and every benefit can be tapped. We then sent it out with nobody there to explain it. How many went all the way through on their own is counted live on this bet\u2019s page, under What people did. Both times, in the flyer and in the survey, the idea was not the problem. The design was.',
    result:
      'Our bar was 4 of 5 clicking through on their own within a minute, and none did. One found the button without help after about a minute and a half, two went to the page once it was pointed out, and two stayed on the flyer. The rebuilt flyer then went out with nobody there to explain it. That second track is reported separately and is not held to this bar.',
    links: [
      { label: 'Present this update', to: '/present/nov20', primary: true },
      { label: 'The plan, before it ran', to: '/present/bet3' },
      { label: 'Open the flyer', to: '/bets/3' },
      { label: 'The landing page people reach', to: '/plan?src=team', external: false },
      { label: 'Survey results behind it', to: '/bets/2' },
    ],
  },
]

export const BETS_BY_ID = Object.fromEntries(BETS.map((b) => [b.id, b]))
