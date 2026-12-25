import type { Metadata, Viewport } from 'next'
import { Schibsted_Grotesk } from 'next/font/google'
import './globals.css'

const font = Schibsted_Grotesk({ subsets: ['latin'], variable: '--font' })
const title = 'Abdullah Talal | CRM and AI automation'
const description = 'I build GoHighLevel automations, AI agents and custom integrations that follow up with every lead.'

export const metadata: Metadata = { title, description, openGraph: { title, description, type: 'website' } }
export const viewport: Viewport = { themeColor: '#ff6b35' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={font.variable}><body>{children}</body></html>
}
