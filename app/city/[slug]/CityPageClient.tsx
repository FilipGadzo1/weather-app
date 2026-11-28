'use client'

import { useState, useEffect } from 'react'
import { Button } from '@tessera/ui'
import { MAX_SAVED_LOCATIONS, useWeatherStore } from '@/lib/store/weather-store'
import type { GeoLocation } from '@/types/weather'

export function CityPageClient({ location }: { location: GeoLocation }) {
  const { isSaved, savedLocations, addSavedLocation, removeSavedLocation, temperatureUnit, toggleTemperatureUnit } = useWeatherStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  const saved = mounted && isSaved(location.name, location.country)
  const unit = mounted ? temperatureUnit : 'C'
  // Saving is capped; say so instead of letting the click silently do nothing.
  const full = mounted && !saved && savedLocations.length >= MAX_SAVED_LOCATIONS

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
        disabled={full}
        title={full ? `You can save up to ${MAX_SAVED_LOCATIONS} cities. Remove one on the home page to save this one.` : undefined}
        onClick={() => saved ? removeSavedLocation(location.name, location.country) : addSavedLocation(location)}
        className={`h-auto px-3 py-1.5 font-normal ${saved ? 'glass-card text-amber-300 hover:text-white' : full ? 'glass-card-dark cursor-not-allowed text-white/40' : 'glass-card-dark text-white/60 hover:text-white'}`}
      >
        {saved ? '📍 Saved' : full ? `Saved list full (${MAX_SAVED_LOCATIONS})` : '+ Save'}
      </Button>
    </div>
  )
}
