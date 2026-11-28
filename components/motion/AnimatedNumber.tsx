'use client'

import { animate, useReducedMotion } from 'framer-motion'
import { useLayoutEffect, useRef, type CSSProperties } from 'react'

interface AnimatedNumberProps {
  value: number
  className?: string
  style?: CSSProperties
  duration?: number
}

/**
 * Counts up to `value` on mount and tweens between values afterwards (e.g. °C ↔ °F).
 * The server renders the final number, so it reads correctly before hydration.
 */
export function AnimatedNumber({ value, className, style, duration = 1.4 }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null)
  // The number currently on screen (not the last target), so an interrupted
  // tween — or StrictMode's double effect — resumes from where it really is.
  const shown = useRef<number | null>(null)
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const from = shown.current ?? 0
    if (reducedMotion || from === value) {
      el.textContent = String(value)
      shown.current = value
      return
    }
    el.textContent = String(Math.round(from))
    const controls = animate(from, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        shown.current = v
        el.textContent = String(Math.round(v))
      },
    })
    return () => controls.stop()
  }, [value, reducedMotion, duration])

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums', ...style }}>
      {value}
    </span>
  )
}
