import { fireEvent, render, screen } from '@testing-library/react'
import { HourlyChart } from '../HourlyChart'
import { makeHours } from '../__fixtures__/hours'

describe('HourlyChart', () => {
  const hours = makeHours(24, (i) => ({
    temperature: i === 14 ? 6 : i === 5 ? -4 : 1,
    apparentTemperature: -2,
    precipitationProbability: i === 3 ? 30 : 0,
  }))

  it('summarises the high and low with their local times', () => {
    render(<HourlyChart hours={hours} unit="C" />)
    expect(screen.getByText('High 6° at 2 PM · Low -4° at 5 AM')).toBeInTheDocument()
  })

  it('reads out the current hour without needing a hover', () => {
    render(<HourlyChart hours={hours} unit="C" />)
    expect(screen.getByTestId('readout')).toHaveTextContent('Now · 1° feels -2° 0% rain')
  })

  it('moves the readout with the arrow keys', () => {
    render(<HourlyChart hours={hours} unit="C" />)
    const chart = screen.getByRole('img', { name: /Temperature for the next 24 hours/ })
    for (let k = 0; k < 3; k++) fireEvent.keyDown(chart, { key: 'ArrowRight' })
    expect(screen.getByTestId('readout')).toHaveTextContent('3 AM · 1° feels -2° 30% rain')
  })

  it('marks freezing when the range crosses it', () => {
    render(<HourlyChart hours={hours} unit="C" />)
    expect(screen.getByText('Freezing (0°)')).toBeInTheDocument()
  })

  it('leaves out the rain legend on a dry day', () => {
    render(<HourlyChart hours={makeHours(24)} unit="C" />)
    expect(screen.queryByText('Chance of rain')).not.toBeInTheDocument()
  })
})
