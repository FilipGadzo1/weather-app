'use client'

import { useId, useSyncExternalStore } from 'react'
import { Card } from '@tessera/ui'
import { getMoonPhase, SYNODIC_MONTH, type MoonPhaseInfo } from '@/lib/weather/moon-phase'
import { moonLitPath } from '@/lib/weather/moon-shape'

interface MoonPhaseCardProps {
  date?: Date
}

// Soft darker "seas" (maria) and a few small craters, roughly where they sit on the real moon.
const MARIA: [number, number, number, number][] = [
  [33, 30, 9, 7], [48, 35, 8, 10], [42, 50, 7, 5], [27, 45, 5, 6],
]
const CRATERS: [number, number, number][] = [[36, 58, 2.6], [55, 24, 2], [24, 32, 1.8], [52, 55, 1.6]]

/** The moon as it looks tonight: lit limb plus a true elliptical terminator. */
export function MoonDisc({ ageInDays, size = 88 }: { ageInDays: number; size?: number }) {
  const id = useId().replace(/:/g, '')
  const lit = moonLitPath(ageInDays / SYNODIC_MONTH, 40, 40, 32)

  return (
    <svg viewBox="0 0 80 80" width={size} height={size} className="shrink-0 overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-surface`} cx="42%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#FFFDF4" />
          <stop offset="60%" stopColor="#E9E6D8" />
          <stop offset="100%" stopColor="#C9C5B5" />
        </radialGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="55%" stopColor="#DCE6FF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#DCE6FF" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        {lit && (
          <clipPath id={`${id}-lit`}>
            <path d={lit} />
          </clipPath>
        )}
      </defs>

      {/* Halo, strongest near full moon */}
      {lit && <circle cx="40" cy="40" r="40" fill={`url(#${id}-glow)`} />}
      {/* The unlit side: faint earthshine so the whole disc stays readable */}
      <circle cx="40" cy="40" r="32" fill="#1B2440" />
      <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,0.12)" />
      {lit && (
        <g clipPath={`url(#${id}-lit)`}>
          <circle cx="40" cy="40" r="32" fill={`url(#${id}-surface)`} />
          <g filter={`url(#${id}-soft)`}>
            {MARIA.map(([cx, cy, rx, ry]) => (
              <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx={rx} ry={ry} fill="#A9A493" opacity="0.4" />
            ))}
          </g>
          {CRATERS.map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#B3AE9C" opacity="0.5" stroke="#F6F3E8" strokeOpacity="0.5" strokeWidth="0.5" />
          ))}
        </g>
      )}
    </svg>
  )
}

const ORDER: MoonPhaseInfo['phase'][] = [
  'New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous',
  'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent',
]

function daysUntil(age: number, targetFraction: number) {
  const d = (targetFraction * SYNODIC_MONTH - age + SYNODIC_MONTH) % SYNODIC_MONTH
  return Math.round(d)
}

const subscribeNever = () => () => {}

export function MoonPhaseCard({ date }: MoonPhaseCardProps) {
  // "Tonight" depends on the viewer's clock, so it's only computed in the browser;
  // the server render (and hydration) shows an empty placeholder instead of a wrong moon.
  const inBrowser = useSyncExternalStore(subscribeNever, () => true, () => false)
  const moon: MoonPhaseInfo | null = inBrowser ? getMoonPhase(date ?? new Date()) : null

  const toFull = moon ? daysUntil(moon.ageInDays, 0.5) : 0
  const toNew = moon ? daysUntil(moon.ageInDays, 0) : 0

  return (
    <Card className="glass-card block p-4">
      <h2 className="text-white/75 text-sm font-medium uppercase tracking-wider mb-3">Moon phase</h2>
      {moon ? (
        <div className="flex items-center gap-5">
          <MoonDisc ageInDays={moon.ageInDays} />
          <div className="min-w-0 flex-1">
            <p className="text-white font-semibold text-lg leading-tight">{moon.phase}</p>
            <p className="text-white/70 text-sm mt-0.5">{moon.illumination}% lit</p>
            <p className="text-white/55 text-xs mt-2">
              {toFull === 0 ? 'Full moon tonight' : `Full moon in ${toFull} day${toFull === 1 ? '' : 's'}`}
              <span className="mx-1.5 text-white/30">·</span>
              {toNew === 0 ? 'New moon tonight' : `New moon in ${toNew} day${toNew === 1 ? '' : 's'}`}
            </p>
            {/* Where we are in the cycle */}
            <div className="mt-3 flex gap-1" aria-hidden="true">
              {ORDER.map((p) => (
                <span key={p} className={`h-1 flex-1 rounded-full ${p === moon.phase ? 'bg-white/85' : 'bg-white/15'}`} />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="h-[88px]" />
      )}
    </Card>
  )
}
