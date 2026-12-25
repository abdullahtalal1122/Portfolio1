import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Contact' }

export default function Contact() {
  return (
    <main className="contact">
      <div className="page">
        <h1>Contact</h1>
        <p className="email"><a href="mailto:abdullahtalal1122@gmail.com?subject=CRM%20project">abdullahtalal1122<wbr />@gmail.com</a></p>
        <div className="ask">
          <p>A few lines are enough. It helps if you tell me:</p>
          <ul>
            <li>What happens now when a new lead comes in</li>
            <li>Which tools you use</li>
            <li>What you&apos;d like to stop doing by hand</li>
          </ul>
        </div>
      </div>
    </main>
  )
}
