'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { Card } from '@tessera/ui'
import type { DailyForecast, TemperatureUnit } from '@/types/weather'
import { getWmoInfo } from '@/lib/weather/wmo-codes'
import { toDisplayTemp } from '@/lib/store/weather-store'
import { computeRangePosition } from '@/lib/weather/temp-range'
import { dateLabel, hourLabel, weekdayLabel } from '@/lib/weather/local-time'
import { degreesToCompass } from '@/lib/weather/wind-direction'
import { WeatherIcon } from './WeatherIcon'

interface ForecastStripProps {
  daily: DailyForecast[]
  unit: TemperatureUnit
}

/**
 * The week as a list: one row per day, with the day's range drawn on a shared
 * scale for the whole week, so warmer and colder days are comparable at a glance.
 * Tap a day for its hours.
 */
export function ForecastStrip({ daily, unit }: ForecastStripProps) {
  const [open, setOpen] = useState<number | null>(null)
  const weekMin = Math.min(...daily.map((d) => d.tempMin))
  const weekMax = Math.max(...daily.map((d) => d.tempMax))

  return (
    <Card className="glass-card block p-2 sm:p-3">
      <h2 className="px-2 pt-2 pb-1 text-white/75 text-sm font-medium uppercase tracking-wider">7-day forecast</h2>
      <ul>
        {daily.map((day, i) => {
          const info = getWmoInfo(day.wmoCode)
          const range = Number.isFinite(day.tempMin) && Number.isFinite(day.tempMax)
            ? computeRangePosition(day.tempMin, day.tempMax, weekMin, weekMax)
            : null
          const isOpen = open === i
          const wet = day.precipitationProbability >= 20
          return (
            <li key={day.date} className="border-t border-white/[0.07] first:border-t-0">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-label={`${i === 0 ? 'Today' : weekdayLabel(day.date, 'long')}: ${info.label}, high ${toDisplayTemp(day.tempMax, unit)}°, low ${toDisplayTemp(day.tempMin, unit)}°, ${day.precipitationProbability}% chance of rain. Show hourly forecast.`}
                className={`w-full grid grid-cols-[4.25rem_2rem_3.5rem_2.25rem_1fr_2.25rem_1rem] sm:grid-cols-[5.5rem_2.25rem_5rem_2.5rem_1fr_2.5rem_1rem] items-center gap-2 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-white/[0.06] ${isOpen ? 'bg-white/[0.08]' : ''}`}
              >
                <span className="leading-tight">
                  <span className="block text-sm font-semibold text-white">{i === 0 ? 'Today' : weekdayLabel(day.date)}</span>
                  <span className="block text-[11px] text-white/50">{dateLabel(day.date)}</span>
                </span>
                <WeatherIcon iconKey={info.iconKey} size={30} />
                <span className={`text-xs tabular-nums leading-tight ${wet ? 'text-sky-300' : 'text-white/40'}`}>
                  {day.precipitationProbability}%
                  {day.precipitationSum !== null && day.precipitationSum > 0 && (
                    <span className="block text-[11px] text-sky-300/70">{day.precipitationSum.toFixed(1)} mm</span>
                  )}
                </span>
                <span className="text-right text-sm tabular-nums text-white/60">{toDisplayTemp(day.tempMin, unit)}°</span>
                <span className="relative h-1.5 rounded-full bg-white/10" aria-hidden="true">
                  {range && (
                    <span
                      className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-400 via-yellow-300 to-orange-400"
                      style={{ left: `${range.leftPct}%`, width: `${Math.max(4, range.widthPct)}%` }}
                    />
                  )}
                </span>
                <span className="text-sm font-semibold tabular-nums text-white">{toDisplayTemp(day.tempMax, unit)}°</span>
                <ChevronDown className={`size-4 text-white/40 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && day.hourly.length > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="flex gap-1 overflow-x-auto px-2 pb-3 pt-1 scrollbar-hide fade-x">
                      {day.hourly.map((hour) => {
                        const hInfo = getWmoInfo(hour.wmoCode)
                        return (
                          <div key={hour.time} className="flex min-w-[3.5rem] flex-col items-center gap-1 rounded-lg py-1.5 text-center">
                            <span className="text-[11px] text-white/55">{hourLabel(hour.time)}</span>
                            <WeatherIcon iconKey={hInfo.iconKey} size={22} isDay={hour.isDay ?? true} />
                            <span className="text-sm font-medium text-white">{toDisplayTemp(hour.temperature, unit)}°</span>
                            <span className={`text-[11px] ${hour.precipitationProbability >= 20 ? 'text-sky-300' : 'text-white/40'}`}>
                              {hour.precipitationProbability}%
                            </span>
                            <span className="text-[11px] text-white/45">
                              {Math.round(Number.isFinite(hour.windSpeed) ? hour.windSpeed : 0)} {degreesToCompass(hour.windDirection)}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
