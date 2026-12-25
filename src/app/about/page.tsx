import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'About' }

export default function About() {
  return (
    <main className="page about">
      <h1>About</h1>
      <div className="letter">
        <p>I&apos;m Abdullah Talal, a developer from Okara, Pakistan. I studied computer science at the University of Okara and work mostly in React, Next.js and Node.js.</p>
        <p>For the past six months I&apos;ve worked hands-on with GoHighLevel: workflows, A2P registration and voice agents. It handles a lot by itself. When it doesn&apos;t, I can write the missing part.</p>
        <p>My client work is confidential. That&apos;s why this site has <Link href="/work/lead-follow-up">a demo with a made-up clinic</Link> instead of a wall of logos.</p>
        <p>I freelance part-time, so I take on small, clearly defined projects.</p>
      </div>
      <dl className="facts">
        <div><dt>Automation</dt><dd>GoHighLevel, n8n, webhooks, Stripe</dd></div>
        <div><dt>AI</dt><dd>Claude, OpenAI and Gemini APIs, voice agents</dd></div>
        <div><dt>Code</dt><dd>Next.js, React, Node.js, NestJS, Python</dd></div>
        <div><dt>Data and hosting</dt><dd>MongoDB, Supabase, Pinecone, AWS, Docker</dd></div>
        <div><dt>Languages</dt><dd>English, Urdu, Hindi</dd></div>
      </dl>
    </main>
  )
}
