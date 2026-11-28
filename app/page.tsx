import { SearchBar } from '@/components/search/SearchBar'
import { RecentSearches } from '@/components/search/RecentSearches'
import UseMyLocationButton from '@/components/locations/UseMyLocationButton'
import { SavedLocations } from '@/components/locations/SavedLocations'
import { WeatherBackground } from '@/components/weather/WeatherBackground'
import { WeatherSky } from '@/components/three/WeatherSky'
import type { SkyConfig } from '@/components/three/sky/backdrop'
import { HomeHero, HomeTray } from '@/components/home/HomeHero'

// The landing page: a clear night over the painted town with a live, slowly folding aurora.
const HOME_SKY: SkyConfig = { kind: 'clear', isDay: false, intensity: 0, windSpeed: 0, windDirection: 270, aurora: 1 }

export default function HomePage() {
  return (
    <WeatherBackground backgroundKey="clear-night">
      {/* Animated aurora, twinkling stars and shooting stars. Purely ambient: no hover or tilt. */}
      <WeatherSky config={HOME_SKY} className="fixed inset-0" />
      {/* Radial glow behind the hero title */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full"
        style={{ background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.045) 0%, transparent 70%)' }}
      />

      <div className="min-h-screen flex flex-col relative">
        {/* Hero section */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 pt-20 pb-10">
          <HomeHero
            search={<SearchBar placeholder="Search any city…" />}
            location={<UseMyLocationButton />}
          />
        </div>

        {/* Bottom tray */}
        <HomeTray>
          <RecentSearches />
          <SavedLocations />
        </HomeTray>
      </div>
    </WeatherBackground>
  )
}
