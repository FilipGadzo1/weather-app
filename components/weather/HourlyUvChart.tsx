'use client'

import type { HourlyForecast } from '@/types/weather'
import { getUvBand } from '@/lib/weather/uv-scale'
import { hourLabel } from '@/lib/weather/local-time'
import { HourBars } from './charts/HourBars'

export function uvColor(uv: number): string {
  if (uv < 1) return 'rgba(255,255,255,0.22)'
  if (uv < 3) return 'rgba(100,220,100,0.75)'
  if (uv < 6) return 'rgba(255,220,50,0.8)'
  if (uv < 8) return 'rgba(255,140,0,0.85)'
  if (uv < 11) return 'rgba(220,50,50,0.85)'
  return 'rgba(180,0,220,0.85)'
}

const BANDS: [string, string][] = [
  ['Low', 'rgba(100,220,100,0.75)'],
  ['Moderate', 'rgba(255,220,50,0.8)'],
  ['High', 'rgba(255,140,0,0.85)'],
  ['Very high', 'rgba(220,50,50,0.85)'],
  ['Extreme', 'rgba(180,0,220,0.85)'],
]

export function HourlyUvChart({ hours }: { hours: HourlyForecast[] }) {
  if (hours.length < 24) return null
  const slice = hours.slice(0, 24)
  const uvs = slice.map((h) => h.uvIndex)
  const maxUv = Math.max(...uvs)
  // Below 1 the sun is too weak to matter (night, deep winter): the card would be an empty strip.
  if (maxUv < 1) return null
  const peakAt = uvs.indexOf(maxUv)

  return (
    <HourBars
      title="UV index"
      hours={slice}
      value={(h) => h.uvIndex}
      format={(v) => `${v.toFixed(1)} · ${getUvBand(v).label}`}
      color={uvColor}
      // A real scale (not stretched to the peak), so a weak winter sun looks weak.
      max={Math.max(6, maxUv)}
      summary={<>Peak {maxUv.toFixed(1)} ({getUvBand(maxUv).label}) at {hourLabel(slice[peakAt].time)}</>}
      legend={
        <div className="flex flex-wrap gap-x-3 gap-y-1" aria-hidden="true">
          {BANDS.map(([label, c]) => (
            <span key={label} className="flex items-center gap-1 text-[11px] text-white/55">
              <span className="size-2 rounded-full" style={{ backgroundColor: c }} />
              {label}
            </span>
          ))}
        </div>
      }
    />
  )
}
