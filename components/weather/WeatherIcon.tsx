'use client'

import { useId } from 'react'

interface WeatherIconProps {
  iconKey: string
  size?: number
  className?: string
  isDay?: boolean
  /** Animate the icon. Defaults to on for large icons, off for small strip icons. */
  animated?: boolean
}

type Resolved = 'clear' | 'clear-night' | 'cloudy' | 'cloudy-night' | 'fog' | 'rain' | 'snow' | 'storm'

const LABELS: Record<Resolved, string> = {
  clear: 'Clear',
  'clear-night': 'Clear night',
  cloudy: 'Cloudy',
  'cloudy-night': 'Cloudy night',
  fog: 'Fog',
  rain: 'Rain',
  snow: 'Snow',
  storm: 'Thunderstorm',
}

export function resolveIconKey(iconKey: string, isDay: boolean): Resolved {
  const key = (iconKey in LABELS ? iconKey : 'cloudy') as Resolved
  if (!isDay) {
    if (key === 'clear') return 'clear-night'
    if (key === 'cloudy') return 'cloudy-night'
  }
  return key
}

/*
 * Hand-drawn SVG weather icons on a 64×64 grid. Motion is pure CSS (see the
 * `.wi-*` rules in globals.css), runs on the compositor, and switches off
 * under prefers-reduced-motion.
 */

function Sun({ id }: { id: string }) {
  return (
    <g>
      <circle cx="32" cy="32" r="20" fill={`url(#${id}-glow)`} className="wi-pulse" />
      <g className="wi-spin" stroke="#FFC542" strokeWidth="3.2" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4
          const r1 = 17
          const r2 = 23
          return (
            <line
              key={i}
              x1={32 + Math.cos(a) * r1}
              y1={32 + Math.sin(a) * r1}
              x2={32 + Math.cos(a) * r2}
              y2={32 + Math.sin(a) * r2}
            />
          )
        })}
      </g>
      <circle cx="32" cy="32" r="12" fill={`url(#${id}-sun)`} />
    </g>
  )
}

function Moon({ id }: { id: string }) {
  return (
    <g>
      <circle cx="32" cy="32" r="22" fill={`url(#${id}-moonglow)`} className="wi-pulse" />
      <mask id={`${id}-crescent`}>
        <rect width="64" height="64" fill="#fff" />
        <circle cx="40" cy="25" r="13" fill="#000" />
      </mask>
      <circle cx="30" cy="33" r="15" fill={`url(#${id}-moon)`} mask={`url(#${id}-crescent)`} />
      <path className="wi-twinkle" d="M50 12l1.2 2.8 2.8 1.2-2.8 1.2L50 20l-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#fff" />
      <path className="wi-twinkle wi-delay" d="M14 18l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" fill="#fff" />
    </g>
  )
}

function Cloud({ id, dark = false }: { id: string; dark?: boolean }) {
  return (
    <g fill={`url(#${id}-${dark ? 'cloud-dark' : 'cloud'})`}>
      <circle cx="21" cy="38" r="9" />
      <circle cx="32" cy="29" r="12.5" />
      <circle cx="44" cy="36" r="10" />
      <rect x="21" y="35" width="23" height="12" />
    </g>
  )
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-sun`} cx="40%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#FFF4B0" />
        <stop offset="55%" stopColor="#FFD03F" />
        <stop offset="100%" stopColor="#FF9F1C" />
      </radialGradient>
      <radialGradient id={`${id}-glow`}>
        <stop offset="40%" stopColor="#FFC542" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#FFC542" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-moon`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFDF2" />
        <stop offset="100%" stopColor="#C9C6F2" />
      </linearGradient>
      <radialGradient id={`${id}-moonglow`}>
        <stop offset="35%" stopColor="#B8C4FF" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#B8C4FF" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-cloud`} gradientUnits="userSpaceOnUse" x1="0" y1="17" x2="0" y2="47">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#CBD6EA" />
      </linearGradient>
      <linearGradient id={`${id}-cloud-dark`} gradientUnits="userSpaceOnUse" x1="0" y1="17" x2="0" y2="47">
        <stop offset="0%" stopColor="#C2CCDD" />
        <stop offset="100%" stopColor="#7B879E" />
      </linearGradient>
    </defs>
  )
}

function Glyph({ kind, id }: { kind: Resolved; id: string }) {
  switch (kind) {
    case 'clear':
      return <Sun id={id} />
    case 'clear-night':
      return <Moon id={id} />
    case 'cloudy':
    case 'cloudy-night':
      return (
        <>
          <g transform="translate(-1.96 -1.96) scale(0.78)">
            {kind === 'cloudy' ? <Sun id={id} /> : <Moon id={id} />}
          </g>
          <g transform="translate(4 4)">
            <g className="wi-drift">
              <Cloud id={id} />
            </g>
          </g>
        </>
      )
    case 'fog':
      return (
        <>
          <g transform="translate(0 -6)" opacity="0.85">
            <Cloud id={id} />
          </g>
          <g stroke="#DCE3EF" strokeWidth="3.2" strokeLinecap="round">
            <line className="wi-slide" x1="14" y1="47" x2="44" y2="47" />
            <line className="wi-slide wi-delay" x1="22" y1="54" x2="52" y2="54" />
          </g>
        </>
      )
    case 'rain':
    case 'storm':
      return (
        <>
          <g stroke="#7CC4FF" strokeWidth="2.8" strokeLinecap="round">
            {[22, 32, 42].map((x, i) => (
              <line key={x} className={`wi-drop wi-d${i}`} x1={x} y1="46" x2={x - 2.5} y2="53" />
            ))}
          </g>
          <g transform="translate(0 -7)">
            <Cloud id={id} dark={kind === 'storm'} />
          </g>
          {kind === 'storm' && (
            <path className="wi-flash" d="M34 34l-7 12h6l-3 10 10-14h-6l4-8z" fill="#FFD447" stroke="#FFB300" strokeWidth="1" strokeLinejoin="round" />
          )}
        </>
      )
    case 'snow':
      return (
        <>
          <g>
            {[22, 32, 42].map((x, i) => (
              <g key={x} className={`wi-flake wi-d${i}`} stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round">
                <line x1={x} y1="45.5" x2={x} y2="52.5" />
                <line x1={x - 3} y1="47.2" x2={x + 3} y2="50.8" />
                <line x1={x - 3} y1="50.8" x2={x + 3} y2="47.2" />
              </g>
            ))}
          </g>
          <g transform="translate(0 -7)">
            <Cloud id={id} />
          </g>
        </>
      )
  }
}

export function WeatherIcon({ iconKey, size = 48, className = '', isDay = true, animated }: WeatherIconProps) {
  const kind = resolveIconKey(iconKey, isDay)
  const id = useId().replace(/:/g, '')
  const animate = animated ?? size >= 40

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role="img"
      aria-label={LABELS[kind]}
      className={`inline-block shrink-0 overflow-visible ${animate ? 'wi-anim' : ''} ${className}`}
    >
      <Defs id={id} />
      <Glyph kind={kind} id={id} />
    </svg>
  )
}
