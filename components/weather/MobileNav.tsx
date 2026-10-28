'use client'

import { Sun, Calendar, Cloud, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@filipgadzo1/tessera'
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
    <nav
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
            className={`h-auto flex-col gap-1 rounded-full px-4 py-2 ${
              isActive ? 'bg-primary-soft text-primary' : 'text-white/40'
            }`}
          >
            <Icon className="size-[18px]" strokeWidth={isActive ? 2.5 : 2} />
            <span className={`text-[10px] leading-none ${isActive ? 'font-semibold' : 'font-normal'}`}>
              {label}
            </span>
          </Button>
        )
      })}
    </nav>
  )
}
