'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from '@filipgadzo1/tessera'
import type { GeoLocation } from '@/types/weather'
import { useWeatherStore } from '@/lib/store/weather-store'

export function SearchBar({ placeholder = 'Search city...' }: { placeholder?: string }) {
  const router = useRouter()
  const setCurrentCity = useWeatherStore((s) => s.setCurrentCity)
  const addRecentSearch = useWeatherStore((s) => s.addRecentSearch)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeoLocation[]>([])
  const [loading, setLoading] = useState(false)
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const search = useCallback((q: string) => {
    clearTimeout(debounceTimer.current)
    if (q.trim().length < 2) { setResults([]); return }
    debounceTimer.current = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`)
        const data = await res.json()
        setResults(data)
      } catch {
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 300)
  }, [])

  const selectCity = useCallback((city: GeoLocation) => {
    setCurrentCity(city)
    addRecentSearch(city)
    setQuery(city.name)
    const slug = encodeURIComponent(city.name.toLowerCase().replace(/\s+/g, '-'))
    router.push(`/city/${slug}?lat=${city.lat}&lon=${city.lon}&name=${encodeURIComponent(city.name)}&country=${encodeURIComponent(city.country)}${city.admin1 ? `&admin1=${encodeURIComponent(city.admin1)}` : ''}`)
  }, [router, setCurrentCity, addRecentSearch])

  useEffect(() => {
    return () => clearTimeout(debounceTimer.current)
  }, [])

  return (
    <div className="relative w-full max-w-lg">
      <Autocomplete
        items={results}
        filter={null}
        value={query}
        onValueChange={(value, details) => {
          setQuery(value)
          // Only typing (or clearing) searches; choosing a suggestion fills the input with its name.
          if (details.reason === 'input-change' || details.reason === 'input-clear') search(value)
        }}
        itemToStringValue={(city: GeoLocation) => city.name}
      >
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 z-10 size-5 -translate-y-1/2 text-white/50"
        />
        <AutocompleteInput
          aria-label="Search city"
          placeholder={placeholder}
          size="lg"
          groupClassName="glass-card h-14 rounded-2xl transition-all focus-within:bg-white/[0.14] focus-within:outline-2 focus-within:outline-white/50"
          className="pl-12 pr-4 text-base text-white placeholder:text-white/35"
        />
        <AutocompleteContent className="glass-card overflow-hidden p-0 shadow-2xl backdrop-blur-xl">
          {loading && <AutocompleteStatus className="px-4 py-3">Searching…</AutocompleteStatus>}
          <AutocompleteList className="p-0">
            {(city: GeoLocation) => (
              <AutocompleteItem
                key={`${city.name}-${city.lat}-${city.lon}`}
                value={city}
                onClick={() => selectCity(city)}
                className="block rounded-none border-b border-white/10 px-4 py-3 last:border-0 data-highlighted:bg-white/10"
              >
                <span className="text-white font-medium">{city.name}</span>
                {city.admin1 && <span className="text-white/60 text-sm ml-2">{city.admin1},</span>}
                <span className="text-white/60 text-sm ml-2">{city.country}</span>
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
    </div>
  )
}
