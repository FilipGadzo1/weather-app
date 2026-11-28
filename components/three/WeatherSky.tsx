'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import type { SkyConfig } from './sky/backdrop'

/**
 * Live weather over the painted background: rain, snow, wind, fog, drifting
 * clouds, lightning, sun rays, stars and the aurora. three.js loads on demand
 * in the browser only; without WebGL the photo simply shows on its own.
 * It ignores the pointer entirely.
 */
export function WeatherSky({ config, className = 'fixed inset-0 -z-10' }: { config: SkyConfig; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion() ?? false
  const key = useMemo(() => JSON.stringify(config), [config])

  useEffect(() => {
    const container = ref.current
    if (!container) return
    // Respect Data Saver: the painting alone is a fine background.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (connection?.saveData) return

    let cancelled = false
    let handle: { dispose(): void } | null = null
    // Wait until the browser is idle so three.js (~130 KB gzipped) never competes
    // with the page's own first paint and hydration.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200))
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout
    const id = idle(() => {
      import('./sky/scene').then(({ mountSky }) => {
        if (!cancelled) handle = mountSky(container, JSON.parse(key) as SkyConfig, { reducedMotion })
      })
    }, { timeout: 1500 })
    return () => {
      cancelled = true
      cancelIdle(id)
      handle?.dispose()
    }
  }, [key, reducedMotion])

  return <div ref={ref} aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`} />
}
