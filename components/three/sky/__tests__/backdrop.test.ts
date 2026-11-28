import { backdropFor, coverPoint, intensityFor, isWindy, PHOTO_ASPECT, screenWind, skyKindFor, type SkyKind } from '../backdrop'

describe('skyKindFor', () => {
  it.each<[number, SkyKind]>([
    [0, 'clear'], [1, 'clear'], [2, 'partly'], [3, 'overcast'],
    [45, 'fog'], [48, 'fog'], [53, 'drizzle'], [63, 'rain'], [66, 'rain'],
    [80, 'rain'], [82, 'rain'], [71, 'snow'], [77, 'snow'], [85, 'snow'], [86, 'snow'],
    [95, 'storm'], [99, 'storm'],
  ])('maps WMO %i to %s', (code, kind) => expect(skyKindFor(code)).toBe(kind))
})

describe('intensityFor', () => {
  it('grows with the code within a family', () => {
    expect(intensityFor(65)).toBeGreaterThan(intensityFor(61))
    expect(intensityFor(75)).toBeGreaterThan(intensityFor(71))
    expect(intensityFor(0)).toBe(0)
  })
})

describe('backdropFor', () => {
  it('uses the sunny painting by day and the moonlit one at night when clear', () => {
    expect(backdropFor('clear', true).src).toContain('bg-sunny')
    expect(backdropFor('clear', false).src).toContain('bg-night')
  })
  it('never shows an ungraded daytime painting at night', () => {
    for (const kind of ['overcast', 'fog', 'drizzle', 'rain', 'storm', 'snow'] as SkyKind[]) {
      const brightness = Number(/brightness\(([\d.]+)\)/.exec(backdropFor(kind, false).filter)?.[1])
      expect(brightness).toBeLessThan(0.65)
    }
  })
  it('matches the painting to the weather', () => {
    expect(backdropFor('rain', true).src).toContain('bg-rain')
    expect(backdropFor('storm', true).src).toContain('bg-rain')
    expect(backdropFor('snow', true).src).toContain('bg-snow')
    expect(backdropFor('fog', true).src).toContain('bg-cloudy')
  })
})

describe('coverPoint', () => {
  it('is the identity when the screen matches the photo', () => {
    const [u, v] = coverPoint(0.25, 0.25, PHOTO_ASPECT)
    expect(u).toBeCloseTo(0.25)
    expect(v).toBeCloseTo(0.75)
  })
  it('crops the sides on a tall phone screen, pushing off-centre points outward', () => {
    const [u] = coverPoint(0.8, 0.2, 9 / 19.5)
    expect(u).toBeGreaterThan(1)
  })
  it('crops top and bottom on an ultra-wide screen', () => {
    const [, v] = coverPoint(0.5, 0.2, 3)
    expect(v).toBeGreaterThan(0.8)
  })
})

describe('screenWind', () => {
  it('blows a westerly to the right and an easterly to the left', () => {
    expect(screenWind(40, 270)).toBeGreaterThan(0)
    expect(screenWind(40, 90)).toBeLessThan(0)
  })
  it('is calm in light air and capped in a gale', () => {
    expect(screenWind(5, 270)).toBe(0)
    expect(Math.abs(screenWind(150, 270))).toBeLessThanOrEqual(1)
  })
  it('still shows head-on wind sideways', () => {
    expect(Math.abs(screenWind(40, 0))).toBeGreaterThan(0.3)
  })
  it('only counts as windy from a fresh breeze up', () => {
    expect(isWindy(15)).toBe(false)
    expect(isWindy(35)).toBe(true)
  })
})
