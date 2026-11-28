'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import type { ReactNode } from 'react'
import { EASE_OUT_EXPO } from '@/components/motion/Stagger'

const WORD = 'Skye'

/** The animated "Skye" wordmark, tagline and the search slot beneath them. */
export function HomeHero({ search, location }: { search: ReactNode; location: ReactNode }) {
  // Wordmark drifts up and fades as the page scrolls toward the saved-places tray.
  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 400], [0, -60])
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0.35])

  return (
    <>
      <motion.div className="text-center mb-10 relative" style={{ y: heroY, opacity: heroOpacity }}>
        <h1
          aria-label={WORD}
          className="text-8xl md:text-9xl font-bold text-white leading-none mb-4 drop-shadow-[0_2px_24px_rgba(255,255,255,0.15)]"
          style={{ fontFamily: 'var(--font-playfair)', fontStyle: 'italic' }}
        >
          {WORD.split('').map((letter, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="inline-block"
              initial={{ opacity: 0, y: 40, rotateX: -80, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.15 + i * 0.09 }}
              style={{ transformOrigin: '50% 100%' }}
            >
              {letter}
            </motion.span>
          ))}
        </h1>
        <motion.p
          className="text-white/40 text-xs uppercase font-light"
          style={{ fontFamily: 'var(--font-outfit)' }}
          initial={{ opacity: 0, letterSpacing: '1.2em' }}
          animate={{ opacity: 1, letterSpacing: '0.45em' }}
          transition={{ duration: 1.6, ease: EASE_OUT_EXPO, delay: 0.6 }}
        >
          Weather&nbsp;&nbsp;Intelligence
        </motion.p>
      </motion.div>

      <motion.div
        className="w-full max-w-xl flex justify-center"
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, ease: EASE_OUT_EXPO, delay: 0.85 }}
      >
        {search}
      </motion.div>

      <motion.div
        className="mt-4"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 1.05 }}
      >
        {location}
      </motion.div>
    </>
  )
}

/**
 * Fades the recent / saved tray in after the hero has landed. It sits at the
 * very bottom of a full-height page, so it must not start below its resting
 * place: a downward offset would make the page briefly scrollable.
 */
export function HomeTray({ children }: { children: ReactNode }) {
  return (
    <motion.div
      className="px-4 pb-10 flex flex-col items-center gap-3 w-full max-w-xl mx-auto"
      initial={{ opacity: 0, scale: 0.97, filter: 'blur(6px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 1.25 }}
    >
      {children}
    </motion.div>
  )
}
