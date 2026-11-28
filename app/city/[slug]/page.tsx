import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Card, buttonVariants } from '@tessera/ui'
import { fetchWeather } from '@/lib/weather/open-meteo'
import { fetchAirQuality } from '@/lib/weather/air-quality'
import { getBackgroundKey } from '@/lib/weather/wmo-codes'
import { CityPageClient } from './CityPageClient'
import { WeatherDisplay } from './WeatherDisplay'
import { CityInsights } from './CityInsights'
import { WeatherSky } from '@/components/three/WeatherSky'
import { PhotoBackdrop } from '@/components/weather/PhotoBackdrop'
import { backdropFor, skyConfigFor } from '@/components/three/sky/backdrop'
import type { GeoLocation, AirQualityData } from '@/types/weather'

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ lat?: string; lon?: string; name?: string; country?: string; admin1?: string }>
}

export default async function CityPage({ searchParams }: PageProps) {
  const { lat, lon, name, country, admin1 } = await searchParams

  if (!lat || !lon || !name || !country) {
    notFound()
  }

  const latNum = parseFloat(lat)
  const lonNum = parseFloat(lon)
  if (isNaN(latNum) || isNaN(lonNum) || latNum < -90 || latNum > 90 || lonNum < -180 || lonNum > 180) {
    notFound()
  }

  const location: GeoLocation = {
    name: decodeURIComponent(name),
    country: decodeURIComponent(country),
    admin1: admin1 ? decodeURIComponent(admin1) : undefined,
    lat: latNum,
    lon: lonNum,
  }

  const [weatherResult, aqiResult] = await Promise.allSettled([
    fetchWeather(latNum, lonNum, location),
    fetchAirQuality(latNum, lonNum),
  ])

  if (weatherResult.status === 'rejected') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(160deg, #080d1a 0%, #0d1525 100%)' }}>
        <Card className="glass-card block p-8 text-center max-w-md">
          <p className="text-4xl mb-4" aria-hidden="true">⚠️</p>
          <h2 className="text-white text-xl font-semibold mb-2">Weather data unavailable</h2>
          <p className="text-white/60 text-sm">Unable to fetch forecast for {location.name}. Please try again.</p>
          <Link href="/" className={buttonVariants({ variant: 'link', size: 'sm', className: 'mt-4 px-0' })}>
            ← Back to search
          </Link>
        </Card>
      </div>
    )
  }
  const weatherData = weatherResult.value

  const airQuality: AirQualityData | null =
    aqiResult.status === 'fulfilled' ? aqiResult.value : null

  const bgKey = getBackgroundKey(weatherData.current.wmoCode, weatherData.current.isDay)

  // The painted photo is picked by weather AND time of day (a rainy night is graded dark,
  // not shown as a daytime painting), and the live weather layer animates on top.
  const sky = skyConfigFor(weatherData.current)
  const backdrop = backdropFor(sky.kind, weatherData.current.isDay)

  return (
    <div className="relative h-screen overflow-hidden">
      {/* Full-screen painted background, graded for night */}
      <PhotoBackdrop src={backdrop.src} filter={backdrop.filter} tint={backdrop.tint} />
      {/* Live weather: rain, snow, wind, clouds, fog, lightning, sun rays, stars */}
      <WeatherSky config={sky} />

      <div className="relative z-10 h-full overflow-y-auto px-4 py-6 md:px-[25%]">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-white/50 hover:text-white text-sm transition-colors group"
          >
            <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
            <span
              className="font-semibold text-white/70 group-hover:text-white transition-colors"
              style={{ fontFamily: 'var(--font-playfair)', fontStyle: 'italic' }}
            >
              Skye
            </span>
          </Link>
          <CityPageClient location={location} />
        </div>

        <div className="space-y-4 pb-24 md:pb-0">
          <WeatherDisplay
            weatherData={weatherData}
            backgroundKey={bgKey}
            insights={
              <CityInsights
                airQuality={airQuality}
                uvIndex={weatherData.current.uvIndex}
              />
            }
          />
        </div>
      </div>
    </div>
  )
}
