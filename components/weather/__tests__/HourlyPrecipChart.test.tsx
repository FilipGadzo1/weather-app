import { render, screen } from '@testing-library/react'
import { HourlyPrecipChart } from '../HourlyPrecipChart'
import { makeHours } from '../__fixtures__/hours'

describe('HourlyPrecipChart', () => {
  it('renders nothing with fewer than 24 hours', () => {
    const { container } = render(<HourlyPrecipChart hours={makeHours(10, { precipitationAmount: 1 })} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders nothing on a dry day', () => {
    const { container } = render(<HourlyPrecipChart hours={makeHours(24)} />)
    expect(container.firstChild).toBeNull()
  })

  it('totals the rain and says when it’s heaviest', () => {
    render(
      <HourlyPrecipChart
        hours={makeHours(24, (i) => ({ precipitationAmount: i === 15 ? 2 : i < 4 ? 0.5 : 0, precipitationProbability: 60 }))}
      />,
    )
    expect(screen.getByText(/4.0 mm total · heaviest at 3 PM/)).toBeInTheDocument()
    expect(screen.getByTestId('readout')).toHaveTextContent('Now · 0.5 mm · 60% chance')
    expect(screen.getAllByTestId('bar')).toHaveLength(24)
  })
})
