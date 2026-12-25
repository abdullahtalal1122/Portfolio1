'use client'

import { useEffect, useRef, useState } from 'react'
import type { Town } from '@/lib/town'

/** The 3D town behind the home page. Each [data-stop] section on the page is one stop. */
export function Ride() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let town: Town | undefined, gone = false
    let mids: number[] = []
    const measure = () => {
      mids = Array.from(document.querySelectorAll<HTMLElement>('[data-stop]')).map(el => {
        const r = el.getBoundingClientRect()
        return r.top + scrollY + r.height / 2 - innerHeight / 2
      })
      if (mids.length) mids[0] = 0
    }
    const getU = () => {
      let i = 0
      while (i < mids.length - 2 && scrollY > mids[i + 1]) i++
      return i + (scrollY - mids[i]) / (mids[i + 1] - mids[i])
    }
    // Only the card for the current stop is visible.
    const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-stop] .card'))
    const fade = () => {
      const u = getU()
      cards.forEach((c, i) => {
        const last = i === cards.length - 1
        const away = i === 0 ? u : last ? Math.max(0, i - u) : Math.abs(u - i)
        const o = Math.min(1, Math.max(0, (.47 - away) / .12))
        c.style.opacity = String(o); c.style.visibility = o ? 'visible' : 'hidden'
      })
    }
    measure()
    const seen = new ResizeObserver(measure)
    seen.observe(document.body)
    import('@/lib/town')
      .then(m => gone ? undefined : m.startTown(canvas.current!, getU, matchMedia('(prefers-reduced-motion: reduce)').matches, () => { setReady(true); fade(); addEventListener('scroll', fade, { passive: true }) }))
      .then(t => { if (gone) t?.dispose(); else town = t })
      .catch(e => console.warn('3D view unavailable, showing the plain page.', e))
    return () => { gone = true; seen.disconnect(); removeEventListener('scroll', fade); town?.dispose() }
  }, [])

  return <canvas ref={canvas} className={ready ? 'town on' : 'town'} aria-hidden="true" />
}
