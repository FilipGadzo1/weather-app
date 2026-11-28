import type { WeatherData, HourlyForecast } from '@/types/weather'
import { cityNow } from './local-time'

/**
 * The 24 hours starting with the current hour IN THE CITY. Hour strings are the
 * city's wall clock ("2026-11-29T14:00"), so they're compared as strings against
 * the city's own "now" rather than parsed in the viewer's timezone.
 */
export function getNext24Hours(data: WeatherData, now: Date = new Date()): HourlyForecast[] {
  const flat = data.daily.flatMap((d) => d.hourly)
  const currentHour = cityNow(data.timezone, now).slice(0, 13)
  const startIdx = flat.findIndex((h) => h.time.slice(0, 13) >= currentHour)
  const i = startIdx === -1 ? 0 : startIdx
  return flat.slice(i, i + 24)
}
