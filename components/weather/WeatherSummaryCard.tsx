import { Card } from '@filipgadzo1/tessera'
import type { CurrentWeather, DailyForecast, TemperatureUnit } from '@/types/weather'
import { buildWeatherSummary } from '@/lib/weather/summarize'

interface WeatherSummaryCardProps {
  weather: CurrentWeather
  daily: DailyForecast[]
  unit: TemperatureUnit
}

export function WeatherSummaryCard({ weather, daily, unit }: WeatherSummaryCardProps) {
  const summary = buildWeatherSummary(weather, daily, unit)
  return (
    <Card className="glass-card block p-4" style={{ backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
      <h2 className="text-white/70 text-sm font-medium uppercase tracking-wider">
        At a Glance
      </h2>
      <p className="text-white/80 text-base leading-relaxed mt-2 border-l-2 border-white/20 pl-3">{summary}</p>
    </Card>
  )
}
