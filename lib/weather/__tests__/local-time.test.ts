import { cityNow, clockLabel, hourLabel, minutesBetween, weekdayLabel, dateLabel } from '../local-time'

// Open-Meteo returns the city's wall-clock time with no offset, e.g. "2026-11-29T08:18".
// None of these helpers may depend on the timezone of the person viewing the page.

describe('cityNow', () => {
  const instant = new Date('2026-11-29T12:30:00Z')
  it('gives the wall-clock time in the city, not in the viewer’s zone', () => {
    expect(cityNow('Europe/Stockholm', instant)).toBe('2026-11-29T13:30')
    expect(cityNow('Asia/Tokyo', instant)).toBe('2026-11-29T21:30')
    expect(cityNow('America/Los_Angeles', instant)).toBe('2026-11-29T04:30')
  })
  it('rolls the date over correctly', () => {
    expect(cityNow('Pacific/Auckland', instant)).toBe('2026-11-30T01:30')
  })
  it('falls back to UTC for an unknown zone instead of throwing', () => {
    expect(cityNow('Not/AZone', instant)).toBe('2026-11-29T12:30')
  })
})

describe('labels read straight from the string', () => {
  it('formats hours', () => {
    expect(hourLabel('2026-11-29T00:00')).toBe('12 AM')
    expect(hourLabel('2026-11-29T09:00')).toBe('9 AM')
    expect(hourLabel('2026-11-29T12:00')).toBe('12 PM')
    expect(hourLabel('2026-11-29T23:00')).toBe('11 PM')
  })
  it('formats clock times in 12h and 24h', () => {
    expect(clockLabel('2026-11-29T08:18')).toBe('8:18 AM')
    expect(clockLabel('2026-11-29T14:56')).toBe('2:56 PM')
    expect(clockLabel('2026-11-29T08:18', '24h')).toBe('08:18')
    expect(clockLabel(null)).toBe('—')
  })
  it('names the right weekday for a date regardless of the viewer’s zone', () => {
    expect(weekdayLabel('2026-11-29')).toBe('Sun')
    expect(weekdayLabel('2026-11-30')).toBe('Mon')
    expect(dateLabel('2026-12-01')).toBe('Dec 1')
  })
})

describe('minutesBetween', () => {
  it('measures wall-clock differences', () => {
    expect(minutesBetween('2026-11-29T08:18', '2026-11-29T14:56')).toBe(398)
    expect(minutesBetween('2026-11-29T23:00', '2026-11-30T01:00')).toBe(120)
  })
})
