'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const PAGES = [['/work', 'Work'], ['/services', 'Services'], ['/about', 'About'], ['/contact', 'Contact']]

export function Header() {
  const path = usePathname()
  if (path === '/lead-demo') return null
  return (
    <header className="top">
      <Link className="name" href="/">Abdullah Talal</Link>
      <nav aria-label="Main">
        {PAGES.map(([href, label]) => (
          <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>
    </header>
  )
}

export function Footer() {
  const path = usePathname()
  if (path === '/lead-demo') return null
  return (
    <footer className="foot">
      <p>Abdullah Talal, Okara, Pakistan</p>
      <p><a href="mailto:abdullahtalal1122@gmail.com">abdullahtalal1122@gmail.com</a></p>
      <p><a href="https://github.com/abdullahtalal1122">GitHub</a> <a href="https://www.npmjs.com/package/whatsapp-embedded-signup">npm</a></p>
    </footer>
  )
}
