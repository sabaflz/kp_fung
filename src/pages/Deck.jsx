import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth.jsx'
import { canEdit } from '../lib/team.js'
import { supabase, isConfigured } from '../lib/supabase.js'
import { DECKS } from '../decks/index.js'
import { DeckContentCtx, T } from '../decks/content.jsx'

/* Scales a fixed 1280x720 slide canvas to fit its container, so each slide is
   one screen with no scrolling. */
function DeckStage({ children }) {
  const ref = useRef(null)
  const [scale, setScale] = useState(0.5)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      const r = el.getBoundingClientRect()
      if (r.width && r.height) setScale(Math.min(r.width / 1280, r.height / 720))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="deck-viewport" ref={ref}>
      <div className="deck-canvas" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>{children}</div>
    </div>
  )
}

/* Full-screen present mode for one deck. The team can edit the slide text in
   place; everyone else sees presentation only. */
export default function Deck({ deckId = 'bet1' }) {
  const deck = DECKS[deckId] || DECKS.bet1
  const navigate = useNavigate()
  const { session } = useAuth()
  const email = session?.user?.email || ''
  const team = canEdit(email) && isConfigured
  const n = deck.slides.length

  const [i, setI] = useState(0)
  const [notes, setNotes] = useState(false)
  // Presenting with the bottom bar hidden: arrow keys or a click move on.
  const [bare, setBare] = useState(false)
  const [editing, setEditing] = useState(false)
  const [overrides, setOverrides] = useState({})
  const [dirty, setDirty] = useState(false)
  const [saveState, setSaveState] = useState('idle') // idle | saving | saved | error
  const [saveError, setSaveError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [savedBy, setSavedBy] = useState(null) // { email, at } of the last save

  // Paths THIS session has edited. Everything else in `overrides` belongs to
  // whoever saved last, and must survive our save untouched.
  const changed = useRef(new Set())

  const load = useCallback(async ({ keepMine = false } = {}) => {
    if (!isConfigured) return
    const { data, error } = await supabase.from('deck_content')
      .select('content, updated_by, updated_at').eq('deck_id', deckId).maybeSingle()
    if (error) { setLoadError(error.message || 'Could not load saved edits.'); return }
    setLoadError('')
    setSavedBy(data?.updated_at ? { email: data.updated_by, at: data.updated_at } : null)
    setOverrides((mine) => {
      const theirs = data?.content || {}
      if (!keepMine) return theirs
      // Take everything new, but never discard an edit this session has not
      // saved yet just because we refreshed.
      const merged = { ...theirs }
      for (const p of changed.current) merged[p] = mine[p]
      return merged
    })
  }, [deckId])

  useEffect(() => { load() }, [load])

  // Default presenter notes also live in the deck_notes table, which only the
  // team can read. A slide's own notes are used while it has them; a slide
  // without any takes them from the table. If the table cannot be read, the
  // deck works exactly as before.
  const [dbNotes, setDbNotes] = useState(null)
  useEffect(() => {
    if (!team) return
    let on = true
    supabase.from('deck_notes').select('notes').eq('deck_id', deckId).maybeSingle()
      .then(({ data, error }) => { if (on && !error && data?.notes) setDbNotes(data.notes) }, () => {})
    return () => { on = false }
  }, [team, deckId])
  const defaultNote = (s) => s.notes || dbNotes?.[`${s.nk || s.id}.notes`] || ''

  // The deck used to read the saved text once and never again, so two people
  // with it open never saw each other's work and it looked as if saving did
  // nothing. Refetch whenever the tab comes back to the front, which is what
  // actually happens when you switch to another window and return.
  useEffect(() => {
    if (!isConfigured) return
    const refresh = () => { if (!document.hidden) load({ keepMine: true }) }
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [load])

  const setField = useCallback((path, value) => {
    setOverrides((prev) => {
      if ((prev[path] ?? '') === value) return prev
      changed.current.add(path)
      setDirty(true)
      setSaveState('idle')
      return { ...prev, [path]: value }
    })
  }, [])

  const save = useCallback(async () => {
    if (!isConfigured) { setSaveState('error'); setSaveError('Not connected to Supabase yet.'); return }
    setSaveState('saving')
    setSaveError('')

    // Read before writing, and send only the fields this session changed
    // merged onto whatever is stored now.
    //
    // Saving the whole overrides object was silent data loss: two people
    // editing different slides would each save a snapshot taken when their
    // page loaded, and the second save would quietly undo the first. Nobody
    // would see an error, and the lost edit would just be gone.
    const { data: current, error: readErr } = await supabase.from('deck_content')
      .select('content').eq('deck_id', deckId).maybeSingle()
    if (readErr) {
      setSaveState('error')
      setSaveError('Could not check for other edits, so nothing was saved: ' + (readErr.message || ''))
      return false
    }
    const merged = { ...(current?.content || {}) }
    for (const p of changed.current) merged[p] = overrides[p]

    const stamp = new Date().toISOString()
    const { error } = await supabase.from('deck_content')
      .upsert({ deck_id: deckId, content: merged, updated_by: email, updated_at: stamp }, { onConflict: 'deck_id' })
    if (error) {
      setSaveState('error')
      setSaveError(error.message || 'Save failed.')
      return false
    }
    changed.current.clear()
    setOverrides(merged)
    setSavedBy({ email, at: stamp })
    setDirty(false)
    setSaveState('saved')
    return true
  }, [deckId, overrides, email])

  // A slide can build in steps: Next walks its steps before leaving it, and
  // Prev walks them back. Slides without steps behave exactly as before.
  const [step, setStep] = useState(0)
  const go = useCallback((x) => { setStep(0); setI(() => Math.min(Math.max(x, 0), n - 1)) }, [n])
  const fwd = useCallback(() => {
    const last = (deck.slides[i]?.steps || 1) - 1
    if (step < last) setStep(step + 1); else go(i + 1)
  }, [deck, i, step, go])
  const back = useCallback(() => { if (step > 0) setStep(step - 1); else go(i - 1) }, [i, step, go])
  const exit = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    navigate('/presentations')
  }, [navigate])

  // A slide can ask to move on by itself after a while (`autoNext`, in
  // milliseconds). A press of Next before then simply gets there first.
  useEffect(() => {
    const ms = deck.slides[i]?.autoNext
    if (!ms || editing) return undefined
    const t = setTimeout(() => go(i + 1), ms)
    return () => clearTimeout(t)
  }, [deck, i, editing, go])

  useEffect(() => {
    const onKey = (e) => {
      if (editing) { if (e.key === 'Escape') document.activeElement?.blur?.(); return }
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); fwd() }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); back() }
      else if (e.key === 'Escape') { if (bare) setBare(false); else if (notes) setNotes(false); else exit() }
      else if ((e.key === 'n' || e.key === 'N') && team) setNotes((v) => !v)
      else if (e.key === 'h' || e.key === 'H') setBare((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [i, go, fwd, back, exit, notes, team, editing, bare])

  // The notes alone, as a text file: each slide's number, speaker and script,
  // using the saved version wherever someone has edited it.
  const downloadNotes = () => {
    const lines = [deck.title, 'Presenter notes', '']
    deck.slides.forEach((s, k) => {
      const text = overrides[`${s.nk || s.id}.notes`] ?? defaultNote(s)
      lines.push('----------------------------------------', `Slide ${k + 1} of ${deck.slides.length}${s.who ? ` · ${s.who}` : ''}`, '', String(text).trim() || '(no notes)', '')
    })
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const el = document.createElement('a')
    el.href = url
    el.download = `${String(deck.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-notes.txt`
    document.body.appendChild(el); el.click(); el.remove()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }

  const toggleFull = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {})
    else document.exitFullscreen?.().catch(() => {})
  }
  const doneEditing = async () => {
    const ok = dirty ? await save() : true
    // Keep edit mode open if the save failed, so changes aren't lost silently.
    if (ok) setEditing(false)
  }

  const slide = deck.slides[i]
  const ctx = { overrides, editing, setField }

  // The whole script on one page, opened in its own tab. Each speaker gets a
  // quiet colour so one person's slides can be found at a glance. It reads the
  // saved notes, so it always matches what the Notes panel shows.
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('view') === 'script') {
    const TINTS = [['#3D5FA8', '#EEF2FA'], ['#2E7D5B', '#EDF6F1'], ['#A9722A', '#FAF3E8'], ['#7A5AA6', '#F3EFF8'], ['#5B6678', '#F1F3F6']]
    const people = [...new Set(deck.slides.map((s) => s.who || 'Unassigned'))]
    const tint = (who) => TINTS[Math.min(people.indexOf(who || 'Unassigned'), TINTS.length - 1)]
    return (
      <div className="script-page">
        <div className="script-wrap">
          <p className="script-eyebrow">Full script</p>
          <h1 className="script-h1">{deck.title}</h1>
          {!team ? <p className="script-note">Sign in as a team member to see the script.</p> : (
            <>
              <div className="script-legend">
                {people.map((who) => (<span key={who} style={{ background: tint(who)[1], borderColor: tint(who)[0], color: tint(who)[0] }}>{who} · {(() => { const k = deck.slides.filter((s) => (s.who || 'Unassigned') === who).length; return `${k} ${k === 1 ? 'slide' : 'slides'}` })()}</span>))}
              </div>
              <p className="script-note">This shows the notes as they are saved right now. Reload the tab after anyone edits.</p>
              {deck.slides.map((s, k) => {
                const [line, bg] = tint(s.who)
                const text = String(overrides[`${s.nk || s.id}.notes`] ?? defaultNote(s)).trim()
                return (
                  <section key={s.id} className="script-slide" style={{ borderLeftColor: line, background: bg }}>
                    <header><b style={{ color: line }}>{s.who || 'Unassigned'}</b><span>Slide {k + 1} of {deck.slides.length}</span></header>
                    <p>{text || '(no notes)'}</p>
                  </section>
                )
              })}
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <DeckContentCtx.Provider value={ctx}>
      <div className={'present' + (editing ? ' editing' : '') + (bare && !editing ? ' bare' : '')}>
        {editing && (
          <div className={'deck-edithint' + (saveState === 'error' ? ' error' : '')}>
            {saveState === 'error'
              ? `Save failed: ${saveError}`
              : `Click any text to edit. ${dirty ? 'Unsaved changes.' : saveState === 'saved' ? 'All changes saved.' : 'Changes save for the whole team.'}`}
          </div>
        )}
        {team && loadError && !editing && (
          <div className="deck-edithint error">Couldn't load saved edits: {loadError}</div>
        )}
        <div className="present-stage" onClick={(e) => {
          // With the bar hidden, a click on the slide moves on. Clicks on
          // anything that does its own job, like the live prototype, are left alone.
          if (!bare || editing) return
          if (e.target.closest('.pt-phone, button, a, input, textarea, select, summary, iframe, [contenteditable="true"]')) return
          fwd()
        }}>
          {bare && !editing && <span className="present-barehint">Controls hidden · H or Esc to show</span>}
          {bare && !editing && <button type="button" className="present-bareshow" onClick={(e) => { e.stopPropagation(); setBare(false) }}>Show controls</button>}
          <DeckStage><div className={deck.motion && !editing ? 'sld sld-in' : 'sld'} key={deck.motion ? i : 's'}>{slide.build && !editing ? slide.build(step) : slide.node}{deck.showSpeaker && slide.who && !editing && (<span className="sld-who" aria-hidden="true"><i />{slide.who}</span>)}{deck.showSpeaker && !editing && (<span className="sld-num" aria-hidden="true">{i + 1} / {n}</span>)}{deck.showNum && !editing && !slide.dummy && !slide.hideNum && (<span className="sld-num sld-num-big" aria-hidden="true">{deck.slides.slice(0, i + 1).filter((x) => !x.dummy).length} / {deck.slides.filter((x) => !x.dummy).length}</span>)}</div></DeckStage>
          {team && notes && (
            <div className="deck-notes">
              <span className="deck-notes-k">Presenter notes · slide {i + 1}{slide.who ? ` · ${slide.who} speaks` : ''}</span>
              <p><T p={`${slide.nk || slide.id}.notes`}>{defaultNote(slide)}</T></p>
            </div>
          )}
        </div>

        <div className="present-bar">
          <button className="btn ghost sm" type="button" onClick={exit}>× Exit</button>
          <div className="present-mid">
            <button className="btn ghost sm" type="button" onClick={back} disabled={(i === 0 && step === 0) || editing}>← Prev</button>
            <span className="present-count">{i + 1} / {n}</span>
            <button className="btn ghost sm" type="button" onClick={fwd} disabled={(i === n - 1 && step >= (slide.steps || 1) - 1) || editing}>Next →</button>
          </div>
          <div className="present-mid present-more">
            {/* Who saved last. Without this, a teammate's edit arriving (or
                failing to arrive) is invisible, which is exactly how this
                looked broken when it was working. */}
            {team && savedBy?.at && (
              <span
                className="present-count"
                title={`Last saved ${new Date(savedBy.at).toLocaleString()}${savedBy.email ? ' by ' + savedBy.email : ''}`}
              >
                {(() => {
                  const mins = Math.round((Date.now() - new Date(savedBy.at)) / 60000)
                  const when = mins < 1 ? 'just now' : mins < 60 ? `${mins}m ago` : new Date(savedBy.at).toLocaleDateString()
                  const who = !savedBy.email ? '' : savedBy.email === email ? 'you' : savedBy.email.split('@')[0]
                  return who ? `Edited ${when} by ${who}` : `Edited ${when}`
                })()}
              </span>
            )}
            {team && !editing && <button className="btn ghost sm" type="button" onClick={() => setEditing(true)}>Edit text</button>}
            {team && editing && (
              <>
                <button className="btn ghost sm" type="button" onClick={save} disabled={!dirty || saveState === 'saving'}>
                  {saveState === 'saving' ? 'Saving…' : saveState === 'error' ? 'Retry save' : saveState === 'saved' && !dirty ? 'Saved' : 'Save'}
                </button>
                <button className="btn sm" type="button" onClick={doneEditing}>Done</button>
              </>
            )}
            {team && <button className="btn ghost sm" type="button" onClick={() => setNotes((v) => !v)}>{notes ? 'Hide notes' : 'Notes'}</button>}
            {team && !editing && <a className="btn ghost sm" href={`/present/${deck.id}?view=script`} target="_blank" rel="noreferrer">Open script</a>}
            {team && !editing && <button className="btn ghost sm" type="button" onClick={downloadNotes}>Download notes</button>}
            {!editing && <button className="btn ghost sm" type="button" onClick={() => window.print()}>Download PDF</button>}
            {!editing && <button className="btn ghost sm" type="button" onClick={toggleFull}>Full screen</button>}
            {!editing && <button className="btn ghost sm" type="button" onClick={() => setBare(true)} title="Hide this bar. Press H or Esc to bring it back.">Hide controls</button>}
          </div>
        </div>

        {/* Printed/exported as PDF: all slides, one per page (view mode only). */}
        {!editing && (
          <div className="deck-print">
            {deck.slides.map((s) => (<div className="sld" key={s.id}>{s.node}</div>))}
          </div>
        )}
      </div>
    </DeckContentCtx.Provider>
  )
}
