'use client'

import { motion, type Variants } from 'framer-motion'
import type { ComponentProps } from 'react'

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
  exit: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
}

const item: Variants = {
  hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE_OUT_EXPO } },
  exit: { opacity: 0, y: -10, filter: 'blur(4px)', transition: { duration: 0.2 } },
}

/** Children wrapped in <StaggerItem> rise and un-blur one after another. */
export function Stagger({ children, ...rest }: ComponentProps<typeof motion.div>) {
  return (
    <motion.div variants={container} initial="hidden" animate="show" exit="exit" {...rest}>
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, ...rest }: ComponentProps<typeof motion.div>) {
  return (
    <motion.div variants={item} {...rest}>
      {children}
    </motion.div>
  )
}
