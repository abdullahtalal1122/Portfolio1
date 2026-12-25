import type { Metadata } from 'next'
import Link from 'next/link'
import { Board } from '@/components/board'
import { SERVICES, TIMINGS } from '@/lib/lead'

export const metadata: Metadata = { title: 'Lead follow-up', description: 'A demo that sorts new enquiries and drafts the first reply.' }

export default function LeadFollowUp() {
  return (
    <main>
      <div className="page head">
        <p className="back"><Link href="/work">All work</Link></p>
        <h1>Lead follow-up</h1>
        <p className="intro-text">A small clinic gets calls and web forms all day, and nobody has time to decide who to ring first. This demo makes that decision and drafts the reply. Pick a lead to run it.</p>
      </div>
      <div className="demo"><div className="page"><Board /></div></div>
      <article className="page prose">
        <section>
          <h2>How it scores</h2>
          <div>
            <p>Every lead starts at 10 points. What they need and how soon they need it do most of the work.</p>
            <table>
              <thead><tr><th>They need</th><th>Points</th><th>When</th><th>Points</th></tr></thead>
              <tbody>
                {Object.values(SERVICES).map((s, i) => {
                  const t = Object.values(TIMINGS)[i]
                  return <tr key={s.label}><td>{s.label}</td><td>{s.points}</td><td>{t.label}</td><td>{t.points}</td></tr>
                })}
              </tbody>
            </table>
            <p>Words like &ldquo;broken&rdquo; or &ldquo;bleeding&rdquo; add 20, asking to book adds 10, and a phone call adds 5. From 70 the clinic should call now. From 40 it&apos;s worth offering a visit.</p>
          </div>
        </section>
        <section>
          <h2>Decisions I made</h2>
          <div>
            <p><b>The score always explains itself.</b> If the front desk can&apos;t see why someone was marked urgent, they&apos;ll stop trusting it.</p>
            <p><b>No consent, no text.</b> Try Daniel&apos;s lead. He never agreed to texts, so the clinic gets a task to call him instead.</p>
            <p><b>It never gives medical advice.</b> An urgent message goes to a person. The text only says that someone will call.</p>
          </div>
        </section>
        <section>
          <h2>What&apos;s missing</h2>
          <div>
            <p>This version runs on fixed rules in your browser. It isn&apos;t connected to a CRM or an AI model, and it doesn&apos;t send anything.</p>
            <p>For a real clinic, a GoHighLevel webhook would bring the lead in, a model would read the message, and the reply would go out from a registered A2P number.</p>
          </div>
        </section>
      </article>
    </main>
  )
}
