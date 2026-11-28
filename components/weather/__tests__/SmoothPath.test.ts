import { smoothPath } from '../charts/smooth-path'

describe('smoothPath', () => {
  it('passes through every point', () => {
    const d = smoothPath([[0, 10], [10, 0], [20, 10]])
    expect(d.startsWith('M 0 10')).toBe(true)
    expect(d).toContain(' 10 0 C')
    expect(d.endsWith(' 20 10')).toBe(true)
  })

  it('never overshoots: a plateau next to a step does not bulge past the data', () => {
    const d = smoothPath([[0, 5], [10, 5], [20, 5], [30, 0]])
    const ys = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[2]))
    expect(Math.max(...ys)).toBeLessThanOrEqual(5)
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0)
  })
})
