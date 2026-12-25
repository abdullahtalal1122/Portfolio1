import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'whatsapp-embedded-signup', description: 'A React component for WhatsApp Business embedded signup.' }

const CODE = `import WhatsAppSignup from "whatsapp-embedded-signup";

<WhatsAppSignup
  appId="your_facebook_app_id"
  configId="your_config_id"
  onSuccess={(code) => saveCode(code)}
  onError={(error) => showError(error)}
>
  {({ launchWhatsAppSignup }) => (
    <button onClick={launchWhatsAppSignup}>
      Connect WhatsApp
    </button>
  )}
</WhatsAppSignup>`

export default function Package() {
  return (
    <main>
      <div className="page head">
        <p className="back"><Link href="/work">All work</Link></p>
        <h1 className="long">whatsapp-embedded-signup</h1>
        <p className="intro-text">If your product sends WhatsApp messages for other businesses, each one has to connect its own account first. This React component opens Meta&apos;s signup window from your app and hands you the result.</p>
      </div>
      <div className="code-band"><div className="page"><pre><code>{CODE}</code></pre></div></div>
      <article className="page prose">
        <section>
          <h2>How it works</h2>
          <div>
            <p>You bring your own button. The component gives it one function, <code>launchWhatsAppSignup</code>, so the design stays yours.</p>
            <p>When the business finishes, <code>onSuccess</code> receives a code. Your server uses it to complete the connection.</p>
          </div>
        </section>
        <section>
          <h2>Good to know</h2>
          <div>
            <p>It supports React 16.8 to 18, includes TypeScript types, and is free to use under the MIT licence. You need a Meta app and a signup configuration ID.</p>
            <p><a href="https://www.npmjs.com/package/whatsapp-embedded-signup">Read the full docs on npm</a></p>
          </div>
        </section>
      </article>
    </main>
  )
}
