import type { Metadata } from 'next'
import { Board } from '@/components/board'

export const metadata: Metadata = { title: 'Lead follow-up demo', description: 'Watch new leads get scored, sorted and answered.' }

// No contact details here, so this page can be linked from freelance platforms.
export default function DemoPage() {
  return (
    <main className="demo alone">
      <div className="wrap">
        <h1>Click a lead. Watch it get sorted.</h1>
        <p className="lede">Each one is scored, moved to the right stage and answered, with the reasons shown.</p>
        <Board />
      </div>
    </main>
  )
}
