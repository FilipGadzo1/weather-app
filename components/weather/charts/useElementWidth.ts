'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Tracks an element's width so charts can draw their SVG at real pixel size.
 * (A stretched viewBox with preserveAspectRatio="none" squashes text and
 * strokes, which is what made the old chart labels hard to read.)
 */
export function useElementWidth<T extends HTMLElement>(fallback = 480) {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(fallback)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(200, Math.round(entry.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return [ref, width] as const
}
