'use client'

import { useState } from 'react'
import { Lead, Result, SERVICES, STAGES, Service, Source, TIMINGS, Temperature, Timing, qualify } from '@/lib/lead'

const START: Lead = {
  name: 'Sara Miller',
  service: 'emergency',
  timing: 'today',
  source: 'missed-call',
  message: 'I have a broken tooth. Can I come in today?',
  consent: true,
}

const TONE: Record<Temperature, string> = {
  hot: 'bg-hot text-white',
  warm: 'bg-warm text-ink',
  cold: 'bg-cold text-white',
}

const field = 'mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 text-base text-ink'

export function LeadDemo() {
  const [lead, setLead] = useState<Lead>(START)
  const [run, setRun] = useState<{ lead: Lead; result: Result }>({ lead: START, result: qualify(START) })
  const { result } = run
  const set = <K extends keyof Lead>(key: K, value: Lead[K]) => setLead((l) => ({ ...l, [key]: value }))

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <form
          className="space-y-4 border-b border-line p-5 sm:p-6 lg:border-b-0 lg:border-r"
          onSubmit={(e) => {
            e.preventDefault()
            setRun({ lead, result: qualify(lead) })
          }}
        >
          <h3 className="font-display text-xl font-semibold">New lead</h3>
          <fieldset>
            <legend className="text-sm font-medium">How did they reach the clinic?</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {(['missed-call', 'form'] as Source[]).map((s) => (
                <label
                  key={s}
                  className="flex cursor-pointer items-center gap-2 rounded-md border border-line px-3 py-2.5 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand/10"
                >
                  <input type="radio" name="source" className="accent-brand" checked={lead.source === s} onChange={() => set('source', s)} />
                  {s === 'form' ? 'Website form' : 'Missed call'}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm font-medium">
            Name
            <input className={field} required maxLength={60} value={lead.name} onChange={(e) => set('name', e.target.value)} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              Needs
              <select className={field} value={lead.service} onChange={(e) => set('service', e.target.value as Service)}>
                {Object.entries(SERVICES).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              When
              <select className={field} value={lead.timing} onChange={(e) => set('timing', e.target.value as Timing)}>
                {Object.entries(TIMINGS).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium">
            {lead.source === 'form' ? 'Message' : 'Voicemail'}
            <textarea className={field} rows={3} maxLength={300} value={lead.message} onChange={(e) => set('message', e.target.value)} />
          </label>
          <label className="flex items-start gap-2.5 text-sm">
            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand" checked={lead.consent} onChange={(e) => set('consent', e.target.checked)} />
            Agreed to receive texts
          </label>
          <button type="submit" className="w-full rounded-md bg-brand px-4 py-3 font-semibold text-white hover:bg-brand-dark">
            Run the automation
          </button>
        </form>

        <div className="space-y-6 bg-panel p-5 sm:p-6" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-semibold">{run.lead.name}</h3>
              <p className="text-sm text-muted">{SERVICES[run.lead.service].label}</p>
            </div>
            <p className={`rounded-md px-3 py-2 font-semibold tabular-nums ${TONE[result.temperature]}`}>
              <span className="capitalize">{result.temperature}</span>, {result.score}/100
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold">Why this score</h4>
            <ul className="mt-2 space-y-1 text-sm text-muted">
              {result.reasons.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold">CRM pipeline</h4>
            <ol className="mt-2 grid gap-2 sm:grid-cols-3">
              {(Object.keys(STAGES) as Temperature[]).map((t) => (
                <li key={t} className={`rounded-md border p-3 text-sm ${t === result.temperature ? 'border-brand bg-white' : 'border-dashed border-line text-muted'}`}>
                  {STAGES[t]}
                  <span className="mt-1 block min-h-5 font-semibold text-ink">{t === result.temperature ? run.lead.name : ''}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h4 className="text-sm font-semibold">Follow-up text</h4>
            {result.text ? (
              <p className="mt-2 max-w-md rounded-2xl rounded-bl-sm bg-ink px-4 py-3 text-[15px] leading-relaxed text-white">{result.text}</p>
            ) : (
              <p className="mt-2 rounded-md border border-line bg-white px-4 py-3 text-sm">Not sent.</p>
            )}
            <p className="mt-2 text-sm text-muted">{result.nextStep}</p>
          </div>
        </div>
      </div>
      <p className="border-t border-line px-5 py-3 text-sm text-muted sm:px-6">
        This is a simulation with a made-up clinic. The scoring uses fixed rules in your browser. No text is sent and nothing is saved.
      </p>
    </div>
  )
}
