import { useEffect, useId, useRef, useState } from 'react'
import { formatEuro, type Confidence, type Listing, type ViewState } from '../types'
import { StateMessage } from './StateMessage'
import './PriceTable.css'

const CONFIDENCE: Record<Confidence, { label: string; bars: number }> = {
  high: { label: 'High confidence', bars: 3 },
  medium: { label: 'Medium confidence', bars: 2 },
  low: { label: 'Low confidence', bars: 1 },
}

// The whole row as it was before the change, so undo can put everything back
type Change = { prevRow: Listing; message: string; key: number; undone?: boolean }

// Show the shortcut the way this keyboard writes it
const UNDO_KEYS = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘Z' : 'Ctrl+Z'

const UNDO_MS = 5000

// Turns "389", "389,50" or "€389.50" into a number, or null if it can't
const parsePrice = (text: string) => {
  const clean = text.replace(/[€\s]/g, '').replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null
  return Number(clean)
}

type Props = {
  listings: Listing[]
  // Called with the full new list after every edit, apply, dismiss or undo
  onListingsChange: (next: Listing[]) => void
  suggestionsLoading?: boolean // true while suggestions are still being worked out
  view?: ViewState // loading, empty or error. Defaults to ready
  onReload?: () => void
}

export function PriceTable({ listings: rows, onListingsChange, suggestionsLoading: thinking = false, view: viewProp = 'ready', onReload }: Props) {
  // An empty list shows the empty state on its own, no extra prop needed
  const view = viewProp === 'ready' && rows.length === 0 ? 'empty' : viewProp
  // A unique prefix, so two tables on one page don't clash
  const uid = useId()
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  // change: what the bar shows for 5 seconds. lastChange: what Cmd/Ctrl+Z undoes, even after the bar is gone
  const [change, setChange] = useState<Change | null>(null)
  const [lastChange, setLastChange] = useState<Change | null>(null)
  // The 5 seconds stop while the pointer or keyboard focus is on the undo bar, so nobody has to race it
  const [paused, setPaused] = useState(false)
  const [countdownRun, setCountdownRun] = useState(0)
  const pause = () => setPaused(true)
  const resume = () => { setPaused(false); setCountdownRun((n) => n + 1) }
  const [whyOpen, setWhyOpen] = useState<string | null>(null)
  const whyButtons = useRef<Record<string, HTMLButtonElement | null>>({})
  const inputRef = useRef<HTMLInputElement>(null)
  // Tracks the row being edited right now, so a blur after Enter or Escape doesn't save twice
  const editingRef = useRef<string | null>(null)
  // Each row's price button, so focus can go back to it after an edit
  const priceButtons = useRef<Record<string, HTMLButtonElement | null>>({})
  // Set only when the edit ended from the keyboard (Enter or Escape)
  const returnFocusTo = useRef<string | null>(null)

  // Focus the field and select the whole number when editing starts, so typing replaces it.
  // focus() is explicit because not every browser focuses on select()
  useEffect(() => {
    if (!editing) return
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [editing])

  // When the focused control disappears (edit ends, suggestion applied, undo),
  // put focus back on that row's price button
  useEffect(() => {
    if (editing || !returnFocusTo.current) return
    priceButtons.current[returnFocusTo.current]?.focus()
    returnFocusTo.current = null
  }, [editing, rows])

  // The "Why this price?" popover closes on Escape or a click outside it
  useEffect(() => {
    if (!whyOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      whyButtons.current[whyOpen]?.focus()
      setWhyOpen(null)
    }
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest('.pt-whywrap')) setWhyOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [whyOpen])

  // The undo bar disappears on its own after 5 seconds
  useEffect(() => {
    if (!change || paused) return
    const t = setTimeout(() => setChange(null), UNDO_MS)
    return () => clearTimeout(t)
  }, [change, paused, countdownRun])

  // Every change goes through here, so every change can be undone
  const update = (row: Listing, next: Partial<Listing>, message: string) => {
    onListingsChange(rows.map((r) => (r.id === row.id ? { ...r, ...next } : r)))
    const made = { prevRow: row, message, key: Date.now() }
    setPaused(false)
    setChange(made)
    setLastChange(made)
  }

  // A suggestion only ever changes the price when the seller presses Apply
  const applySuggestion = (r: Listing) => {
    returnFocusTo.current = r.id
    setWhyOpen(null)
    update(r, { price: r.suggestion!.price, suggestion: undefined, suggestionOutcome: 'applied' }, `Suggestion applied to ${r.name}`)
  }

  const dismissSuggestion = (r: Listing) => {
    returnFocusTo.current = r.id
    setWhyOpen(null)
    update(r, { suggestion: undefined, suggestionOutcome: 'dismissed' }, `Suggestion dismissed for ${r.name}`)
  }

  const startEdit = (r: Listing) => { editingRef.current = r.id; setEditing(r.id); setDraft(String(r.price)); setError('') }
  const cancel = (id: string) => { returnFocusTo.current = id; editingRef.current = null; setEditing(null); setError('') }

  const save = (r: Listing, fromKeyboard = false) => {
    if (editingRef.current !== r.id) return
    const value = parsePrice(draft)
    if (draft.trim() === '') return setError('Enter a price')
    if (value === null) return setError('Use numbers only, like 389.50')
    if (value < r.floor) return setError(`Below your minimum of ${formatEuro(r.floor)}`)
    if (fromKeyboard) returnFocusTo.current = r.id
    editingRef.current = null
    setEditing(null)
    setError('')
    if (value !== r.price) update(r, { price: value }, `${r.name} now ${formatEuro(value)}`)
  }

  // One step of undo. The bar then confirms it, so the change is never silent
  const undo = (moveFocus: boolean) => {
    if (!lastChange) return
    const { prevRow } = lastChange
    if (moveFocus) returnFocusTo.current = prevRow.id
    setEditing(null)
    editingRef.current = null
    onListingsChange(rows.map((r) => (r.id === prevRow.id ? prevRow : r)))
    setPaused(false)
    setChange({ prevRow, message: `Undone. ${prevRow.name} is back to ${formatEuro(prevRow.price)}`, key: Date.now(), undone: true })
    setLastChange(null)
  }

  // Cmd+Z on Mac, Ctrl+Z elsewhere. Left alone while typing, so text undo still works in the price field
  useEffect(() => {
    if (!lastChange) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'z' || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return
      if ((e.target as Element).closest('input, textarea, [contenteditable]')) return
      e.preventDefault()
      undo(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  if (view !== 'ready') {
    return (
      <section className="pt" aria-labelledby={`${uid}-title`} aria-busy={view === 'loading'}>
        <div className="pt-head">
          <h3 id={`${uid}-title`}>Your listings</h3>
        </div>
        {view === 'loading' && (
          <div role="status" className="pt-skel">
            <span className="sr-only">Loading your listings</span>
            {[150, 170, 130, 180].map((width) => (
              <span key={width} className="pt-skel-row">
                <span>
                  <span className="skel" style={{ width, height: 14 }} />
                  <span className="skel" style={{ width: 50, height: 12, marginTop: 8 }} />
                </span>
                <span className="skel" style={{ width: 56, height: 14 }} />
                <span className="skel" style={{ width: 200, height: 14 }} />
              </span>
            ))}
          </div>
        )}
        {view === 'empty' && (
          <StateMessage title="No listings yet" body="Once you list a product, you can set and change its price here." />
        )}
        {view === 'error' && (
          <StateMessage
            tone="error"
            title="We couldn't load your listings"
            body="Your prices have not changed."
            action={onReload && { label: 'Try again', onClick: onReload }}
          />
        )}
      </section>
    )
  }

  return (
    <section className="pt" aria-labelledby={`${uid}-title`}>
      <div className="pt-head">
        <h3 id={`${uid}-title`}>Your listings</h3>
        <p>Select a price to edit it. Enter saves, Escape cancels, {UNDO_KEYS} undoes your last change.</p>
      </div>

      <div>
        <table>
          <thead>
            <tr><th>Product</th><th className="num">Your price</th><th>Suggestion</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} data-flash={change?.prevRow.id === r.id ? change.key : undefined}>
                <td>
                  <span className="pt-name">{r.name}</span>
                  <span className="pt-grade">{r.grade}</span>
                </td>
                <td className="num">
                  {editing === r.id ? (
                    <div className="pt-edit">
                      <input
                        ref={inputRef}
                        inputMode="decimal"
                        aria-label={`Price for ${r.name}`}
                        aria-invalid={!!error}
                        aria-describedby={error ? `${uid}-err-${r.id}` : undefined}
                        value={draft}
                        onChange={(e) => { setDraft(e.target.value); setError('') }}
                        onKeyDown={(e) => {
                          // preventDefault stops the same Enter press from re-opening the edit once focus lands on the button
                          if (e.key === 'Enter') { e.preventDefault(); save(r, true) }
                          if (e.key === 'Escape') cancel(r.id)
                        }}
                        onBlur={() => save(r)}
                      />
                      {error && <span id={`${uid}-err-${r.id}`} className="pt-err" role="alert">{error}</span>}
                    </div>
                  ) : (
                    <button type="button" className="pt-price" ref={(el) => { priceButtons.current[r.id] = el }} onClick={() => startEdit(r)} aria-label={`Edit price for ${r.name}, ${formatEuro(r.price)}`}>
                      {formatEuro(r.price)}
                    </button>
                  )}
                </td>
                <td>
                  {r.suggestion && thinking ? (
                    <span className="pt-thinking" role="status">
                      <span className="pt-spark" aria-hidden="true">✦</span>
                      Checking similar listings…
                    </span>
                  ) : r.suggestion ? (
                    <div className="pt-sug">
                      <div className="pt-sug-main">
                        <span className="pt-sug-line">
                          <span className="pt-spark" aria-hidden="true">✦</span>
                          <b>{formatEuro(r.suggestion.price)}</b>
                          <span className="pt-conf" data-level={r.suggestion.confidence}>
                            <span className="pt-bars" aria-hidden="true"><i /><i /><i /></span>
                            {CONFIDENCE[r.suggestion.confidence].label}
                          </span>
                        </span>
                        <span className="pt-whywrap">
                          <button
                            type="button"
                            className="pt-whybtn"
                            ref={(el) => { whyButtons.current[r.id] = el }}
                            aria-expanded={whyOpen === r.id}
                            aria-controls={`${uid}-why-${r.id}`}
                            onClick={() => setWhyOpen(whyOpen === r.id ? null : r.id)}
                          >
                            Why this price?
                          </button>
                          {whyOpen === r.id && (
                            <div id={`${uid}-why-${r.id}`} className="pt-pop" role="group" aria-label={`Why ${formatEuro(r.suggestion.price)} for ${r.name}`}>
                              <ul>
                                {r.suggestion.reasons.map((reason) => <li key={reason}>{reason}</li>)}
                              </ul>
                              <p>{r.suggestion.basis}</p>
                              <p>Nothing changes until you select Apply.</p>
                            </div>
                          )}
                        </span>
                      </div>
                      <div className="pt-sug-actions">
                        <button
                          type="button"
                          onClick={() => applySuggestion(r)}
                          aria-label={`Apply suggested price ${formatEuro(r.suggestion.price)} to ${r.name}`}
                        >
                          Apply
                        </button>
                        <button type="button" className="pt-dismiss" onClick={() => dismissSuggestion(r)} aria-label={`Dismiss suggestion for ${r.name}`}>
                          Dismiss
                        </button>
                      </div>
                    </div>
                  ) : (
                    <span className="pt-none">
                      {r.suggestionOutcome === 'applied' ? 'Suggestion applied' : r.suggestionOutcome === 'dismissed' ? 'Suggestion dismissed' : 'No suggestion. Your price is competitive.'}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Undo bar. key restarts the countdown animation on every new change */}
      <div className="pt-undo-slot" role="status">
        {change && (
          <div className="pt-undo" key={change.key} data-paused={paused || undefined} onMouseEnter={pause} onMouseLeave={resume} onFocus={pause} onBlur={resume}>
            <span>{change.message}</span>
            {!change.undone && (
              <button type="button" onClick={() => undo(true)}>
                Undo <kbd aria-hidden="true">{UNDO_KEYS}</kbd>
              </button>
            )}
            <span className="pt-count" key={countdownRun} aria-hidden="true" style={{ animationDuration: `${UNDO_MS}ms` }} />
          </div>
        )}
      </div>
    </section>
  )
}
