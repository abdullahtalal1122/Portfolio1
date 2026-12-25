import type { Metadata } from 'next'
import { WorkList } from '@/components/work-list'

export const metadata: Metadata = { title: 'Work' }

export default function Work() {
  return (
    <main className="page">
      <h1>Work</h1>
      <p className="intro-text">Most of what I&apos;ve built belongs to clients and I can&apos;t show it. These two are public, so you can check them yourself.</p>
      <WorkList />
    </main>
  )
}
