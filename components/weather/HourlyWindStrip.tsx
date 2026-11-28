'use client'

import type { HourlyForecast } from '@/types/weather'
import { degreesToCompass } from '@/lib/weather/wind-direction'
import { hourLabel } from '@/lib/weather/local-time'
import { HourBars } from './charts/HourBars'

/** Arrow pointing the way the wind BLOWS (a north wind blows south, so it points down). */
function WindArrow({ from }: { from: number }) {
  const deg = Number.isFinite(from) ? from : 0
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" role="img" aria-label={`From ${degreesToCompass(deg)}`} style={{ transform: `rotate(${deg + 180}deg)` }}>
      <path d="M6 1l3.5 9L6 8 2.5 10z" fill="rgba(255,255,255,0.6)" />
    </svg>
  )
}

function windColor(kmh: number) {
  if (kmh < 20) return 'rgba(125,211,252,0.75)' // light
  if (kmh < 40) return 'rgba(56,189,248,0.85)' // breezy
  if (kmh < 60) return 'rgba(251,191,36,0.85)' // strong
  return 'rgba(248,113,113,0.9)' // gale
}

export function HourlyWindStrip({ hours }: { hours: HourlyForecast[] }) {
  if (hours.length < 12) return null
  const slice = hours.slice(0, 24)
  const speeds = slice.map((h) => (Number.isFinite(h.windSpeed) ? h.windSpeed : 0))
  const peak = Math.max(...speeds)
  const peakAt = speeds.indexOf(peak)

  return (
    <HourBars
      title="Wind"
      hours={slice}
      value={(h) => h.windSpeed}
      format={(v, h) => `${Math.round(v)} km/h from ${degreesToCompass(h.windDirection)}`}
      color={windColor}
      max={Math.max(peak, 20)}
      valueEvery={slice.length > 12 ? 3 : 2}
      below={(h) => <WindArrow from={h.windDirection} />}
      summary={<>Strongest {Math.round(peak)} km/h{peakAt > 0 ? ` at ${hourLabel(slice[peakAt].time)}` : ' now'}</>}
    />
  )
}
