import type { Metadata } from 'next'
import { LeadDemo } from '@/components/lead-demo'

export const metadata: Metadata = {
  title: 'Lead follow-up demo',
  description: 'See how a new lead is scored, sorted and answered.',
}

// This page has no contact details, so it can be linked from freelance platforms.
export default function DemoPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight">Lead follow-up demo</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
        A missed call or web form comes in. The lead is scored, placed in the right pipeline stage, and answered by text.
      </p>
      <div className="mt-8"><LeadDemo /></div>
    </main>
  )
}
