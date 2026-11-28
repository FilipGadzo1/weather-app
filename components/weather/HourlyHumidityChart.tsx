'use client'

import type { HourlyForecast } from '@/types/weather'
import { HourBars } from './charts/HourBars'

export function humidityColor(pct: number): string {
  if (pct < 30) return 'rgba(251,191,36,0.75)' // dry
  if (pct < 60) return 'rgba(56,189,248,0.7)' // comfortable
  if (pct < 80) return 'rgba(99,102,241,0.8)' // humid
  return 'rgba(139,92,246,0.85)' // very humid
}

export const humidityWord = (pct: number) => (pct < 30 ? 'Dry' : pct < 60 ? 'Comfortable' : pct < 80 ? 'Humid' : 'Very humid')

export function HourlyHumidityChart({ hours }: { hours: HourlyForecast[] }) {
  if (hours.length < 24) return null
  const slice = hours.slice(0, 24)
  const vals = slice.map((h) => (Number.isFinite(h.humidity) ? h.humidity : 0))
  const lo = Math.min(...vals)
  const hi = Math.max(...vals)

  return (
    <HourBars
      title="Humidity"
      hours={slice}
      value={(h) => h.humidity}
      format={(v) => `${Math.round(v)}% · ${humidityWord(v)}`}
      color={humidityColor}
      max={100}
      summary={lo === hi ? `${lo}% all day` : `${lo}–${hi}% next 24h`}
    />
  )
}
