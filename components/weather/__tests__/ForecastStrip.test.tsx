import { fireEvent, render, screen } from '@testing-library/react'
import { ForecastStrip } from '../ForecastStrip'
import { makeHours } from '../__fixtures__/hours'
import type { DailyForecast } from '@/types/weather'

jest.mock('../WeatherIcon', () => ({ WeatherIcon: () => <span /> }))

const day = (date: string, max: number, min: number, rain = 0): DailyForecast => ({
  date,
  tempMax: max,
  tempMin: min,
  wmoCode: 0,
  precipitationProbability: rain,
  precipitationSum: rain ? 2 : 0,
  sunrise: `${date}T08:00`,
  sunset: `${date}T15:00`,
  hourly: makeHours(24),
})
const week = [day('2026-11-29', 2, -5), day('2026-11-30', 3, 1, 70), day('2026-12-01', 4, 0)]

describe('ForecastStrip', () => {
  it('lists every day with the right weekday, whatever the viewer’s timezone', () => {
    render(<ForecastStrip daily={week} unit="C" />)
    expect(screen.getByText('Today')).toBeInTheDocument()
    expect(screen.getByText('Mon')).toBeInTheDocument()
    expect(screen.getByText('Tue')).toBeInTheDocument()
    expect(screen.getByText('Dec 1')).toBeInTheDocument()
  })

  it('opens a day to show its hours, and closes it again', () => {
    render(<ForecastStrip daily={week} unit="C" />)
    const monday = screen.getByRole('button', { name: /^Monday/ })
    expect(monday).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(monday)
    expect(monday).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('6 PM')).toBeInTheDocument()
    fireEvent.click(monday)
    expect(monday).toHaveAttribute('aria-expanded', 'false')
  })

  it('shows rain amount on wet days', () => {
    render(<ForecastStrip daily={week} unit="C" />)
    expect(screen.getByText('2.0 mm')).toBeInTheDocument()
  })
})
