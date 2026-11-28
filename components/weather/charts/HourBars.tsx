'use client'

import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Card } from '@tessera/ui'
import type { HourlyForecast } from '@/types/weather'
import { hourLabel } from '@/lib/weather/local-time'

export interface HourBarsProps {
  title: string
  hours: HourlyForecast[]
  value: (h: HourlyForecast) => number
  /** How a value reads in the readout and on bar labels, e.g. "14 km/h". */
  format: (v: number, h: HourlyForecast) => string
  color: (v: number) => string
  /** Top of the scale. Defaults to the largest value. */
  max?: number
  /** Short summary shown at the top right, e.g. "72–91% today". */
  summary?: ReactNode
  /** Print the value above every Nth bar (0 = never). */
  valueEvery?: number
  /** Extra mark under a bar, e.g. a wind arrow. Shown under the same bars as the values. */
  below?: (h: HourlyForecast) => ReactNode
  /** Coloured scale shown under the chart, e.g. UV bands. */
  legend?: ReactNode
}

const timeOf = (hours: HourlyForecast[], i: number) => (i === 0 ? 'Now' : hourLabel(hours[i].time))

/**
 * A compact hourly bar chart that's readable without hovering: real local
 * times on the axis, a live readout of the hovered (or current) hour, and
 * optional values printed on the bars. Works with mouse, touch and keyboard.
 */
export function HourBars({ title, hours, value, format, color, max, summary, valueEvery = 0, below, legend }: HourBarsProps) {
  const [active, setActive] = useState<number | null>(null)
  const n = hours.length
  const values = hours.map((h) => (Number.isFinite(value(h)) ? value(h) : 0))
  const top = Math.max(max ?? Math.max(...values), 1e-6)
  const shown = active ?? 0
  const labelEvery = n > 12 ? 6 : 3

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const i = Math.floor(((e.clientX - box.left) / box.width) * n)
    setActive(Math.max(0, Math.min(n - 1, i)))
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') setActive(Math.min(n - 1, shown + 1))
    else if (e.key === 'ArrowLeft') setActive(Math.max(0, shown - 1))
    else if (e.key === 'Home') setActive(0)
    else if (e.key === 'End') setActive(n - 1)
    else return
    e.preventDefault()
  }

  return (
    <Card className="glass-card block p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-white/75 text-sm font-medium uppercase tracking-wider">{title}</h2>
        {summary && <span className="text-white/60 text-xs text-right">{summary}</span>}
      </div>

      {/* Readout: always shows a real value, so the chart is readable without hovering. */}
      <p className="mt-2 mb-3 text-sm text-white/90 tabular-nums" aria-live="polite" data-testid="readout">
        <span className="text-white/55">{timeOf(hours, shown)}</span>{' '}
        <span className="mx-1 text-white/30">·</span>{' '}
        <span className="font-semibold">{format(values[shown], hours[shown])}</span>
      </p>

      <div
        role="group"
        tabIndex={0}
        aria-label={`${title}, hourly. Use the arrow keys to read each hour.`}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        className="relative rounded-md outline-none focus-visible:ring-2 focus-visible:ring-white/50 touch-pan-y"
      >
        <div className={`flex items-end gap-[2px] h-16 ${valueEvery > 0 ? 'mt-5' : ''}`}>
          {values.map((v, i) => {
            const pct = Math.max(3, (Math.min(v, top) / top) * 100)
            const labelled = valueEvery > 0 && i % valueEvery === 0
            return (
              <div key={hours[i].time} className="relative flex-1 h-full flex flex-col justify-end" data-testid="bar">
                {labelled && (
                  <span
                    className="absolute left-1/2 -translate-x-1/2 text-[11px] text-white/75 tabular-nums whitespace-nowrap"
                    style={{ bottom: `calc(${pct}% + 2px)` }}
                  >
                    {Math.round(v)}
                  </span>
                )}
                <div
                  data-testid="bar-fill"
                  className="w-full rounded-t-[3px] transition-opacity"
                  style={{ height: `${pct}%`, backgroundColor: color(v), opacity: active === null || active === i ? 1 : 0.45 }}
                />
              </div>
            )
          })}
        </div>

        {below && (
          <div className="flex gap-[2px] mt-1.5">
            {hours.map((h, i) => (
              <div key={h.time} className="flex-1 flex justify-center">
                {valueEvery > 0 && i % valueEvery === 0 ? below(h) : null}
              </div>
            ))}
          </div>
        )}

        {/* Time axis in the city's local time */}
        <div className="relative h-4 mt-1.5" aria-hidden="true">
          {hours.map((h, i) =>
            i % labelEvery === 0 ? (
              <span
                key={h.time}
                data-testid="time-label"
                className="absolute text-[11px] text-white/55 whitespace-nowrap"
                style={{ left: `${((i + 0.5) / n) * 100}%`, transform: i === 0 ? 'translateX(-25%)' : 'translateX(-50%)' }}
              >
                {timeOf(hours, i)}
              </span>
            ) : null,
          )}
        </div>
      </div>

      {legend && <div className="mt-3">{legend}</div>}
    </Card>
  )
}
