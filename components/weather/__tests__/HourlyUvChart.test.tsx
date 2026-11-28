import { render, screen } from '@testing-library/react'
import { HourlyUvChart } from '../HourlyUvChart'
import { makeHours } from '../__fixtures__/hours'

describe('HourlyUvChart', () => {
  it('renders nothing with fewer than 24 hours', () => {
    const { container } = render(<HourlyUvChart hours={makeHours(10, { uvIndex: 5 })} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders nothing when the sun is too weak to matter (night, deep winter)', () => {
    const { container } = render(<HourlyUvChart hours={makeHours(24, (i) => ({ uvIndex: i === 12 ? 0.4 : 0 }))} />)
    expect(container.firstChild).toBeNull()
  })

  it('shows the peak, its band and when it happens', () => {
    render(<HourlyUvChart hours={makeHours(24, (i) => ({ uvIndex: i === 13 ? 7 : 1 }))} />)
    expect(screen.getByText(/Peak 7.0 \(High\) at 1 PM/)).toBeInTheDocument()
    expect(screen.getAllByTestId('bar')).toHaveLength(24)
  })

  it('never draws a bar taller than the chart', () => {
    render(<HourlyUvChart hours={makeHours(24, { uvIndex: 14 })} />)
    for (const f of screen.getAllByTestId('bar-fill')) expect(parseFloat(f.style.height)).toBeLessThanOrEqual(100)
  })
})
