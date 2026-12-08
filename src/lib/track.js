import { supabase, isConfigured } from './supabase.js'

/* Landing-page tracking.

   What this records: that a visit happened, which call to action was
   clicked, and how long after arriving. Nothing else.

   What it deliberately does not record: no IP, no user agent, no cookie,
   no fingerprint, nothing that identifies a person or follows them off
   this site. The session id below is random, made fresh in the browser,
   and kept only for the life of the tab, so closing the tab ends it. It
   exists only so the steps of one visit can be tied together. */

const SOURCES = [
  'instagram', 'discord', 'snapchat', 'facebook', 'tiktok', 'reddit',
  'whatsapp', 'imessage', 'email', 'qr', 'poster', 'supervised', 'direct', 'test',
]

/* A test run. Add ?test=1 to any public link (the flyer, the page behind
   it, the survey) and it behaves exactly the same but records nothing: no
   event, no survey response, no email. This is how the team checks a link
   before sending it without putting their own clicks into the numbers. */
export function isTestRun() {
  try { return new URLSearchParams(window.location.search).get('test') === '1' } catch { return false }
}
/* A test run shown inside a slide (?test=1&quiet=1): still records nothing,
   and leaves out the banner that says so, because the slide already does. */
export function isQuiet() {
  try { return new URLSearchParams(window.location.search).get('quiet') === '1' } catch { return false }
}
export const withTest = (url) => (isTestRun() ? url + (url.includes('?') ? '&' : '?') + 'test=1' + (isQuiet() ? '&quiet=1' : '') : url)

let session = null
let startedAt = 0

/* One id for the whole visit, flyer to finished survey. Each step is its own
   page load, so the id is kept in sessionStorage: it belongs to this one tab,
   is never sent anywhere except as the `session` value on our own rows, and
   is gone when the tab closes. It is still random and still says nothing
   about who the person is. If storage is blocked, each page simply gets its
   own id, as before. The clock (ms) restarts on every page. */
const KEY = 'br_visit'
export function startVisit() {
  if (session) return session
  startedAt = Date.now()
  try {
    const kept = window.sessionStorage.getItem(KEY)
    if (kept && /^v_[a-z0-9]{6,30}$/.test(kept)) { session = kept; return session }
  } catch { /* storage blocked: fall through to a fresh id */ }
  session =
    'v_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
  try { window.sessionStorage.setItem(KEY, session) } catch { /* fine without it */ }
  return session
}

/* Where the visit came from. Taken from ?src= so each platform gets its
   own link, falling back to the referring site's hostname, then 'direct'.
   Anything unrecognised is kept but trimmed, so a typo cannot become a
   way to store arbitrary text. */
export function readSource(search, referrer) {
  const raw = new URLSearchParams(search || '').get('src')
  if (raw) {
    const s = raw.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24)
    if (s) return SOURCES.includes(s) ? s : s
  }
  if (referrer) {
    try {
      const h = new URL(referrer).hostname.replace(/^www\./, '')
      if (h && h !== window.location.hostname) return h.slice(0, 24)
    } catch { /* malformed referrer, ignore */ }
  }
  return 'direct'
}

export async function track(event, { label = null, source = 'direct', variant = null } = {}) {
  if (!session) startVisit()
  const row = {
    session,
    source,
    event,
    label,
    ms: Math.max(0, Date.now() - startedAt),
    variant,
  }
  if (isTestRun()) { console.info('[track] test run, not recorded:', row); return }
  if (!isConfigured) { console.warn('[track] not configured, would record:', row); return }
  try {
    const { error } = await supabase.from('landing_events').insert(row)
    // Never let a tracking failure break the page for a visitor.
    if (error) console.warn('[track] not recorded:', error.message)
  } catch (e) {
    console.warn('[track] threw:', e?.message || e)
  }
}

export const trackingSources = SOURCES
