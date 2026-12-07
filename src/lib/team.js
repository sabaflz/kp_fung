// Read-only viewers vs. the editing team.
//
// A "viewer" (for example an invited partner) gets a clean, read-only app:
// the editing tools and buttons are hidden and they land on the Dashboard.
// Everyone else keeps the full workspace.
//
// IMPORTANT: these lists only control what someone SEES. The real protection
// is in the database (supabase_access.sql), which blocks writes from anyone
// who is not on the team regardless of the UI.
//
// NO ADDRESS IS WRITTEN IN THIS FILE, ON PURPOSE. Everything in src/ ships in
// the site's JavaScript, which anyone can download, so a plain list here
// publishes people's email addresses. Each entry below is a fingerprint of
// one address instead: enough to recognise it at sign-in, not enough to read
// it back. To add or replace someone, get the key for their EXACT sign-in
// email with
//
//     node scripts/role-key.mjs someone@example.com
//
// and paste it into the right list. The readable lists live in
// supabase_access.sql, which never ships to a browser.

// Kept in step with scripts/role-key.mjs, which imports this function.
export function roleKey(email) {
  const str = 'benefits-research:' + String(email || '').trim().toLowerCase()
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

// View only: the three invited partners, then the two course staff.
export const VIEWER_KEYS = ['xorshmbd0x', 'o145lkmjts', '1bckszwo6fq', '1armhs5qee7', '1an8lb36491']

// Saffron's own three accounts. Owner-only tools (the test survey, meeting
// notes) check this list. They are never viewers, and all three are in
// is_team() and is_owner() in the database too.
export const OWNER_KEYS = ['o3xxay8fc3', 't5kahcxr5e', 'njs4icbsqa']

// A page opened with ?embed=1 is being shown inside a slide. It gets the clean
// read-only view whoever is signed in, so no team tool or private tab can end
// up on a projector.
export const EMBED = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('embed')

// A page opened with ?frame=1 is inside a slide too, but it is one of the
// team's own pages (the interview question sets), which the read-only view
// does not have. It only loses the sidebar and the top bar: what the signed-in
// person can see and do is unchanged, and a partner is sent on as usual.
export const FRAME = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('frame')

export function isOwner(email) {
  return !EMBED && !!email && OWNER_KEYS.includes(roleKey(email))
}

export function isViewer(email) {
  return EMBED || !!email && VIEWER_KEYS.includes(roleKey(email))
}

export function canEdit(email) {
  return !isViewer(email)
}
