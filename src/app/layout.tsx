import type { Metadata } from 'next'
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google'
import './globals.css'

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display' })
const body = Instrument_Sans({ subsets: ['latin'], variable: '--font-body' })

const title = 'Abdullah Talal | GoHighLevel and CRM automation'
const description = 'I set up GoHighLevel automations and write the custom code that connects your CRM to everything else.'

export const metadata: Metadata = { title, description, openGraph: { title, description, type: 'website' } }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
