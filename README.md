# Supplemental Benefits Research

A research site and a clickable prototype for one question: what would a supplemental benefit for health plan members aged 18 to 30 look like?

It was built in fall 2026 by a UC Berkeley Fung Fellowship team (Saba Feilizadeh, Derek Hernandez Alonso and Alexandra Arcaro) working with partners at Kaiser Permanente. The concept it tests is a **wellbeing allowance**: a set amount each year, on top of the health plan, that a member spends on everyday health, mental wellbeing and physical wellbeing. It is a student concept. It is not an existing benefit, and no price has been set.

![The flyer participants saw](docs/screenshot.png)

## Try it

These pages open without signing in:

| Page | Link |
|---|---|
| The prototype (spend the allowance on a phone) | https://supplemental-benefits-research.vercel.app/try |
| The flyer participants were sent | https://supplemental-benefits-research.vercel.app/offer?test=1 |
| The choice survey (two packages, ten times) | https://supplemental-benefits-research.vercel.app/packages?test=1 |

`?test=1` marks a visit as a test, so nothing you click is recorded.

Everything else (interview log, results, market review, presentations) is behind a sign-in at https://supplemental-benefits-research.vercel.app and is limited to the team and the people the team has invited.

## What is in it

- **Interviews**: question sets for each kind of conversation, and a shared log of what was heard.
- **Flyer and choice survey**: the public pages above. Each survey screen offers two packages of benefits worth the same amount, and the answers give every benefit a win rate.
- **Results**: every benefit lined up across the interviews, the first survey and the two rounds of the choice survey, counted live.
- **Market review**: ten offerings, five national and five in California, side by side.
- **Prototype**: turn the allowance on, pick what helps, pay with it.
- **Presentations**: the team's slide decks, built into the site, with their scripts.

It is a React app (Vite) with a Supabase database, hosted on Vercel.

## Run it yourself

You need Node 18 or newer and a free Supabase project.

```bash
git clone <this repository>
cd <the folder it created>
npm install
cp .env.example .env
```

Fill in `.env` (see the next section), then:

```bash
npm run dev
```

Open the address it prints, usually http://localhost:5173.

### Environment variables

Names only. The values come from your own Supabase project, under Project Settings, then API.

| Name | What it is |
|---|---|
| `VITE_SUPABASE_URL` | The project URL |
| `VITE_SUPABASE_ANON_KEY` | The anon public key. It is meant to be in a browser; the database rules are what protect the data |
| `VITE_SITE_URL` | Optional. The public address, printed on the flyer |

Never put a service role key in this app.

### Set up the database

In the Supabase dashboard, open the SQL Editor and run these files one at a time, in this order:

1. `supabase_schema.sql`
2. `supabase_questions_migration.sql`
3. `supabase_needs_questions.sql`
4. `supabase_bet2_survey.sql`
5. `supabase_deck_content.sql`
6. `supabase_access.sql` (first put your own sign-in emails in the lists at the top)
7. `supabase_landing_events.sql`
8. `supabase_bet2_followup.sql`
9. `supabase_meeting_notes.sql`
10. `supabase_public_summary.sql`
11. `supabase_access.sql` again, so its rules cover the tables made in steps 7 to 9

Then, under Authentication, then URL Configuration, set the Site URL to wherever the app runs and add the same address under Redirect URLs.

### Who can see what

`supabase_access.sql` holds three lists of sign-in emails: owners, team and viewers. The team can read and write, viewers can only read, and everyone else can submit a survey answer and read nothing. To give the app a matching view for someone, run `node scripts/role-key.mjs their@email.com` and add the key it prints to the right list in `src/lib/team.js`. That file holds keys, never addresses.

### Put it online

Import the repository into Vercel, add the environment variables above, and deploy.

## Taking it over

Nothing here depends on the team's accounts. To own a copy: fork this repository, create your own Supabase project, run the SQL files above, and deploy your fork to Vercel with your project's two values. The team can export the research data (interviews, survey answers) from the current project on request; it is not in this repository.

## Known limitations

- **Small samples.** The numbers are directions, not rankings. Most respondents were students aged 21 to 23.
- **Illustrative amounts.** The $300 and every price in the prototype are examples. Price was deliberately not tested.
- **The prototype is a front end only.** It does not connect to a plan, a payment system or a member account.
- **The database setup order above has not been re-run from an empty project.** The files are safe to re-run if a step fails.
- **Sign-in emails.** Supabase's built-in mailer only delivers to a few addresses, so magic links are unreliable for corporate inboxes. Use Google sign-in, or create password accounts in the Supabase dashboard.
- **One-click AI extraction of interview fields is not built.** The button exists and is disabled; the copy and paste route works.
- **No automated tests.**

## Contact

- Saba Feilizadeh: https://www.linkedin.com/in/saba-feilizadeh
- Derek Hernandez Alonso: https://www.linkedin.com/in/derek-hdz-alonso
- Alexandra Arcaro: https://www.linkedin.com/in/alexandra-arcaro-5457a4352
