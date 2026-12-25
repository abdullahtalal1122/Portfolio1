import type { Metadata } from 'next'
import { Board } from '@/components/board'

export const metadata: Metadata = { title: { absolute: 'Lead follow-up demo' }, description: 'New enquiries, scored, sorted and answered.' }

// No contact details here, so this page can be linked from freelance platforms.
export default function DemoPage() {
  return (
    <main className="demo alone">
      <div className="page">
        <h1>Lead follow-up demo</h1>
        <p className="intro-text">A clinic gets four new enquiries. Pick one to see who should be called first, why, and what the reply says.</p>
        <Board />
      </div>
    </main>
  )
}
