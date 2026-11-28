'use client'

import { motion } from 'framer-motion'
import { Sun, Calendar, Cloud, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@tessera/ui'
import type { TabKey } from './TabBar'

const NAV_ITEMS: { key: TabKey; label: string; Icon: LucideIcon }[] = [
  { key: 'today',      label: 'Today',    Icon: Sun      },
  { key: 'week',       label: 'Week',     Icon: Calendar },
  { key: 'atmosphere', label: 'Atmos',    Icon: Cloud    },
  { key: 'insights',   label: 'Insights', Icon: Sparkles },
]

interface MobileNavProps {
  active: TabKey
  onChange: (tab: TabKey) => void
}

export function MobileNav({ active, onChange }: MobileNavProps) {
  return (
    <motion.nav
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 160, damping: 20, delay: 0.4 }}
      className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 p-1.5 rounded-full border border-white/15 bg-popover backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
    >
      {NAV_ITEMS.map(({ key, label, Icon }) => {
        const isActive = active === key
        return (
          <Button
            key={key}
            variant="ghost"
            color={isActive ? 'primary' : 'neutral'}
            aria-current={isActive ? 'page' : undefined}
            aria-label={label}
            onClick={() => onChange(key)}
            className={`relative h-auto flex-col gap-1 rounded-full px-4 py-2 hover:bg-transparent ${
              isActive ? 'text-primary' : 'text-white/40'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="mobilenav-pill"
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-primary-soft"
                transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }}
              />
            )}
            <motion.span
              className="relative"
              animate={{ scale: isActive ? 1.12 : 1, y: isActive ? -1 : 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
              <Icon className="size-[18px]" strokeWidth={isActive ? 2.5 : 2} />
            </motion.span>
            <span className={`relative text-[10px] leading-none ${isActive ? 'font-semibold' : 'font-normal'}`}>
              {label}
            </span>
          </Button>
        )
      })}
    </motion.nav>
  )
}
