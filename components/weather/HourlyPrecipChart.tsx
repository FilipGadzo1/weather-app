'use client'

import type { HourlyForecast } from '@/types/weather'
import { hourLabel } from '@/lib/weather/local-time'
import { HourBars } from './charts/HourBars'

const mm = (v: number) => `${v < 10 ? v.toFixed(1) : Math.round(v)} mm`

export function HourlyPrecipChart({ hours }: { hours: HourlyForecast[] }) {
  if (hours.length < 24) return null
  const slice = hours.slice(0, 24)
  const amounts = slice.map((h) => (Number.isFinite(h.precipitationAmount) ? h.precipitationAmount : 0))
  const maxPrecip = Math.max(...amounts)
  if (maxPrecip === 0) return null
  const total = amounts.reduce((a, b) => a + b, 0)
  const peakAt = amounts.indexOf(maxPrecip)

  return (
    <HourBars
      title="Precipitation"
      hours={slice}
      value={(h) => h.precipitationAmount}
      format={(v, h) => `${mm(v)} · ${h.precipitationProbability}% chance`}
      color={() => 'rgba(56,189,248,0.8)'}
      max={Math.max(maxPrecip, 1)}
      summary={<>{mm(total)} total · heaviest at {hourLabel(slice[peakAt].time)}</>}
    />
  )
}
