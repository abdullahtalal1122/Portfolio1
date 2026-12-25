export type Service = 'emergency' | 'implants' | 'whitening' | 'checkup'
export type Timing = 'today' | 'week' | 'month' | 'browsing'
export type Source = 'form' | 'missed-call'
export type Temperature = 'hot' | 'warm' | 'cold'

export interface Lead {
  name: string
  service: Service
  timing: Timing
  source: Source
  message: string
  consent: boolean
}

export interface Result {
  score: number
  temperature: Temperature
  stage: string
  reasons: string[]
  text: string | null
  nextStep: string
}

export const SERVICES: Record<Service, { label: string; points: number }> = {
  emergency: { label: 'Emergency visit', points: 35 },
  implants: { label: 'Dental implants', points: 30 },
  whitening: { label: 'Teeth whitening', points: 15 },
  checkup: { label: 'Check-up', points: 10 },
}

export const TIMINGS: Record<Timing, { label: string; points: number }> = {
  today: { label: 'Today', points: 35 },
  week: { label: 'This week', points: 25 },
  month: { label: 'This month', points: 15 },
  browsing: { label: 'Just looking', points: 0 },
}

export const STAGES: Record<Temperature, string> = {
  hot: 'Call now',
  warm: 'Book a visit',
  cold: 'Stay in touch',
}

const UNNAMED = 'Your lead'
const URGENT = /\b(pain|painful|hurts?|broken|broke|swollen|swelling|bleeding)\b/i
const READY = /\b(book|appointment|available|schedule|come in)\b/i

export function qualify(lead: Lead): Result {
  const reasons: string[] = ['Every lead starts at 10']
  let score = 10

  score += SERVICES[lead.service].points
  reasons.push(`Wants: ${SERVICES[lead.service].label.toLowerCase()} (+${SERVICES[lead.service].points})`)

  score += TIMINGS[lead.timing].points
  reasons.push(`Timing: ${TIMINGS[lead.timing].label.toLowerCase()} (+${TIMINGS[lead.timing].points})`)

  if (URGENT.test(lead.message)) {
    score += 20
    reasons.push('Message sounds urgent (+20)')
  }
  if (READY.test(lead.message)) {
    score += 10
    reasons.push('Asks about booking (+10)')
  }
  if (lead.source === 'missed-call') {
    score += 5
    reasons.push('Called the clinic directly (+5)')
  }

  if (score > 100) {
    score = 100
    reasons.push('Capped at 100')
  }
  const temperature: Temperature = score >= 70 ? 'hot' : score >= 40 ? 'warm' : 'cold'
  const first = lead.name === UNNAMED ? 'there' : lead.name.trim().split(/\s+/)[0] || 'there'
  const opening =
    lead.source === 'missed-call'
      ? `Hi ${first}, sorry we missed your call at Maple Street Dental.`
      : `Hi ${first}, thanks for contacting Maple Street Dental.`
  const body: Record<Temperature, string> = {
    hot: 'A team member will call you shortly. If now is a bad time, reply with a better one.',
    warm: `Would you like to book your ${SERVICES[lead.service].label.toLowerCase()}? Reply with a day that suits you.`,
    cold: 'No rush. Reply any time if you have a question.',
  }

  return {
    score,
    temperature,
    stage: STAGES[temperature],
    reasons,
    text: lead.consent ? `${opening} ${body[temperature]} Reply STOP to opt out.` : null,
    nextStep: lead.consent
      ? temperature === 'hot'
        ? 'Text goes out and the front desk gets a call task.'
        : 'Text goes out and the lead waits for a reply.'
      : 'No texting consent, so no text is sent. The front desk gets a call task instead.',
  }
}

/** Guess what a free-text message is about, for the "type your own" lead. */
export function fromMessage(message: string): Lead {
  const service: Service = URGENT.test(message) || /emergency|urgent/i.test(message)
    ? 'emergency'
    : /implant/i.test(message)
      ? 'implants'
      : /whiten/i.test(message)
        ? 'whitening'
        : 'checkup'
  const timing: Timing = /\b(today|now|asap|tonight)\b/i.test(message)
    ? 'today'
    : /\b(week|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i.test(message)
      ? 'week'
      : /\bmonth\b/i.test(message)
        ? 'month'
        : 'browsing'
  return { name: UNNAMED, service, timing, source: 'form', message, consent: true }
}
