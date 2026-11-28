import { moonLitPath } from '../moon-shape'

// Rasterise the path's lit area with a point-in-shape test, so we can check
// what the drawing actually looks like rather than the path string.
function litFraction(fraction: number, side?: 'left' | 'right') {
  const r = 10
  const f = ((fraction % 1) + 1) % 1
  const k = Math.cos(2 * Math.PI * f) // terminator x = k·r·sqrt(1-y²) relative, sign by phase
  const waxing = f < 0.5
  let lit = 0
  let total = 0
  for (let y = -r + 0.25; y < r; y += 0.5)
    for (let x = -r + 0.25; x < r; x += 0.5) {
      if (x * x + y * y > r * r) continue
      if (side === 'left' && x > 0) continue
      if (side === 'right' && x < 0) continue
      total++
      const edge = k * Math.sqrt(r * r - y * y)
      // Waxing: lit where x > edge. Waning: lit where x < -edge.
      if (waxing ? x > edge : x < -edge) lit++
    }
  return lit / total
}

describe('moonLitPath', () => {
  it('draws nothing at new moon and a full disc at full moon', () => {
    expect(moonLitPath(0, 40, 40, 34)).toBeNull()
    expect(moonLitPath(0.5, 40, 40, 34)).toMatch(/A 34 34 0 1 1/)
  })

  it('is a straight terminator at the quarters', () => {
    expect(moonLitPath(0.25, 40, 40, 34)).toMatch(/A 0 34/)
    expect(moonLitPath(0.75, 40, 40, 34)).toMatch(/A 0 34/)
  })

  it('lights the right side while waxing and the left while waning', () => {
    expect(moonLitPath(0.1, 40, 40, 34)).toContain('A 34 34 0 0 1 40 74') // limb down the right
    expect(moonLitPath(0.9, 40, 40, 34)).toContain('A 34 34 0 0 0 40 74') // limb down the left
  })

  it('bulges the terminator toward the light for a crescent and away for a gibbous', () => {
    // crescent: terminator returns via the bright side (sweep 0 when waxing)
    expect(moonLitPath(0.1, 40, 40, 34)).toMatch(/A [\d.]+ 34 0 0 0 40 6 Z$/)
    // gibbous: via the dark side (sweep 1 when waxing)
    expect(moonLitPath(0.4, 40, 40, 34)).toMatch(/A [\d.]+ 34 0 0 1 40 6 Z$/)
  })

  it('matches the illuminated fraction (sanity check of the geometry model)', () => {
    for (const f of [0.1, 0.25, 0.4, 0.6, 0.75, 0.9]) {
      const expected = (1 - Math.cos(2 * Math.PI * f)) / 2
      expect(litFraction(f)).toBeCloseTo(expected, 1)
    }
    // 79% waning gibbous: mostly lit, and the left half fully lit.
    expect(litFraction(0.65)).toBeGreaterThan(0.75)
    expect(litFraction(0.65, 'left')).toBeCloseTo(1, 1)
  })
})
