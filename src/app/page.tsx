import Link from 'next/link'
import { WorkList } from '@/components/work-list'

const NIGHT = [
  ['9:42 pm', 'Sara calls. The clinic is closed, so she leaves a voicemail about a broken tooth.', ''],
  ['9:42 pm', 'The voicemail is read, scored and added to the CRM as urgent.', ''],
  ['9:43 pm', '', 'Hi Sara, sorry we missed your call. We have 8:30 or 10:15 tomorrow. Which suits you?'],
  ['9:45 pm', '', '8:30 please'],
  ['9:45 pm', 'Booked. The front desk sees it when they open.', ''],
]

export default function Home() {
  return (
    <main>
      <div className="split">
        <section className="intro">
          <h1>I make CRMs answer people while you sleep.</h1>
          <div>
            <p>I&apos;m Abdullah, a full-stack developer. I set up GoHighLevel, add AI where it helps, and write code for the parts GoHighLevel can&apos;t do.</p>
            <p><Link href="/work">See my work</Link></p>
          </div>
        </section>
        <section className="night" aria-label="Example of one automated evening">
          <h2>One evening at a dental clinic</h2>
          <ol>
            {NIGHT.map(([time, event, text], i) => (
              <li key={i} className={text ? (i === 3 ? 'said her' : 'said') : ''}>
                <time>{time}</time>
                <p>{text || event}</p>
              </li>
            ))}
          </ol>
          <p className="small">The clinic is made up. <Link href="/work/lead-follow-up">Try the demo behind it</Link></p>
        </section>
      </div>

      <section className="page list-home">
        <h2>Work</h2>
        <WorkList />
      </section>
    </main>
  )
}
