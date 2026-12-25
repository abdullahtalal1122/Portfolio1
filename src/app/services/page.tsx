import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Services' }

const SERVICES = [
  ['GoHighLevel setup', 'Pipelines, workflows, calendars and follow-ups built around how you already sell. I can also clean up an account that has grown messy.', 'Access to your account, and ten minutes on what happens today when a lead comes in.'],
  ['Texting and A2P', 'Your A2P registration, consent wording on your forms, and opt-outs that work. Carriers can block texts from businesses that skip this.', 'Your legal business name, website and an example of what you want to send.'],
  ['Voice agents and chatbots', 'An agent that answers common questions, takes details and passes the conversation to a person when it should.', 'The questions people ask most, and the ones only your team should answer.'],
  ['Integrations', 'n8n flows, webhooks and Node.js code for tools that don’t connect to your CRM, plus dashboards when the built-in reports fall short.', 'A list of the tools, and what should move between them.'],
]

export default function Services() {
  return (
    <main className="page">
      <h1>Services</h1>
      <p className="intro-text">Four kinds of work. Start with the one that hurts most.</p>
      <div className="services">
        {SERVICES.map(([name, what, need]) => (
          <section key={name}>
            <h2>{name}</h2>
            <p>{what}</p>
            <div><h3>What I need from you</h3><p>{need}</p></div>
          </section>
        ))}
      </div>
      <p className="next">Not sure which one fits? <Link href="/contact">Describe the problem</Link> and I&apos;ll tell you.</p>
    </main>
  )
}
