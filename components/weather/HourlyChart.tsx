'use client'

import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Card, Skeleton } from '@tessera/ui'
import type { HourlyForecast, TemperatureUnit } from '@/types/weather'
import { toDisplayTemp } from '@/lib/store/weather-store'
import { hourLabel } from '@/lib/weather/local-time'
import { useElementWidth } from './charts/useElementWidth'
import { smoothPath } from './charts/smooth-path'

interface HourlyChartProps {
  hours: HourlyForecast[]
  unit: TemperatureUnit
}

const TOP = 30 // room for the value labels above the line
const LINE_BOTTOM = 128
const RAIN_TOP = 140
const PAD_X = 14

const TEMP = 'rgba(255,255,255,0.95)'
const FEELS = 'rgba(253,164,92,0.95)'
const RAIN = 'rgba(56,189,248,0.75)'

export function HourlyChart({ hours, unit }: HourlyChartProps) {
  const [ref, W] = useElementWidth<HTMLDivElement>()
  const [active, setActive] = useState<number | null>(null)

  if (hours.length < 24) {
    return <Skeleton className="glass-card p-4 h-40" />
  }

  const n = hours.length
  // Only make room for the rain band when some rain is possible.
  const anyRain = hours.some((h) => h.precipitationProbability > 0)
  const RAIN_BOTTOM = anyRain ? 170 : LINE_BOTTOM + 6
  const AXIS_Y = RAIN_BOTTOM + 20
  const H = AXIS_Y + 6
  const temps = hours.map((h) => toDisplayTemp(h.temperature, unit))
  const feels = hours.map((h) => toDisplayTemp(h.apparentTemperature, unit))
  const all = [...temps, ...feels].filter(Number.isFinite)
  const tMin = Math.min(...all)
  const tMax = Math.max(...all)
  const span = Math.max(4, tMax - tMin) // keep flat days from looking dramatic
  const mid = (tMin + tMax) / 2
  const lo = mid - span / 2
  const hi = mid + span / 2

  const x = (i: number) => PAD_X + (i * (W - 2 * PAD_X)) / (n - 1)
  const y = (t: number) => TOP + (LINE_BOTTOM - TOP) * (1 - (t - lo) / (hi - lo))

  const tempLine = smoothPath(temps.map((t, i) => [x(i), y(t)]))
  const feelsLine = smoothPath(feels.map((t, i) => [x(i), y(t)]))
  const area = `${tempLine} L ${x(n - 1)} ${LINE_BOTTOM} L ${x(0)} ${LINE_BOTTOM} Z`

  const every = W < 420 ? 6 : 3
  const ticks = hours.map((_, i) => i).filter((i) => i % every === 0)
  const freezing = unit === 'C' ? 0 : 32
  // Only when the actual temperatures reach freezing, not just the padded chart range.
  const showFreezing = tMin <= freezing && hi >= freezing

  const hiIdx = temps.indexOf(Math.max(...temps))
  const loIdx = temps.indexOf(Math.min(...temps))
  const shown = active ?? 0
  const timeOf = (i: number) => (i === 0 ? 'Now' : hourLabel(hours[i].time))

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - box.left) / box.width) * W
    setActive(Math.max(0, Math.min(n - 1, Math.round(((px - PAD_X) / (W - 2 * PAD_X)) * (n - 1)))))
  }
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key === 'ArrowRight') setActive(Math.min(n - 1, shown + 1))
    else if (e.key === 'ArrowLeft') setActive(Math.max(0, shown - 1))
    else return
    e.preventDefault()
  }

  return (
    <Card className="glass-card block p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-white/75 text-sm font-medium uppercase tracking-wider">Next 24 hours</h2>
        <span className="text-white/60 text-xs">
          High {temps[hiIdx]}° at {timeOf(hiIdx)} · Low {temps[loIdx]}° at {timeOf(loIdx)}
        </span>
      </div>

      <p className="mt-2 text-sm tabular-nums text-white/90" aria-live="polite" data-testid="readout">
        <span className="text-white/55">{timeOf(shown)}</span>{' '}
        <span className="mx-1 text-white/30">·</span>{' '}
        <span className="font-semibold">{temps[shown]}°</span>{' '}
        <span className="ml-1" style={{ color: FEELS }}>feels {feels[shown]}°</span>{' '}
        <span className="ml-1" style={{ color: RAIN }}>{hours[shown].precipitationProbability}% rain</span>
      </p>

      <div ref={ref} className="mt-1">
        <svg
          width="100%"
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          className="block touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-md"
          role="img"
          tabIndex={0}
          aria-label={`Temperature for the next 24 hours: high ${temps[hiIdx]}° at ${timeOf(hiIdx)}, low ${temps[loIdx]}° at ${timeOf(loIdx)}. Use the arrow keys to read each hour.`}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={onKey}
        >
          <defs>
            <linearGradient id="hc-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>

          {showFreezing && (
            <line x1={PAD_X} x2={W - PAD_X} y1={y(freezing)} y2={y(freezing)} stroke="rgba(147,197,253,0.5)" strokeDasharray="3 4" />
          )}

          <path d={area} fill="url(#hc-area)" />
          <path d={feelsLine} fill="none" stroke={FEELS} strokeWidth="1.75" strokeDasharray="5 4" strokeLinecap="round" />
          <path d={tempLine} fill="none" stroke={TEMP} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Rain chance as a band of bars under the line */}
          {hours.map((h, i) => {
            const p = Math.max(0, Math.min(100, h.precipitationProbability))
            if (p === 0) return null
            const bw = Math.max(2, (W - 2 * PAD_X) / n - 2)
            const bh = (p / 100) * (RAIN_BOTTOM - RAIN_TOP)
            return <rect key={h.time} x={x(i) - bw / 2} y={RAIN_BOTTOM - bh} width={bw} height={bh} rx="1.5" fill={RAIN} />
          })}
          <line x1={PAD_X} x2={W - PAD_X} y1={RAIN_BOTTOM} y2={RAIN_BOTTOM} stroke="rgba(255,255,255,0.12)" />

          {/* Temperatures printed on the line, and local times on the axis */}
          {ticks.map((i) => (
            <g key={i}>
              <circle cx={x(i)} cy={y(temps[i])} r="2.5" fill={TEMP} />
              <text x={x(i)} y={y(temps[i]) - 9} textAnchor="middle" fontSize="12" fontWeight="600" fill="rgba(255,255,255,0.92)">
                {temps[i]}°
              </text>
              <text
                x={x(i)}
                y={AXIS_Y}
                textAnchor={i === 0 ? 'start' : 'middle'}
                fontSize="11"
                fill="rgba(255,255,255,0.6)"
                data-testid="time-label"
              >
                {timeOf(i)}
              </text>
            </g>
          ))}

          {active !== null && (
            <g pointerEvents="none">
              <line x1={x(active)} x2={x(active)} y1={TOP - 6} y2={RAIN_BOTTOM} stroke="rgba(255,255,255,0.35)" />
              <circle cx={x(active)} cy={y(feels[active])} r="4" fill={FEELS} />
              <circle cx={x(active)} cy={y(temps[active])} r="5" fill="#fff" stroke="rgba(0,0,0,0.25)" />
            </g>
          )}
        </svg>
      </div>

      <div className="mt-2 flex flex-wrap gap-4 text-xs text-white/60">
        <span className="flex items-center gap-1.5">
          <svg width="16" height="4" aria-hidden="true"><line x1="0" y1="2" x2="16" y2="2" stroke={TEMP} strokeWidth="2.5" /></svg>
          Temperature
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="16" height="4" aria-hidden="true"><line x1="0" y1="2" x2="16" y2="2" stroke={FEELS} strokeWidth="1.75" strokeDasharray="5 4" /></svg>
          Feels like
        </span>
        {anyRain && (
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: RAIN }} aria-hidden="true" />
            Chance of rain
          </span>
        )}
        {showFreezing && (
          <span className="flex items-center gap-1.5">
            <svg width="16" height="4" aria-hidden="true"><line x1="0" y1="2" x2="16" y2="2" stroke="rgba(147,197,253,0.8)" strokeWidth="1.5" strokeDasharray="3 3" /></svg>
            Freezing ({freezing}°)
          </span>
        )}
      </div>
    </Card>
  )
}
