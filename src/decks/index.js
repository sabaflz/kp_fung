import bet1 from './bet1.jsx'
import bet2 from './bet2.jsx'
import bet3 from './bet3.jsx'
import nov20 from './nov20.jsx'
import final from './final.jsx'
import mock from './mock.jsx'
import update from './update.jsx'
import showcase from './showcase.jsx'

// Each deck lives here, keyed by the id used in /present/<id>.
export const DECKS = { bet1, bet2, bet3, nov20, mock, update, final, showcase }

/* The order and labels the Presentations page shows, oldest first. `stage`
   says where in the project the deck sits, since the file names alone do not
   say whether a deck came before or after its bet ran. */
export const DECK_LIST = [
  { id: 'bet1', stage: 'Bet #1', blurb: 'Market research: what supplemental benefits look like today and where the gaps are.' },
  { id: 'bet2', stage: 'Bet #2', blurb: 'Which benefits people pick when two packages of equal value go head to head.' },
  { id: 'bet3', stage: 'Bet #3 · before it ran', when: 'Nov 13', blurb: 'The plan: the flyer, the page it links to, and the 4 of 5 bar we set.' },
  { id: 'nov20', stage: 'Bet #3 · what we learned, and what is next', when: 'Nov 20', blurb: 'What the first sessions taught us, the rebuilt flyer, partner feedback, the ad test, and where the final story is heading.' },
  { id: 'update', stage: 'Class update · 90 seconds', when: 'Dec 1', blurb: 'Three slides: where we are, live proof that people used it, and what could break plus our ask.' },
  { id: 'mock', stage: 'Partner pitch · dry run', when: 'Dec 3', blurb: 'The Dec 8 talk in about five minutes, with the prototype driven live. First run in class on Dec 1.' },
  { id: 'final', stage: 'Final Showcase', when: 'Dec 8', blurb: 'The whole project in seven and a half minutes: one real person, what we built, what the evidence shows, and our recommendation.' },
  { id: 'showcase', stage: 'Showcase · new version', when: 'Dec 8', blurb: 'Rebuilt after the partner dry run: the challenge, the road from a long list to three benefits, what other plans offer, the research site, and who chooses the allowance.' },
]
