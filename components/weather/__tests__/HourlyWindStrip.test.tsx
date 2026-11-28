import { fireEvent, render, screen } from '@testing-library/react'
import { HourlyWindStrip } from '../HourlyWindStrip'
import { makeHours } from '../__fixtures__/hours'

describe('HourlyWindStrip', () => {
  it('renders nothing with fewer than 12 hours', () => {
    const { container } = render(<HourlyWindStrip hours={makeHours(5)} />)
    expect(container.firstChild).toBeNull()
  })

  it('draws one bar per hour, up to 24', () => {
    render(<HourlyWindStrip hours={makeHours(30)} />)
    expect(screen.getAllByTestId('bar')).toHaveLength(24)
  })

  it('labels the axis with the city’s local times, starting at Now', () => {
    render(<HourlyWindStrip hours={makeHours(24)} />)
    expect(screen.getAllByTestId('time-label').map((l) => l.textContent)).toEqual(['Now', '6 AM', '12 PM', '6 PM'])
  })

  it('reads out speed and where the wind comes from, and summarises the peak', () => {
    render(<HourlyWindStrip hours={makeHours(24, (i) => ({ windSpeed: i === 5 ? 42 : 10 }))} />)
    expect(screen.getByTestId('readout')).toHaveTextContent('Now · 10 km/h from W')
    expect(screen.getByText(/Strongest 42 km\/h at 5 AM/)).toBeInTheDocument()
  })

  it('steps through the hours with the arrow keys', () => {
    render(<HourlyWindStrip hours={makeHours(24, (i) => ({ windSpeed: i * 2 }))} />)
    const chart = screen.getByRole('group')
    fireEvent.keyDown(chart, { key: 'ArrowRight' })
    fireEvent.keyDown(chart, { key: 'ArrowRight' })
    expect(screen.getByTestId('readout')).toHaveTextContent('2 AM · 4 km/h')
  })
})
