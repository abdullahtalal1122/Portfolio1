'use client'

import { useState } from 'react'
import { Lead, STAGES, Temperature, fromMessage, qualify } from '@/lib/lead'

type Card = { id: number; lead: Lead; sorted: boolean }

const PRESETS: Lead[] = [
  { name: 'Sara Miller', service: 'emergency', timing: 'today', source: 'missed-call', message: 'I have a broken tooth. Can I come in today?', consent: true },
  { name: 'Omar Reyes', service: 'whitening', timing: 'week', source: 'form', message: 'How much is whitening? I am free this week.', consent: true },
  { name: 'Priya Shah', service: 'checkup', timing: 'browsing', source: 'form', message: 'Just comparing clinics for now.', consent: true },
  { name: 'Daniel Cole', service: 'implants', timing: 'month', source: 'missed-call', message: 'Interested in implants next month.', consent: false },
]

const COLUMNS: Temperature[] = ['hot', 'warm', 'cold']
const start = (): Card[] => PRESETS.map((lead, id) => ({ id, lead, sorted: id === 0 }))

export function Board() {
  const [cards, setCards] = useState<Card[]>(start)
  const [active, setActive] = useState(0)
  const [draft, setDraft] = useState('')
  const current = cards.find((c) => c.id === active) ?? cards[0]
  const result = qualify(current.lead)
  const waiting = cards.filter((c) => !c.sorted)

  const run = (id: number) => {
    setCards((all) => all.map((c) => (c.id === id ? { ...c, sorted: true } : c)))
    setActive(id)
  }

  const card = (c: Card) => (
    <li key={c.id}>
      <button type="button" className="lead" aria-pressed={c.sorted && c.id === active} onClick={() => run(c.id)}>
        <b>{c.lead.name}</b>
        <span>{c.lead.message}</span>
        <small>{c.lead.source === 'missed-call' ? 'Missed call' : 'Website form'}</small>
      </button>
    </li>
  )

  return (
    <div className="board-wrap">
      <div className="board">
        <section className="col new">
          <h3>New leads <i>{waiting.length}</i></h3>
          <ul>{waiting.map(card)}</ul>
          {waiting.length === 0 && (
            <button type="button" className="reset" onClick={() => { setCards(start()); setActive(0) }}>
              All sorted. Start again
            </button>
          )}
        </section>
        {COLUMNS.map((t) => {
          const here = cards.filter((c) => c.sorted && qualify(c.lead).temperature === t)
          return (
            <section key={t} className={`col ${t}`}>
              <h3>{STAGES[t]} <i>{here.length}</i></h3>
              <ul>{here.map(card)}</ul>
            </section>
          )
        })}
      </div>

      <div className="outcome" aria-live="polite">
        <div className="score" key={current.id}>
          <strong>{result.score}</strong>
          <span>out of 100 for {current.lead.name}</span>
        </div>
        <ul className="why">{result.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
        <div className="reply">
          {result.text ? <p className="sms">{result.text}</p> : <p className="sms none">No text sent</p>}
          <p>{result.nextStep}</p>
        </div>
      </div>

      <form
        className="own"
        onSubmit={(e) => {
          e.preventDefault()
          const message = draft.trim()
          if (!message) return
          const id = Date.now()
          setCards((all) => [...all.filter((c) => c.id < 1000), { id, lead: fromMessage(message), sorted: true }])
          setActive(id)
          setDraft('')
        }}
      >
        <label htmlFor="own-message">Try your own message</label>
        <input id="own-message" value={draft} maxLength={140} onChange={(e) => setDraft(e.target.value)} placeholder="My crown broke, can I come in tomorrow?" />
        <button type="submit">Send it in</button>
      </form>
      <p className="note">A simulation for a made-up dental clinic. It uses fixed rules, sends no texts and saves nothing.</p>
    </div>
  )
}
