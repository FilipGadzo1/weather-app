'use client'

import { Tabs, TabsList, TabsTab } from '@filipgadzo1/tessera'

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
            className="h-auto rounded-lg border border-transparent px-3 py-2 text-white/45 transition-all duration-150 data-active:border-white/18 data-active:bg-white/14 data-active:text-white/95 data-active:shadow-[0_2px_8px_rgba(0,0,0,0.25)]"
          >
            {label}
          </TabsTab>
        ))}
      </TabsList>
    </Tabs>
  )
}
