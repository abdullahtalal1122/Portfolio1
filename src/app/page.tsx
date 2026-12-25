import { LeadDemo } from '@/components/lead-demo'

const EMAIL = 'abdullahtalal1122@gmail.com'
const GITHUB = 'https://github.com/abdullahtalal1122'
const NPM = 'https://www.npmjs.com/package/whatsapp-embedded-signup'

const services = [
  ['GoHighLevel setup', 'Workflows, pipelines, calendars and follow-ups that match how you already sell.'],
  ['Business texting', 'A2P registration, consent, and opt-outs, so your texts are set up properly.'],
  ['AI voice agents and chatbots', 'Answer common questions, collect details, and hand over to a person when needed.'],
  ['Custom integrations', 'APIs, webhooks and n8n for the tools your CRM does not connect to by itself.'],
]

const link = 'font-semibold text-brand underline decoration-2 underline-offset-4 hover:text-brand-dark'

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-6">
        <p className="font-display text-lg font-semibold">Abdullah Talal</p>
        <nav className="flex gap-5 text-sm font-medium">
          <a className="py-2 hover:text-brand" href="#services">Services</a>
          <a className="py-2 hover:text-brand" href="#work">Work</a>
          <a className="py-2 hover:text-brand" href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section className="pb-20 pt-10 sm:pt-14">
          <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
            Follow up with every lead before they call someone else.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            I set up GoHighLevel automations, and write the custom code when the built-in tools aren&apos;t enough.
            Change the lead below and run it to see how one works.
          </p>
          <div className="mt-10"><LeadDemo /></div>
        </section>

        <section id="services" className="border-t border-line py-16">
          <h2 className="font-display text-3xl font-semibold">What I can set up for you</h2>
          <dl className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {services.map(([name, text]) => (
              <div key={name}>
                <dt className="font-display text-xl font-semibold">{name}</dt>
                <dd className="mt-2 leading-relaxed text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="work" className="border-t border-line py-16">
          <h2 className="font-display text-3xl font-semibold">Published work</h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-2 lg:gap-12">
            <div>
              <h3 className="font-display text-xl font-semibold">whatsapp-embedded-signup</h3>
              <p className="mt-2 leading-relaxed text-muted">
                A React component that lets a business connect its WhatsApp account from inside your app. Free to use under the MIT licence.
              </p>
              <p className="mt-4"><a className={link} href={NPM}>View the package on npm</a></p>
            </div>
            <pre className="self-start overflow-x-auto rounded-md bg-ink px-5 py-4 text-sm text-white"><code>npm install whatsapp-embedded-signup</code></pre>
          </div>
        </section>

        <section className="border-t border-line py-16">
          <h2 className="font-display text-3xl font-semibold">About me</h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            I&apos;m a full-stack developer in Pakistan. I work with React, Next.js and Node.js, and for the past 6 months
            I&apos;ve worked hands-on with GoHighLevel. My past client work is confidential, which is why the demo above
            uses a made-up clinic.
          </p>
        </section>

        <section id="contact" className="border-t border-line py-16">
          <h2 className="font-display text-3xl font-semibold">Where do your leads get stuck?</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
            Tell me which tools you use and what happens when a new lead comes in. I&apos;ll suggest the first thing to fix.
          </p>
          <a className="mt-7 inline-block rounded-md bg-brand px-6 py-3.5 font-semibold text-white hover:bg-brand-dark" href={`mailto:${EMAIL}?subject=CRM%20automation`}>
            Email me
          </a>
          <p className="mt-4 break-words text-muted">{EMAIL}</p>
        </section>
      </main>

      <footer className="flex flex-wrap justify-between gap-3 border-t border-line py-8 text-sm text-muted">
        <p>Abdullah Talal</p>
        <a className="hover:text-brand" href={GITHUB}>GitHub</a>
      </footer>
    </div>
  )
}
