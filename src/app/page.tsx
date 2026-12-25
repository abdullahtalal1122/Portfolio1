import Link from 'next/link'
import { Ride } from '@/components/ride'
import { STOPS } from '@/lib/stops'

export default function Home() {
  return (
    <main className="ride">
      <Ride />
      <section className="stop first" data-stop>
        <div className="card">
          <h1>I&apos;m Abdullah.<br />I build CRMs that follow up on their own.</h1>
          <p>GoHighLevel, AI agents and custom code, from Okara, Pakistan. Scroll to take the rickshaw through everything I work with.</p>
          <p><Link href="/contact">Or go straight to contact</Link></p>
        </div>
      </section>
      {STOPS.map((s, i) => (
        <section key={s.id} id={s.id} data-stop className={i % 2 ? 'stop right' : 'stop'}>
          <div className="card">
            <h2>{s.title}</h2>
            <p>{s.text}</p>
            <ul aria-label={`Tools for ${s.title}`}>{s.tech.map(t => <li key={t}>{t}</li>)}</ul>
          </div>
        </section>
      ))}
      <section className="stop last" data-stop>
        <div className="card">
          <h2>Last stop. Where do you need to go?</h2>
          <p>Tell me what happens today when a lead comes in, and what you wish happened instead.</p>
          <p className="go"><a href="mailto:abdullahtalal1122@gmail.com">Email me</a> <Link href="/work">See my work</Link></p>
        </div>
      </section>
    </main>
  )
}
