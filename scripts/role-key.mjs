// Prints the key that stands in for an email address in src/lib/team.js.
//
//     node scripts/role-key.mjs someone@example.com
//
// The site's JavaScript is public, so team.js holds these keys and never the
// addresses themselves. Uses the same function the app does, so the two
// cannot drift apart.
import { roleKey } from '../src/lib/team.js'

const emails = process.argv.slice(2)
if (!emails.length) {
  console.error('Usage: node scripts/role-key.mjs someone@example.com [another@example.com]')
  process.exit(1)
}
for (const e of emails) console.log(`'${roleKey(e)}'`)
