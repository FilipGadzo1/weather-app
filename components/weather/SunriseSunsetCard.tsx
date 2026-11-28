'use client'

import { useState, useEffect } from 'react'
import { Card } from '@tessera/ui'
import { Sunrise, Sunset } from 'lucide-react'
import type { DailyForecast } from '@/types/weather'
import { cityNow, clockLabel, minutesBetween } from '@/lib/weather/local-time'

interface SunriseSunsetCardProps {
  daily: DailyForecast[]
  timezone: string
}

/** How far the sun is through the city's day (0 = sunrise, 1 = sunset), on the city's clock. */
function getSunFraction(sunriseISO: string, sunsetISO: string, timezone: string): number | null {
  if (!sunriseISO || !sunsetISO) return null
  const length = minutesBetween(sunriseISO, sunsetISO)
  if (!Number.isFinite(length) || length <= 0) return null
  const sinceRise = minutesBetween(sunriseISO, cityNow(timezone))
  return Math.min(1, Math.max(0, sinceRise / length))
}

function dayLength(sunriseISO: string, sunsetISO: string): string {
  const diffMin = minutesBetween(sunriseISO, sunsetISO)
  if (!Number.isFinite(diffMin) || diffMin <= 0) return '—'
  return `${Math.floor(diffMin / 60)}h ${diffMin % 60}m`
}

export function SunriseSunsetCard({ daily, timezone }: SunriseSunsetCardProps) {
  const [t, setT] = useState<number | null>(null)

  useEffect(() => {
    if (daily.length === 0 || !daily[0]) return
    const { sunrise, sunset } = daily[0]
    setT(getSunFraction(sunrise, sunset, timezone))
  }, [daily, timezone])

  if (daily.length === 0 || !daily[0]) return null

  const { sunrise, sunset } = daily[0]

  const arcLength = Math.PI * 90
  const angle = t !== null ? Math.PI * t : 0
  const cx = 10 + 90 * (1 - Math.cos(angle))
  const cy = 100 - 90 * Math.sin(angle)

  return (
    <Card className="glass-card block p-4" style={{ backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
      <h2 className="text-white/70 text-sm font-medium uppercase tracking-wider mb-3">Daylight</h2>
      <svg viewBox="0 0 200 110" className="w-full max-w-xs mx-auto block">
        <path
          d="M 10 100 A 90 90 0 0 1 190 100"
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 10 100 A 90 90 0 0 1 190 100"
          fill="none"
          stroke="rgba(251,191,36,0.7)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={arcLength}
          strokeDashoffset={arcLength * (1 - (t ?? 0))}
        />
        <line x1="10" y1="100" x2="190" y2="100" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
        {t !== null && <circle cx={cx} cy={cy} r="6" fill="#fbbf24" />}
        <text x="100" y="14" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="10">Midday</text>
      </svg>
      <div className="grid grid-cols-3 mt-3 text-center">
        <div>
          <Sunrise className="mx-auto size-5 text-amber-300" aria-hidden="true" />
          <p className="text-white/80 text-sm mt-1 font-semibold" style={{ fontFamily: 'var(--font-outfit)' }}>{clockLabel(sunrise)}</p>
          <p className="text-white/50 text-xs">Sunrise</p>
        </div>
        <div>
          <p className="text-white/70 text-sm font-medium">{dayLength(sunrise, sunset)}</p>
          <p className="text-white/50 text-xs">Daylight</p>
        </div>
        <div>
          <Sunset className="mx-auto size-5 text-orange-300" aria-hidden="true" />
          <p className="text-white/80 text-sm mt-1 font-semibold" style={{ fontFamily: 'var(--font-outfit)' }}>{clockLabel(sunset)}</p>
          <p className="text-white/50 text-xs">Sunset</p>
        </div>
      </div>
    </Card>
  )
}
