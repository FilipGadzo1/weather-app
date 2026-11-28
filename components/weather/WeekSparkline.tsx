'use client'

import { Card } from '@tessera/ui'
import type { DailyForecast, TemperatureUnit } from '@/types/weather'
import { toDisplayTemp } from '@/lib/store/weather-store'
import { weekdayLabel } from '@/lib/weather/local-time'
import { useElementWidth } from './charts/useElementWidth'
import { smoothPath } from './charts/smooth-path'

interface WeekSparklineProps {
  daily: DailyForecast[]
  unit: TemperatureUnit
}

const H = 180
const TOP = 26
const BOTTOM = 124
const PAD_X = 22
const HIGH = 'rgba(253,164,92,0.95)'
const LOW = 'rgba(96,190,250,0.95)'

/** Highs and lows for the week, with every value printed so nothing needs hovering. */
export function WeekSparkline({ daily, unit }: WeekSparklineProps) {
  const [ref, W] = useElementWidth<HTMLDivElement>()
  if (daily.length < 2) return null

  const highs = daily.map((d) => toDisplayTemp(d.tempMax, unit))
  const lows = daily.map((d) => toDisplayTemp(d.tempMin, unit))
  if ([...highs, ...lows].some((t) => !Number.isFinite(t))) return null
  const tMin = Math.min(...lows)
  const tMax = Math.max(...highs)
  const span = Math.max(4, tMax - tMin)
  const lo = (tMin + tMax) / 2 - span / 2

  const n = daily.length
  const x = (i: number) => PAD_X + (i * (W - 2 * PAD_X)) / (n - 1)
  const y = (t: number) => TOP + (BOTTOM - TOP) * (1 - (t - lo) / span)

  const highLine = smoothPath(highs.map((t, i) => [x(i), y(t)]))
  const lowLine = smoothPath(lows.map((t, i) => [x(i), y(t)]))
  const band = `${highLine} L ${[...lows].reverse().map((t, i) => `${x(n - 1 - i)} ${y(t)}`).join(' L ')} Z`

  return (
    <Card className="glass-card block p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-white/75 text-sm font-medium uppercase tracking-wider">Week at a glance</h2>
        <div className="flex gap-3 text-xs text-white/60">
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: HIGH }} />High</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: LOW }} />Low</span>
        </div>
      </div>
      <div ref={ref} className="mt-2">
        <svg
          width="100%"
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Daily highs and lows: ${daily.map((d, i) => `${weekdayLabel(d.date, 'long')} ${highs[i]}° / ${lows[i]}°`).join(', ')}`}
          className="block"
        >
          <defs>
            <linearGradient id="ws-band" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(253,164,92,0.18)" />
              <stop offset="100%" stopColor="rgba(96,190,250,0.18)" />
            </linearGradient>
          </defs>
          <path d={band} fill="url(#ws-band)" />
          <path d={highLine} fill="none" stroke={HIGH} strokeWidth="2.25" strokeLinecap="round" />
          <path d={lowLine} fill="none" stroke={LOW} strokeWidth="2.25" strokeLinecap="round" />
          {daily.map((d, i) => (
            <g key={d.date}>
              <circle cx={x(i)} cy={y(highs[i])} r="3.5" fill={HIGH} />
              <circle cx={x(i)} cy={y(lows[i])} r="3.5" fill={LOW} />
              <text x={x(i)} y={y(highs[i]) - 9} textAnchor="middle" fontSize="12" fontWeight="600" fill="rgba(255,255,255,0.92)">
                {highs[i]}°
              </text>
              <text x={x(i)} y={y(lows[i]) + 19} textAnchor="middle" fontSize="12" fill="rgba(255,255,255,0.7)">
                {lows[i]}°
              </text>
              <text x={x(i)} y={H - 6} textAnchor="middle" fontSize="11" fontWeight={i === 0 ? 600 : 400} fill={i === 0 ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.6)'}>
                {i === 0 ? 'Today' : weekdayLabel(d.date)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </Card>
  )
}
