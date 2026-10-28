'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@filipgadzo1/tessera'
import { useWeatherStore } from '@/lib/store/weather-store'

export function RecentSearches() {
  const router = useRouter()
  const { recentSearches, clearRecentSearches, setCurrentCity } = useWeatherStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || recentSearches.length === 0) return null

  function handleClick(city: (typeof recentSearches)[0]) {
    setCurrentCity(city)
    const slug = encodeURIComponent(city.name.toLowerCase().replace(/\s+/g, '-'))
    const params = new URLSearchParams({
      name: city.name,
      lat: String(city.lat),
      lon: String(city.lon),
      country: city.country,
    })
    if (city.admin1) params.set('admin1', city.admin1)
    router.push(`/city/${slug}?${params}`)
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <p className="text-white/50 text-xs uppercase tracking-wider">Recent</p>
        <Button
          variant="link"
          color="neutral"
          size="xs"
          onClick={clearRecentSearches}
          className="h-auto px-0 text-white/50 underline hover:text-white/80"
        >
          Clear
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {recentSearches.map((city) => (
          <Button
            key={`${city.name}-${city.country}-${city.lat}-${city.lon}`}
            variant="ghost"
            color="neutral"
            size="sm"
            onClick={() => handleClick(city)}
            className="glass-card h-auto px-3 py-1.5 font-normal text-white/80 hover:bg-white/15"
          >
            {city.name}
          </Button>
        ))}
      </div>
    </div>
  )
}
