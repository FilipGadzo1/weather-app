import { render, screen } from '@testing-library/react'
import { resolveIconKey, WeatherIcon } from '../WeatherIcon'

describe('resolveIconKey', () => {
  it('switches clear and cloudy to their night versions after dark', () => {
    expect(resolveIconKey('clear', false)).toBe('clear-night')
    expect(resolveIconKey('cloudy', false)).toBe('cloudy-night')
    expect(resolveIconKey('rain', false)).toBe('rain')
  })
  it('falls back to cloudy for unknown keys', () => {
    expect(resolveIconKey('???', true)).toBe('cloudy')
  })
})

describe('WeatherIcon', () => {
  it('has an accessible label and animates only when large', () => {
    const { rerender } = render(<WeatherIcon iconKey="storm" size={88} />)
    expect(screen.getByRole('img', { name: 'Thunderstorm' })).toHaveClass('wi-anim')
    rerender(<WeatherIcon iconKey="storm" size={20} />)
    expect(screen.getByRole('img', { name: 'Thunderstorm' })).not.toHaveClass('wi-anim')
  })
  it('gives each instance its own gradient ids', () => {
    const { container } = render(<><WeatherIcon iconKey="clear" /><WeatherIcon iconKey="clear" /></>)
    const ids = [...container.querySelectorAll('radialGradient')].map((g) => g.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
