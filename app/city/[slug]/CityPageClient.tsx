'use client'

import { useState, useEffect } from 'react'
import { Button } from '@filipgadzo1/tessera'
import { useWeatherStore } from '@/lib/store/weather-store'
import type { GeoLocation } from '@/types/weather'

export function CityPageClient({ location }: { location: GeoLocation }) {
  const { isSaved, addSavedLocation, removeSavedLocation, temperatureUnit, toggleTemperatureUnit } = useWeatherStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  const saved = mounted && isSaved(location.name, location.country)
  const unit = mounted ? temperatureUnit : 'C'

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        color="neutral"
        size="sm"
        onClick={toggleTemperatureUnit}
        aria-label={`Show temperatures in °${unit === 'C' ? 'F' : 'C'}`}
        className="glass-card-dark h-auto px-3 py-1.5 text-white/70 hover:text-white"
      >
        °{unit === 'C' ? 'F' : 'C'}
      </Button>
      <Button
        variant="ghost"
        color="neutral"
        size="sm"
        aria-pressed={saved}
        onClick={() => saved ? removeSavedLocation(location.name, location.country) : addSavedLocation(location)}
        className={`h-auto px-3 py-1.5 font-normal ${saved ? 'glass-card text-amber-300 hover:text-white' : 'glass-card-dark text-white/60 hover:text-white'}`}
      >
        {saved ? '📍 Saved' : '+ Save'}
      </Button>
    </div>
  )
}
