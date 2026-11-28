/**
 * SVG path for the lit part of the moon, as seen from the northern hemisphere
 * (waxing = lit on the right).
 *
 * The lit area is bounded by the bright limb (a half circle) and the
 * terminator, which is a half ellipse with horizontal radius r·|cos(2π·f)|:
 * it bulges toward the bright side for a crescent and away from it for a
 * gibbous moon, and is a straight line at the quarters.
 *
 * `fraction` is the moon's age as a fraction of the synodic month (0 = new, 0.5 = full).
 */
export function moonLitPath(fraction: number, cx: number, cy: number, r: number): string | null {
  const f = ((fraction % 1) + 1) % 1
  const illuminated = (1 - Math.cos(2 * Math.PI * f)) / 2
  if (illuminated < 0.005) return null // new moon: nothing lit
  const top = `${cx} ${cy - r}`
  const bottom = `${cx} ${cy + r}`
  if (illuminated > 0.995) return `M ${top} A ${r} ${r} 0 1 1 ${bottom} A ${r} ${r} 0 1 1 ${top} Z`

  const waxing = f < 0.5
  const crescent = illuminated < 0.5
  const rx = Math.abs(Math.cos(2 * Math.PI * f)) * r
  // SVG sweep 1 = clockwise on screen. The limb goes down the bright side; the
  // terminator comes back up, on the bright side for a crescent, the dark side for a gibbous.
  const limbSweep = waxing ? 1 : 0
  const terminatorSweep = waxing === crescent ? 0 : 1
  const n = (v: number) => Math.round(v * 100) / 100
  return `M ${top} A ${r} ${r} 0 0 ${limbSweep} ${bottom} A ${n(rx)} ${r} 0 0 ${terminatorSweep} ${top} Z`
}
