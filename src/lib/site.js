// The public address for anything a participant opens. It carries no partner
// name. Change it here if the address ever changes.
export const PUBLIC_HOST = 'supplemental-benefits-research.vercel.app'

// The link the team copies to send someone straight to the survey. Always the
// public address, whichever address the team member happens to be signed in
// on, and tagged so its visits get their own row instead of landing in
// "direct". The tag follows readSource() in track.js: lowercase, 24 characters.
export const SURVEY_LINK = 'https://' + PUBLIC_HOST + '/packages?src=survey-link'
