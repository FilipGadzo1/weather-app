'use client'

import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Stagger, StaggerItem } from '@/components/motion/Stagger'
import type { ReactNode } from 'react'
import { useWeatherStore } from '@/lib/store/weather-store'
import { WeatherCard } from '@/components/weather/WeatherCard'
import { ForecastStrip } from '@/components/weather/ForecastStrip'
import { HourlyChart } from '@/components/weather/HourlyChart'
import { ExtendedStatsCard } from '@/components/weather/ExtendedStatsCard'
import { WeekSparkline } from '@/components/weather/WeekSparkline'
import { SunriseSunsetCard } from '@/components/weather/SunriseSunsetCard'
import { HourlyWindStrip } from '@/components/weather/HourlyWindStrip'
import { HourlyConditionStrip } from '@/components/weather/HourlyConditionStrip'
import { HourlyHumidityChart } from '@/components/weather/HourlyHumidityChart'
import { MoonPhaseCard } from '@/components/weather/MoonPhaseCard'
import { HourlyUvChart } from '@/components/weather/HourlyUvChart'
import { HourlyPrecipChart } from '@/components/weather/HourlyPrecipChart'
import { WeatherSummaryCard } from '@/components/weather/WeatherSummaryCard'
import { BestTimeCard } from '@/components/weather/BestTimeCard'
import { TomorrowCard } from '@/components/weather/TomorrowCard'
import { TabBar } from '@/components/weather/TabBar'
import { MobileNav } from '@/components/weather/MobileNav'
import type { TabKey } from '@/components/weather/TabBar'
import { getNext24Hours } from '@/lib/weather/hourly'
import type { WeatherData } from '@/types/weather'

export function WeatherDisplay({ weatherData, backgroundKey, insights }: {
  weatherData: WeatherData
  backgroundKey: string
  insights: ReactNode
}) {
  const { temperatureUnit } = useWeatherStore()
  const [activeTab, setActiveTab] = useState<TabKey>('today')
  const next24 = getNext24Hours(weatherData)

  return (
    <>
      <WeatherCard
        location={weatherData.location}
        weather={weatherData.current}
        unit={temperatureUnit}
        sunTimes={{ sunrise: weatherData.daily[0]?.sunrise ?? null, sunset: weatherData.daily[0]?.sunset ?? null }}
        timezone={weatherData.timezone}
        backgroundKey={backgroundKey}
      />

      <TabBar active={activeTab} onChange={setActiveTab} />

      <AnimatePresence mode="wait" initial={false}>
        {activeTab === 'today' && (
          <Stagger key="today" className="space-y-4">
            {/* Plain-language answers first, detail after */}
            <StaggerItem className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <WeatherSummaryCard weather={weatherData.current} daily={weatherData.daily} unit={temperatureUnit} />
              <BestTimeCard hours={next24} />
            </StaggerItem>
            <StaggerItem><HourlyChart hours={next24} unit={temperatureUnit} /></StaggerItem>
            <StaggerItem><HourlyConditionStrip hours={next24} unit={temperatureUnit} /></StaggerItem>
            <StaggerItem><HourlyPrecipChart hours={next24} /></StaggerItem>
            <StaggerItem className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <HourlyWindStrip hours={next24} />
              <HourlyHumidityChart hours={next24} />
            </StaggerItem>
            <StaggerItem><HourlyUvChart hours={next24} /></StaggerItem>
          </Stagger>
        )}

        {activeTab === 'week' && (
          <Stagger key="week" className="space-y-4">
            <StaggerItem><ForecastStrip daily={weatherData.daily} unit={temperatureUnit} /></StaggerItem>
            <StaggerItem><WeekSparkline daily={weatherData.daily} unit={temperatureUnit} /></StaggerItem>
            <StaggerItem className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TomorrowCard daily={weatherData.daily} unit={temperatureUnit} />
              <SunriseSunsetCard daily={weatherData.daily} timezone={weatherData.timezone} />
            </StaggerItem>
          </Stagger>
        )}

        {activeTab === 'atmosphere' && (
          <Stagger key="atmosphere">
            <StaggerItem>
              <ExtendedStatsCard weather={weatherData.current} unit={temperatureUnit} daily={weatherData.daily} timezone={weatherData.timezone} />
            </StaggerItem>
          </Stagger>
        )}

        {activeTab === 'insights' && (
          <Stagger key="insights" className="space-y-4">
            <StaggerItem><MoonPhaseCard /></StaggerItem>
            <StaggerItem>{insights}</StaggerItem>
          </Stagger>
        )}
      </AnimatePresence>

      <MobileNav active={activeTab} onChange={setActiveTab} />
    </>
  )
}
