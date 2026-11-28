'use client'

import type { ReactNode } from 'react'
import type { CurrentWeather, GeoLocation, TemperatureUnit } from '@/types/weather'
import { getWmoInfo } from '@/lib/weather/wmo-codes'
import { toDisplayTemp } from '@/lib/store/weather-store'
import { clockLabel } from '@/lib/weather/local-time'
import { getUvBand } from '@/lib/weather/uv-scale'
import { CloudRain, Droplets, Eye, Sun, Sunrise, Wind } from 'lucide-react'
import { WeatherIcon } from './WeatherIcon'
import { FeelScoreBadge } from './FeelScoreBadge'
import { getComfortBanner } from '@/lib/weather/comfort-banner'
import { degreesToCompass } from '@/lib/weather/wind-direction'
import { CityTime } from './CityTime'
import { motion } from 'framer-motion'
import { TiltCard } from '@/components/motion/TiltCard'
import { AnimatedNumber } from '@/components/motion/AnimatedNumber'


interface WeatherCardProps {
  location: GeoLocation
  weather: CurrentWeather
  unit: TemperatureUnit
  sunTimes: { sunrise: string | null; sunset: string | null }
  timezone: string
  backgroundKey: string
}

function StatItem({
  icon,
  label,
  value,
  detail,
}: {
  icon: ReactNode
  label: string
  value: ReactNode
  detail?: ReactNode
}) {
  return (
    <div className="glass-card-stat flex flex-col gap-1 px-3 py-2.5 min-w-0" style={{ fontFamily: 'var(--font-outfit)' }}>
      <span className="flex items-center gap-1.5 text-[11px] text-white/60 uppercase tracking-wider">
        <span className="text-white/50 [&>svg]:size-3.5" aria-hidden="true">{icon}</span>
        {label}
      </span>
      <span className="text-base font-semibold text-white leading-tight tabular-nums whitespace-nowrap">{value}</span>
      {detail && <span className="text-xs text-white/55 leading-tight truncate">{detail}</span>}
    </div>
  )
}

function SunGlow() {
  return (
    <div
      className="absolute top-0 right-0 w-72 h-72 rounded-full pointer-events-none"
      style={{
        background: 'radial-gradient(circle, rgba(251,191,36,0.2) 0%, transparent 70%)',
        animationName: 'pulse-glow',
        animationDuration: '4s',
        animationIterationCount: 'infinite',
        animationTimingFunction: 'ease-in-out',
      }}
    />
  )
}

function MoonGlow() {
  return (
    <div
      className="absolute top-0 right-0 w-80 h-80 rounded-full pointer-events-none"
      style={{
        background: 'radial-gradient(circle, rgba(148,163,184,0.18) 0%, rgba(99,120,167,0.08) 50%, transparent 70%)',
        animationName: 'pulse-glow',
        animationDuration: '7s',
        animationIterationCount: 'infinite',
        animationTimingFunction: 'ease-in-out',
      }}
    />
  )
}

export function WeatherCard({ location, weather, unit, sunTimes, timezone, backgroundKey }: WeatherCardProps) {
  const info = getWmoInfo(weather.wmoCode)
  // Moon glow only under a clear night sky; the icon itself follows day/night for every condition.
  const isNight = !weather.isDay && info.iconKey === 'clear'
  const temp = toDisplayTemp(weather.temperature, unit)
  const feelsLike = toDisplayTemp(weather.feelsLike, unit)
  const windDir = degreesToCompass(weather.windDirection)
  const banner = getComfortBanner(weather)

  return (
    <TiltCard
      className="relative overflow-hidden rounded-2xl"
      style={{
        background: 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.15)',
        boxShadow: '0 8px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
        minHeight: '360px',
      }}
    >
      {/* Bottom-up gradient for readability */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(3,7,18,0.85) 0%, rgba(3,7,18,0.4) 50%, transparent 100%)',
        }}
      />

      {/* Ambient glow — rain, snow and stars come from the WebGL scene behind the card */}
      {backgroundKey === 'clear-day' && <SunGlow />}
      {isNight && <MoonGlow />}

      {/* Content */}
      <div className="relative z-10 p-6 md:p-8 flex flex-col justify-end" style={{ minHeight: '360px' }}>
        {/* Top row: location block + large icon */}
        <div className="flex items-start justify-between gap-4 mb-auto pt-2">
          <div className="flex flex-col gap-0.5 min-w-0">
            <p
              className="text-xs text-white/60 uppercase tracking-[0.2em] font-medium"
              style={{ fontFamily: 'var(--font-outfit)' }}
            >
              {location.admin1 ? `${location.admin1}, ` : ''}{location.country}
            </p>
            <h1
              className="text-3xl md:text-4xl font-bold text-white leading-tight truncate drop-shadow-lg"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              {location.name}
            </h1>
            <p
              className="text-white/70 text-sm mt-1"
              style={{ fontFamily: 'var(--font-outfit)' }}
            >
              {info.label}
            </p>
            <CityTime timezone={timezone} />
          </div>
          <motion.div
            className="shrink-0 opacity-95 drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]"
            initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
            animate={{ opacity: 0.95, scale: 1, rotate: 0, y: [0, -8, 0] }}
            transition={{
              opacity: { duration: 0.8, delay: 0.2 },
              scale: { type: 'spring', stiffness: 120, damping: 12, delay: 0.2 },
              rotate: { type: 'spring', stiffness: 120, damping: 12, delay: 0.2 },
              y: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 },
            }}
          >
            <WeatherIcon iconKey={info.iconKey} isDay={weather.isDay} size={88} />
          </motion.div>
        </div>

        {/* Temperature hero */}
        <div className="mt-8 flex items-end gap-2">
          <AnimatedNumber
            value={temp}
            className="text-8xl md:text-9xl font-bold text-white leading-none tracking-tight drop-shadow-lg"
            style={{ fontFamily: 'var(--font-playfair)' }}
          />
          <div className="flex flex-col mb-3 gap-0.5">
            <span
              className="text-3xl text-white/70 font-light"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              °{unit}
            </span>
          </div>
        </div>

        {/* Feels like + badges */}
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <span
            className="text-white/60 text-sm"
            style={{ fontFamily: 'var(--font-outfit)' }}
          >
            Feels like{' '}
            <span className="text-white/85 font-medium">
              {feelsLike}°{unit}
            </span>
          </span>
          <FeelScoreBadge
            feelsLikeC={weather.feelsLike}
            humidity={weather.humidity}
            windSpeed={weather.windSpeed}
          />
        </div>

        {/* Comfort banner */}
        {banner && (
          <div
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm mt-3 ${banner.bgClass}`}
          >
            <span>{banner.icon}</span>
            <span className={banner.colorClass} style={{ fontFamily: 'var(--font-outfit)' }}>
              {banner.message}
            </span>
          </div>
        )}

        {/* Divider */}
        <div className="mt-5 border-t border-white/15" />

        {/* Stats: icon + label, a big value, and a plain-language detail */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
          <StatItem icon={<Droplets />} label="Humidity" value={`${weather.humidity}%`} />
          <StatItem
            icon={<Wind />}
            label="Wind"
            value={`${Math.round(weather.windSpeed)} km/h`}
            detail={`from ${windDir}`}
          />
          <StatItem icon={<Sun />} label="UV index" value={String(Math.round(weather.uvIndex))} detail={getUvBand(weather.uvIndex).label} />
          <StatItem icon={<Eye />} label="Visibility" value={`${weather.visibility} km`} />
          <StatItem icon={<CloudRain />} label="Rain chance" value={`${weather.precipitationProbability}%`} />
          <StatItem
            icon={<Sunrise />}
            label="Daylight"
            value={clockLabel(sunTimes.sunrise)}
            detail={`Sunset ${clockLabel(sunTimes.sunset)}`}
          />
        </div>
      </div>
    </TiltCard>
  )
}
