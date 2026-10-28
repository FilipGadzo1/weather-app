'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@filipgadzo1/tessera'

type GeoState = 'idle' | 'requesting' | 'reverse-geocoding' | 'error'

const ERROR_MESSAGES: Record<string, string> = {
  PERMISSION_DENIED: 'Location access denied. Search for a city instead.',
  TIMEOUT: 'Could not get your location. Try again.',
  GEOCODE_FAIL: 'Could not identify your location.',
  NO_CITY: 'No city found at your location.',
}

export default function UseMyLocationButton() {
  const router = useRouter()
  const [state, setState] = useState<GeoState>('idle')
  const [error, setError] = useState<string | null>(null)
  const [supported, setSupported] = useState(false)

  useEffect(() => {
    setSupported('geolocation' in navigator)
  }, [])

  if (!supported) return null

  function handleClick() {
    setState('requesting')
    setError(null)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        setState('reverse-geocoding')
        const lat = Math.round(position.coords.latitude * 10000) / 10000
        const lon = Math.round(position.coords.longitude * 10000) / 10000

        try {
          const res = await fetch(`/api/geocode/reverse?lat=${lat}&lon=${lon}`)
          if (!res.ok) {
            setError(ERROR_MESSAGES.GEOCODE_FAIL)
            setState('error')
            return
          }
          const data = await res.json()
          if (!data.name) {
            setError(ERROR_MESSAGES.NO_CITY)
            setState('error')
            return
          }
          const slug = encodeURIComponent(data.name.toLowerCase().replace(/\s+/g, '-'))
          router.push(`/city/${slug}?name=${encodeURIComponent(data.name)}&lat=${lat}&lon=${lon}&country=${encodeURIComponent(data.country)}`)
          setState('idle')
        } catch {
          setError(ERROR_MESSAGES.GEOCODE_FAIL)
          setState('error')
        }
      },
      (err) => {
        const msg =
          err.code === err.PERMISSION_DENIED
            ? ERROR_MESSAGES.PERMISSION_DENIED
            : ERROR_MESSAGES.TIMEOUT
        setError(msg)
        setState('error')
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    )
  }

  const isLoading = state === 'requesting' || state === 'reverse-geocoding'

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        variant="ghost"
        color="neutral"
        onClick={handleClick}
        loading={isLoading}
        className="glass-card rounded-xl px-4 text-white/80 hover:text-white"
      >
        {!isLoading && <span className="text-lg" aria-hidden="true">📍</span>}
        {state === 'requesting' && 'Requesting location…'}
        {state === 'reverse-geocoding' && 'Finding city…'}
        {(state === 'idle' || state === 'error') && 'Use My Location'}
      </Button>
      {state === 'error' && error && (
        <p className="text-amber-300 text-xs text-center max-w-[240px]">{error}</p>
      )}
    </div>
  )
}
