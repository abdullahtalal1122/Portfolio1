import { Board } from '@/components/board'

const EMAIL = 'abdullahtalal1122@gmail.com'

function Scene() {
  return (
    <div className="scene" role="img" aria-label="A missed call flows through an automation and becomes a text conversation that ends in a booking.">
      <div className="moon" />
      <svg className="wires" viewBox="0 0 580 640" preserveAspectRatio="none" aria-hidden="true">
        <path d="M96 130 V480 Q96 520 136 520 H300" />
        <path className="pulse" d="M96 130 V480 Q96 520 136 520 H300" />
      </svg>
      <ol className="nodes" aria-hidden="true">
        <li><b>Missed call</b>9:42 pm, clinic closed</li>
        <li><b>AI reads the voicemail</b>Broken tooth, needs a visit</li>
        <li><b>CRM updated</b>Moved to Call now</li>
        <li><b>Text sent</b>With an opt-out</li>
      </ol>
      <div className="phone" aria-hidden="true">
        <div className="screen">
          <header><span>M</span>Maple Street Dental</header>
          <p className="missed">Missed call, 9:42 pm</p>
          <p className="b in">Hi Sara, sorry we missed you. Is this about the broken tooth?</p>
          <p className="b out">Yes! Can I come in tomorrow?</p>
          <p className="b in">We have 8:30 or 10:15. Which one suits you?</p>
          <p className="b out">8:30 please</p>
          <p className="booked"><b>Booked</b>Tomorrow, 8:30 am</p>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <>
      <div className="hero">
        <header className="top wrap">
          <a className="name" href="#top">Abdullah Talal</a>
          <nav><a href="#demo">Demo</a><a href="#services">Services</a><a href="#contact" className="pill">Contact</a></nav>
        </header>
        <section id="top" className="wrap hero-grid">
          <div className="pitch">
            <h1>I build the <span className="keep">follow-up</span> your business forgets.</h1>
            <p>GoHighLevel automations, AI agents and custom code, so a missed call at night is a booking by morning.</p>
            <div className="actions">
              <a className="btn" href="#demo">Try the demo</a>
              <a className="btn ghost" href="#contact">Talk to me</a>
            </div>
          </div>
          <Scene />
        </section>
      </div>

      <main>
        <section id="demo" className="demo">
          <div className="wrap">
            <h2>Click a lead. Watch it get sorted.</h2>
            <p className="lede">Each one is scored, moved to the right stage and answered, with the reasons shown.</p>
            <Board />
          </div>
        </section>

        <section id="services" className="services">
          <div className="wrap">
            <h2>What I build</h2>
            <div className="tiles">
              <article className="t-ghl">
                <div><h3>GoHighLevel, set up properly</h3><p>Workflows, pipelines, calendars and follow-ups that match how you already sell.</p></div>
                <div className="flow" aria-hidden="true"><span>Form filled</span><span>Wait 5 min</span><span>Send text</span><span>Book call</span></div>
              </article>
              <article className="t-voice">
                <div className="wave" aria-hidden="true">{[30, 55, 85, 45, 100, 65, 35, 75, 95, 50, 70, 28, 60, 40].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div>
                <div><h3>AI voice agents and chatbots</h3><p>They answer common questions, collect details, and hand over to a person when needed.</p></div>
              </article>
              <article className="t-text">
                <div className="stop" aria-hidden="true"><p>Reply STOP to opt out</p><p>STOP</p></div>
                <div><h3>Business texting</h3><p>A2P registration, consent and opt-outs, handled before you send the first text.</p></div>
              </article>
              <article className="t-api">
                <div><h3>Custom integrations</h3><p>APIs, webhooks and n8n for the tools your CRM can&apos;t connect to by itself.</p></div>
                <pre aria-hidden="true"><code>{`POST /webhooks/new-lead\n{\n  "name": "Sara Miller",\n  "stage": "Call now"\n}`}</code></pre>
              </article>
            </div>
          </div>
        </section>

        <section className="package">
          <div className="wrap">
            <div>
              <h2>Connect WhatsApp from inside your own app</h2>
              <p className="lede">I published whatsapp-embedded-signup, a React component that adds WhatsApp Business signup to a product. It&apos;s free to use.</p>
              <a className="btn" href="https://www.npmjs.com/package/whatsapp-embedded-signup">See it on npm</a>
            </div>
            <pre><code>npm install{'\n'}whatsapp-embedded-signup</code></pre>
          </div>
        </section>

        <section id="contact" className="contact">
          <div className="wrap">
            <h2>Where do your leads get stuck?</h2>
            <div>
              <p>Tell me which tools you use and what happens when a new lead comes in. I&apos;ll suggest the first thing to fix.</p>
              <a className="btn" href={`mailto:${EMAIL}?subject=CRM%20automation`}>Email me</a>
              <p className="mail">{EMAIL}</p>
            </div>
            <p className="about">I&apos;m a full-stack developer in Pakistan working with React, Next.js and Node.js. I&apos;ve spent the past 6 months hands-on with GoHighLevel. My client work is confidential, so the demo uses a made-up clinic.</p>
          </div>
          <footer className="wrap"><span>Abdullah Talal</span><a href="https://github.com/abdullahtalal1122">GitHub</a></footer>
        </section>
      </main>
    </>
  )
}
