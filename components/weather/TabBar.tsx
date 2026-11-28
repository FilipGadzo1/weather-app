'use client'

import { motion } from 'framer-motion'
import { Tabs, TabsList, TabsTab } from '@tessera/ui'

export type TabKey = 'today' | 'week' | 'atmosphere' | 'insights'

const TABS: { key: TabKey; label: string }[] = [
  { key: 'today',      label: 'Today'      },
  { key: 'week',       label: 'This Week'  },
  { key: 'atmosphere', label: 'Atmosphere' },
  { key: 'insights',   label: 'Insights'   },
]

interface TabBarProps {
  active: TabKey
  onChange: (tab: TabKey) => void
}

export function TabBar({ active, onChange }: TabBarProps) {
  return (
    <Tabs
      value={active}
      onValueChange={(value) => onChange(value as TabKey)}
      className="hidden md:block"
    >
      <TabsList
        variant="segmented"
        aria-label="Forecast views"
        className="flex h-auto w-full gap-1 rounded-xl border border-white/10 bg-white/[0.06] p-1 backdrop-blur-md"
      >
        {TABS.map(({ key, label }) => (
          <TabsTab
            key={key}
            value={key}
            className="relative h-auto rounded-lg border border-transparent px-3 py-2 text-white/45 transition-colors duration-200 hover:text-white/75 data-active:border-transparent data-active:bg-transparent data-active:text-white/95 data-active:shadow-none"
          >
            {/* One shared pill that glides between tabs */}
            {active === key && (
              <motion.span
                layoutId="tabbar-pill"
                aria-hidden="true"
                className="absolute inset-0 rounded-lg border border-white/18 bg-white/14 shadow-[0_2px_8px_rgba(0,0,0,0.25)]"
                transition={{ type: 'spring', bounce: 0.22, duration: 0.5 }}
              />
            )}
            <span className="relative">{label}</span>
          </TabsTab>
        ))}
      </TabsList>
    </Tabs>
  )
}
