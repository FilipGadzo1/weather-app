import type { HourlyForecast } from '@/types/weather'

/** n hours of city-local wall-clock times starting at `startHour` on 2026-11-29. */
export function makeHours(n: number, over: Partial<HourlyForecast> | ((i: number) => Partial<HourlyForecast>) = {}, startHour = 0): HourlyForecast[] {
  return Array.from({ length: n }, (_, i) => {
    const t = startHour + i
    const day = 29 + Math.floor(t / 24)
    return {
      time: `2026-11-${day}T${String(t % 24).padStart(2, '0')}:00`,
      temperature: 10, wmoCode: 0, precipitationProbability: 0, windSpeed: 10, humidity: 50,
      pressure: 1013, apparentTemperature: 8, uvIndex: 0, precipitationAmount: 0, windDirection: 270, isDay: true,
      ...(typeof over === 'function' ? over(i) : over),
    }
  })
}
