import { render, screen } from '@testing-library/react'
import { HourlyHumidityChart, humidityColor, humidityWord } from '../HourlyHumidityChart'
import { makeHours } from '../__fixtures__/hours'

describe('HourlyHumidityChart', () => {
  it('renders nothing with fewer than 24 hours', () => {
    const { container } = render(<HourlyHumidityChart hours={makeHours(10)} />)
    expect(container.firstChild).toBeNull()
  })

  it('draws 24 bars on a 0–100% scale', () => {
    render(<HourlyHumidityChart hours={makeHours(24, (i) => ({ humidity: i === 0 ? 100 : 50 }))} />)
    const fills = screen.getAllByTestId('bar-fill')
    expect(fills).toHaveLength(24)
    expect(fills[0].style.height).toBe('100%')
    expect(fills[1].style.height).toBe('50%')
  })

  it('says what the numbers mean', () => {
    render(<HourlyHumidityChart hours={makeHours(24, (i) => ({ humidity: 70 + i }))} />)
    expect(screen.getByTestId('readout')).toHaveTextContent('Now · 70% · Humid')
    expect(screen.getByText('70–93% next 24h')).toBeInTheDocument()
  })

  it('colours and names the comfort bands', () => {
    expect(humidityColor(25)).toBe('rgba(251,191,36,0.75)')
    expect(humidityWord(25)).toBe('Dry')
    expect(humidityWord(50)).toBe('Comfortable')
    expect(humidityWord(90)).toBe('Very humid')
  })
})
