import { Fragment, useMemo, useState } from 'react'
import { FIELDS, BULLSEYE_TAGS, STATUS_TAGS, EXTRACT_PROMPT, BENEFITS, snapBenefits, snapTopBenefit, USE_OPTIONS, CHOICE_OPTIONS, FLEX_OPTIONS, INFLUENCE_OPTIONS, BARRIER_OPTIONS } from '../data/pool.js'
import { useInterviews, addInterview, updateInterview, deleteInterview } from '../lib/data.js'
import { useAuth } from '../lib/auth.jsx'
import { isViewer } from '../lib/team.js'
import { Modal, useToast, copyText } from '../components/ui.jsx'
import { tally, Bars, DonutCard } from '../components/charts.jsx'

const LONG = new Set(['benefits_want', 'friction', 'surprise', 'quote', 'workaround', 'last_use', 'services', 'why_top'])

// Keyword-tagged recurring themes across the qualitative interview fields.
const THEMES = [
  ['Low coverage awareness', ['understand', 'unsure', 'not sure', 'confus', 'unfamiliar', 'navigat', 'terminolog', 'figuring', 'unclear', "don't know", 'do not know', "didn't know", 'trial and error']],
  ['Relies on a parent or family', ['mom', 'mother', 'parent', 'father', 'family']],
  ['Cost or financial barrier', ['afford', 'financial', 'out of pocket', 'out-of-pocket', 'copay', 'co-pay', 'overcharg', 'expensive', 'spending limit', 'money']],
  ['Access or wait times', ['wait', 'referral', 'specialist', 'schedul', 'delay']],
  ['Self-manages outside the plan', ['supplement', 'gym', 'myfitnesspal', 'apple health', 'meditat', 'journal', 'workout', 'home remed', 'calorie', 'tracker']],
  ['Wants proactive guidance', ['guidance', 'workshop', 'come to us', 'proactive', 'informational', 'education', 'clearer', 'more support', 'better access']],
  ['Benefits feel built for families', ['families', 'established life', 'established adult']],
]

function interviewText(r) {
  return [r.friction, r.workaround, r.awareness, r.surprise, r.quote, r.services]
    .map((x) => x || '').join(' ').toLowerCase()
}

// Interview-only synthesis: segments and themes the survey cannot provide.
function Synthesis({ rows }) {
  const n = rows.length
  const bullseye = tally(rows.map((r) => r.bullseye || 'untagged'))

  const themeCounts = {}
  for (const r of rows) {
    const t = interviewText(r)
    for (const [name, kws] of THEMES) if (kws.some((k) => t.includes(k))) themeCounts[name] = (themeCounts[name] || 0) + 1
  }
  const themes = Object.entries(themeCounts).sort((a, b) => b[1] - a[1])

  const seg = {}
  for (const r of rows) {
    const s = (r.bullseye || '').trim() || 'untagged'
    const tb = (r.top_benefit || '').trim()
    if (!seg[s]) seg[s] = { count: 0, benefits: {} }
    seg[s].count++
    if (tb) seg[s].benefits[tb] = (seg[s].benefits[tb] || 0) + 1
  }
  const segments = Object.entries(seg).sort((a, b) => b[1].count - a[1].count)

  return (
    <>
      <div style={{ marginTop: 6 }}>
        <div className="eyebrow">From the interviews</div>
        <p className="lede" style={{ fontSize: 13, margin: '2px 0 0' }}>Patterns the survey cannot capture, pulled from the conversations.</p>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 16 }}>
        <DonutCard title="Bullseye segment" note="who we are hearing from" data={bullseye} empty="No segments tagged yet." unit="interviews" />
        <div className="card">
          <div className="hd"><h2>Recurring themes</h2><span className="note">auto-tagged from interviews</span></div>
          <div className="bd"><Bars data={themes} total={n} empty="No themes yet." /></div>
        </div>
      </div>
      <div className="card">
        <div className="hd"><h2>Top benefit by segment</h2><span className="note">which benefits matter to whom</span></div>
        <div className="tablewrap">
          <table>
            <thead><tr><th>Segment</th><th>Interviews</th><th>Top benefits</th></tr></thead>
            <tbody>
              {segments.map(([s, v]) => (
                <tr key={s} style={{ cursor: 'default' }}>
                  <td><span className="tag b">{s}</span></td>
                  <td style={{ fontVariantNumeric: 'tabular-nums' }}>{v.count}</td>
                  <td>{Object.entries(v.benefits).sort((a, b) => b[1] - a[1]).map(([b, c]) => `${b} (${c})`).join(', ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

// Fields rendered as a dropdown, each tied to its option list.
const SELECTS = {
  would_use: USE_OPTIONS, plan_choice: CHOICE_OPTIONS,
  flex_pref: FLEX_OPTIONS, influence: INFLUENCE_OPTIONS, barrier: BARRIER_OPTIONS,
}

// Map the AI extract prompt's labels back onto our field keys.
const LABEL_MAP = [
  [/^date/, 'interview_date'], [/^interviewer/, 'interviewer'], [/^who/, 'who'],
  [/^current plan|^plan/, 'plan'], [/^how they got|^got/, 'got_it'],
  [/^coverage awareness|^awareness/, 'awareness'], [/^last/, 'last_use'],
  [/^services/, 'services'], [/^benefits/, 'benefits_want'], [/^top benefit/, 'top_benefit'],
  [/^would use/, 'would_use'], [/^pick the plan|^plan with|^would pick/, 'plan_choice'],
  [/^\$?300|^allowance preference/, 'flex_pref'], [/^do benefits sway|^benefits sway/, 'influence'],
  [/^why/, 'why_top'], [/^reason they might not|^biggest reason/, 'barrier'],
  [/^workaround/, 'workaround'], [/^friction|^pain/, 'friction'],
  [/^one surprise|^surprise/, 'surprise'], [/^best quote|^quote/, 'quote'],
  [/^follow/, 'followup'],
]

function todayMD() {
  const d = new Date()
  return `${d.getMonth() + 1}/${d.getDate()}`
}

// Parse interview_date ("10/13", "10/13/2026", "2026-10-13") to a sortable time.
// Undated rows return -Infinity so they sort to the bottom.
function parseDate(s) {
  const t = (s || '').trim()
  if (!t) return -Infinity
  const p = t.split(/[/.\-]/).map((x) => parseInt(x, 10))
  if (p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1])) {
    // ISO-ish (year first) vs US (month first)
    let y, m, d
    if (p[0] > 31) { y = p[0]; m = p[1]; d = p[2] || 1 }
    else { m = p[0]; d = p[1]; y = p[2] }
    if (!Number.isFinite(y)) y = new Date().getFullYear()
    else if (y < 100) y += 2000
    return new Date(y, m - 1, d).getTime()
  }
  const ms = Date.parse(t)
  return Number.isFinite(ms) ? ms : -Infinity
}

export default function Interviews() {
  const { rows, loading } = useInterviews()
  const { session } = useAuth()
  const readOnly = isViewer(session?.user?.email || '')
  const toast = useToast()
  const [editing, setEditing] = useState(null) // record object (new has no id)
  const [viewing, setViewing] = useState(null)

  // Newest interviews first; undated fall to the bottom.
  const sorted = useMemo(
    () => [...rows].sort((a, b) => parseDate(b.interview_date) - parseDate(a.interview_date)),
    [rows],
  )

  function startNew() {
    setEditing({
      interview_date: todayMD(),
      interviewer: (session?.user?.email || '').split('@')[0],
      bullseye: BULLSEYE_TAGS[0], status: 'logged',
    })
  }

  return (
    <div className="grid" style={{ gap: 18 }}>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div className="eyebrow">Field notes</div>
          <h1 style={{ fontFamily: 'var(--serif)', fontWeight: 600, fontSize: 'clamp(24px,4vw,32px)', margin: '4px 0 6px' }}>
            Interviews
          </h1>
          <p className="lede">{readOnly ? 'Every interview the team has run, newest first. Open one to read the notes.' : 'Every interview the team logs, in one shared place. Paste a transcript and pull the fields out with AI, or fill them in by hand.'}</p>
        </div>
        {!readOnly && <button className="btn" onClick={startNew}>+ Log interview</button>}
      </div>

      <div className="card">
        <div className="hd"><h2>All interviews</h2><span className="note">{rows.length} logged · newest first</span></div>
        {loading ? (
          <div className="empty"><span className="spin" /></div>
        ) : rows.length === 0 ? (
          <div className="empty">{readOnly ? 'No interviews have been written up here yet.' : <>Nothing logged yet. Hit <b>Log interview</b> after your first conversation.</>}</div>
        ) : (
          <div className="tablewrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Who</th><th>Plan</th><th>Top benefit</th><th>Bullseye</th><th>Status</th></tr>
              </thead>
              <tbody>
                {sorted.map((r) => (
                  <tr key={r.id} onClick={() => setViewing(r)}>
                    <td style={{ whiteSpace: 'nowrap' }}>{r.interview_date || '—'}</td>
                    <td>{r.who || '—'}</td>
                    <td>{r.plan || '—'}</td>
                    <td>{r.top_benefit || '—'}</td>
                    <td>{r.bullseye ? <span className="tag b">{r.bullseye}</span> : '—'}</td>
                    <td><span className={'tag s-' + (r.status || 'logged')}>{r.status || 'logged'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {rows.length > 0 && <Synthesis rows={rows} />}

      {editing && (
        <InterviewForm
          record={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); toast('Saved to the team workspace') }}
          onError={(m) => toast(m || 'Could not save')}
        />
      )}

      {viewing && (
        <DetailView
          record={viewing}
          readOnly={readOnly}
          onClose={() => setViewing(null)}
          onEdit={() => { setEditing(viewing); setViewing(null) }}
          onDelete={async () => {
            try { await deleteInterview(viewing.id); setViewing(null); toast('Deleted') }
            catch { toast('Could not delete') }
          }}
        />
      )}
    </div>
  )
}

// What a new record starts with, plus the columns the database fills in. On
// their own these describe no interview, so they do not make a record worth
// saving: a saved record counts as an interview on every page and slide.
const NOT_AN_ANSWER = ['id', 'created_at', 'created_by', 'interview_date', 'interviewer', 'bullseye', 'status']

function InterviewForm({ record, onClose, onSaved, onError }) {
  const isEdit = Boolean(record.id)
  const [form, setForm] = useState(record)
  const [aiOut, setAiOut] = useState('')
  const [busy, setBusy] = useState(false)
  const toast = useToast()

  function set(key, val) { setForm((f) => ({ ...f, [key]: val })) }

  async function copyPrompt() {
    const filled = EXTRACT_PROMPT.replace('[PASTE TRANSCRIPT HERE]', form.transcript || '[PASTE TRANSCRIPT HERE]')
    toast((await copyText(filled)) ? 'Prompt + transcript copied' : 'Copy failed')
  }

  function applyAI() {
    const patch = {}
    for (const line of (aiOut || '').split('\n')) {
      const i = line.indexOf(':')
      if (i < 0) continue
      const label = line.slice(0, i).trim().toLowerCase()
      const value = line.slice(i + 1).trim()
      if (!value || /^n\/?a$/i.test(value)) continue
      const hit = LABEL_MAP.find(([re]) => re.test(label))
      if (hit) patch[hit[1]] = value
    }
    // Snap the benefit fields onto the shared survey categories so charts line up.
    if (patch.benefits_want) { const s = snapBenefits(patch.benefits_want); if (s.length) patch.benefits_want = s.join(', ') }
    if (patch.top_benefit) patch.top_benefit = snapTopBenefit(patch.top_benefit)
    if (Object.keys(patch).length) { setForm((f) => ({ ...f, ...patch })); toast('Fields filled from AI output') }
    else toast('No fields found. Paste the "Field: value" lines.')
  }

  // benefits_want is stored as a comma-joined list of canonical categories.
  const wantSet = BENEFITS.filter((b) => (form.benefits_want || '').includes(b))
  function toggleBenefit(label) {
    const cur = new Set(wantSet)
    cur.has(label) ? cur.delete(label) : cur.add(label)
    set('benefits_want', BENEFITS.filter((b) => cur.has(b)).join(', '))
  }
  const topOptions = (form.top_benefit && !BENEFITS.includes(form.top_benefit))
    ? [form.top_benefit, ...BENEFITS] : BENEFITS

  const hasAnswer = Object.entries(form).some(([k, v]) => !NOT_AN_ANSWER.includes(k) && String(v ?? '').trim() !== '')

  async function save() {
    if (!hasAnswer) return
    setBusy(true)
    try {
      const { id, created_at, created_by, ...payload } = form
      if (isEdit) await updateInterview(record.id, payload)
      else await addInterview(payload)
      onSaved()
    } catch (e) { onError(e.message) } finally { setBusy(false) }
  }

  return (
    <Modal onClose={onClose}>
      <div className="hd" style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', position: 'sticky', top: 0, background: 'var(--surface)', zIndex: 2 }}>
        <h2 style={{ fontSize: 17 }}>{isEdit ? 'Edit interview' : 'Log interview'}</h2>
        <button className="theme-btn" onClick={onClose}>Close</button>
      </div>

      <div style={{ padding: 20, display: 'grid', gap: 18 }}>
        <section className="card" style={{ boxShadow: 'none' }}>
          <div className="hd"><h2 style={{ fontSize: 14 }}>Auto-fill from a transcript</h2></div>
          <div className="bd" style={{ display: 'grid', gap: 10 }}>
            <div className="field">
              <label>Transcript <span className="hint">(raw notes or a recording transcript)</span></label>
              <textarea className="inp" style={{ minHeight: 90 }} value={form.transcript || ''} onChange={(e) => set('transcript', e.target.value)} placeholder="Paste the conversation here…" />
            </div>
            <div className="row">
              <button type="button" className="btn ghost sm" onClick={copyPrompt}>1 · Copy prompt + transcript</button>
              <span className="hint" style={{ fontSize: 12, color: 'var(--faint)' }}>Paste into any AI assistant, then bring its answer back below.</span>
            </div>
            <div className="field">
              <label>2 · Paste the AI&rsquo;s &ldquo;Field: value&rdquo; answer</label>
              <textarea className="inp" style={{ minHeight: 70 }} value={aiOut} onChange={(e) => setAiOut(e.target.value)} placeholder="Date: 10/13&#10;Who: 24, working, off parent's plan soon…" />
            </div>
            <div className="row">
              <button type="button" className="btn sm" onClick={applyAI}>3 · Fill the fields below</button>
              <button type="button" className="btn ghost sm" disabled title="Add an OpenAI/Anthropic key to the project later to enable one-click extraction">One-click extract (add API key later)</button>
            </div>
          </div>
        </section>

        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 12 }}>
          {FIELDS.map(([key, label, hint]) => {
            if (key === 'benefits_want') return (
              <div className="field" key={key} style={{ gridColumn: '1 / -1' }}>
                <label>{label} <span className="hint">(pick from the survey categories)</span></label>
                <div className="row">
                  {BENEFITS.map((b) => (
                    <button type="button" key={b} className={'chip' + (wantSet.includes(b) ? ' on' : '')} onClick={() => toggleBenefit(b)}>{b}</button>
                  ))}
                </div>
              </div>
            )
            if (key === 'top_benefit') return (
              <div className="field" key={key}>
                <label htmlFor={key}>{label} <span className="hint">(the one that matters most)</span></label>
                <select id={key} className="inp" value={form.top_benefit || ''} onChange={(e) => set('top_benefit', e.target.value)}>
                  <option value="">—</option>
                  {topOptions.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            )
            if (SELECTS[key]) {
              return (
                <div className="field" key={key}>
                  <label htmlFor={key}>{label} {hint && <span className="hint">{hint}</span>}</label>
                  <select id={key} className="inp" value={form[key] || ''} onChange={(e) => set(key, e.target.value)}>
                    <option value="">—</option>
                    {SELECTS[key].map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              )
            }
            return (
              <div className="field" key={key} style={LONG.has(key) ? { gridColumn: '1 / -1' } : undefined}>
                <label htmlFor={key}>{label} {hint && <span className="hint">{hint}</span>}</label>
                {LONG.has(key)
                  ? <textarea id={key} className="inp" value={form[key] || ''} onChange={(e) => set(key, e.target.value)} />
                  : <input id={key} className="inp" value={form[key] || ''} onChange={(e) => set(key, e.target.value)} />}
              </div>
            )
          })}
          <div className="field">
            <label htmlFor="bullseye">Bullseye segment</label>
            <select id="bullseye" className="inp" value={form.bullseye || ''} onChange={(e) => set('bullseye', e.target.value)}>
              <option value="">—</option>
              {BULLSEYE_TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="status">Status</label>
            <select id="status" className="inp" value={form.status || 'logged'} onChange={(e) => set('status', e.target.value)}>
              {STATUS_TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="row" style={{ justifyContent: 'flex-end' }}>
          {!hasAnswer && <span id="save-needs" style={{ marginRight: 'auto', fontSize: 13, color: 'var(--muted)' }}>Fill in at least one answer to save.</span>}
          <button className="btn ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="btn" onClick={save} disabled={busy || !hasAnswer} aria-describedby={hasAnswer ? undefined : 'save-needs'}>{busy ? 'Saving…' : isEdit ? 'Save changes' : 'Save interview'}</button>
        </div>
      </div>
    </Modal>
  )
}

function DetailView({ record, onClose, onEdit, onDelete, readOnly }) {
  const r = record
  const pairs = [
    ...FIELDS.map(([key, label]) => [label, r[key]]),
    ['Bullseye', r.bullseye], ['Status', r.status],
  ].filter(([, v]) => v)

  return (
    <Modal onClose={onClose}>
      <div className="hd" style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', position: 'sticky', top: 0, background: 'var(--surface)', zIndex: 2 }}>
        <div className="row" style={{ gap: 8 }}>
          <h2 style={{ fontSize: 17 }}>{r.who || 'Interview'}</h2>
          <span className={'tag s-' + (r.status || 'logged')}>{r.status || 'logged'}</span>
        </div>
        <button className="theme-btn" onClick={onClose}>Close</button>
      </div>
      <div style={{ padding: 20, display: 'grid', gap: 16 }}>
        {r.quote && (
          <blockquote style={{ margin: 0, padding: '14px 16px', borderLeft: '3px solid var(--accent)', background: 'var(--accent-soft)', borderRadius: 8, fontFamily: 'var(--serif)', fontSize: 17, lineHeight: 1.4, color: 'var(--accent-ink)' }}>
            &ldquo;{r.quote}&rdquo;
          </blockquote>
        )}
        <dl className="detail">
          {pairs.map(([label, v]) => (<Fragment key={label}><dt>{label}</dt><dd>{v}</dd></Fragment>))}
        </dl>
        {r.transcript && (
          <details>
            <summary style={{ cursor: 'pointer', fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>Full transcript</summary>
            <div className="out" style={{ marginTop: 8 }}>{r.transcript}</div>
          </details>
        )}
        {!readOnly && (
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <button className="btn danger sm" onClick={onDelete}>Delete</button>
            <button className="btn" onClick={onEdit}>Edit</button>
          </div>
        )}
      </div>
    </Modal>
  )
}
