'use client'

import { Card } from '@tessera/ui'
import type { HourlyForecast, TemperatureUnit } from '@/types/weather'
import { getWmoInfo } from '@/lib/weather/wmo-codes'
import { toDisplayTemp } from '@/lib/store/weather-store'
import { hourLabel } from '@/lib/weather/local-time'
import { WeatherIcon } from './WeatherIcon'

interface HourlyConditionStripProps {
  hours: HourlyForecast[]
  unit: TemperatureUnit
}

/** Hour by hour: time (city-local), sky, temperature and chance of rain. Scrolls sideways. */
export function HourlyConditionStrip({ hours, unit }: HourlyConditionStripProps) {
  if (hours.length === 0) return null
  const slice = hours.slice(0, 24)

  return (
    <Card className="glass-card block p-4">
      <h2 className="text-white/75 text-sm font-medium uppercase tracking-wider mb-2">Hour by hour</h2>
      <div className="overflow-x-auto scrollbar-hide fade-x -mx-1" tabIndex={0} aria-label="Hourly forecast, scrolls sideways">
        <ol className="flex min-w-max px-1">
          {slice.map((h, i) => {
            const info = getWmoInfo(h.wmoCode)
            const wet = h.precipitationProbability >= 20
            return (
              <li
                key={h.time}
                className={`flex w-14 flex-col items-center gap-1 rounded-xl py-2 ${i === 0 ? 'bg-white/[0.08]' : ''}`}
                aria-label={`${i === 0 ? 'Now' : hourLabel(h.time)}: ${info.label}, ${toDisplayTemp(h.temperature, unit)}°, ${h.precipitationProbability}% chance of rain`}
              >
                <span className={`text-[11px] ${i === 0 ? 'font-semibold text-white' : 'text-white/55'}`} data-testid="hour-label">
                  {i === 0 ? 'Now' : hourLabel(h.time)}
                </span>
                <WeatherIcon iconKey={info.iconKey} size={26} isDay={h.isDay ?? true} />
                <span className="text-sm font-semibold tabular-nums text-white">{toDisplayTemp(h.temperature, unit)}°</span>
                <span className={`text-[11px] tabular-nums ${wet ? 'text-sky-300' : 'text-white/35'}`}>{h.precipitationProbability}%</span>
              </li>
            )
          })}
        </ol>
      </div>
    </Card>
  )
}
