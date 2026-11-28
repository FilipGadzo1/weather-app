import { render, screen } from '@testing-library/react'
import { HourlyConditionStrip } from '../HourlyConditionStrip'
import { makeHours } from '../__fixtures__/hours'

jest.mock('../WeatherIcon', () => ({
  WeatherIcon: () => <div data-testid="weather-icon" />,
}))

describe('HourlyConditionStrip', () => {
  it('renders nothing without hours', () => {
    const { container } = render(<HourlyConditionStrip hours={[]} unit="C" />)
    expect(container.firstChild).toBeNull()
  })

  it('shows up to 24 hours', () => {
    render(<HourlyConditionStrip hours={makeHours(30)} unit="C" />)
    expect(screen.getAllByTestId('weather-icon')).toHaveLength(24)
  })

  it('labels hours in the city’s local time, starting with Now', () => {
    render(<HourlyConditionStrip hours={makeHours(4, {}, 22)} unit="C" />)
    expect(screen.getAllByTestId('hour-label').map((l) => l.textContent)).toEqual(['Now', '11 PM', '12 AM', '1 AM'])
  })

  it('shows each hour’s temperature in the chosen unit and its rain chance', () => {
    render(<HourlyConditionStrip hours={makeHours(1, { temperature: 20, precipitationProbability: 40 })} unit="F" />)
    expect(screen.getByText('68°')).toBeInTheDocument()
    expect(screen.getByText('40%')).toBeInTheDocument()
  })
})
