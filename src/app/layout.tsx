import type { Metadata, Viewport } from 'next'
import { Schibsted_Grotesk } from 'next/font/google'
import { Footer, Header } from '@/components/chrome'
import './globals.css'

const font = Schibsted_Grotesk({ subsets: ['latin'], variable: '--font' })
const description = 'Full-stack developer working on GoHighLevel, CRM automation and AI agents.'

export const metadata: Metadata = {
  title: { default: 'Abdullah Talal, CRM automation developer', template: '%s | Abdullah Talal' },
  description,
  openGraph: { title: 'Abdullah Talal, CRM automation developer', description, type: 'website' },
}
export const viewport: Viewport = { themeColor: '#ff6b35' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={font.variable}><body><Header />{children}<Footer /></body></html>
}
