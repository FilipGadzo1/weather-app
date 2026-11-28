/*
 * Pure helpers that decide what the background shows: which painted photo,
 * how it is graded for night, and what the live weather layer on top does.
 */

export type SkyKind = 'clear' | 'partly' | 'overcast' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm'

export interface SkyConfig {
  kind: SkyKind
  isDay: boolean
  /** 0–1: how heavy the rain or snow is. */
  intensity: number
  windSpeed: number // km/h
  windDirection: number // degrees, where the wind comes from
  /** 0–1 strength of the animated aurora (landing page). */
  aurora?: number
}

export function skyKindFor(code: number): SkyKind {
  if (code >= 95) return 'storm'
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow'
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain'
  if (code >= 51 && code <= 57) return 'drizzle'
  if (code === 45 || code === 48) return 'fog'
  if (code === 2) return 'partly'
  if (code <= 1) return 'clear'
  return 'overcast'
}

const INTENSITY: Record<number, number> = {
  51: 0.3, 53: 0.45, 55: 0.6, 56: 0.4, 57: 0.6,
  61: 0.45, 63: 0.7, 65: 1, 66: 0.5, 67: 0.9,
  71: 0.4, 73: 0.7, 75: 1, 77: 0.3,
  80: 0.5, 81: 0.75, 82: 1, 85: 0.6, 86: 1,
  95: 0.9, 96: 1, 99: 1,
}
export const intensityFor = (code: number) => INTENSITY[code] ?? 0

export function skyConfigFor(w: { wmoCode: number; isDay: boolean; windSpeed: number; windDirection: number }): SkyConfig {
  return {
    kind: skyKindFor(w.wmoCode),
    isDay: w.isDay,
    intensity: intensityFor(w.wmoCode),
    windSpeed: w.windSpeed,
    windDirection: w.windDirection,
  }
}

/* ── Photos ───────────────────────────────────────────────────────────── */

export const PHOTO_ASPECT = 1672 / 941
/** Where the painted sun and moon sit, as fractions of the image from the top-left. */
export const PAINTED_SUN = [0.822, 0.149] as const
export const PAINTED_MOON = [0.811, 0.191] as const

export interface Backdrop {
  src: string
  /** CSS filter grading a daytime painting into night. */
  filter: string
  /** Colour wash layered over the photo. */
  tint: string
}

const NIGHT_GRADE = 'brightness(0.58) saturate(0.7) contrast(1.05) hue-rotate(8deg)'
const NIGHT_TINT = 'linear-gradient(180deg, rgba(10,18,52,0.42) 0%, rgba(10,18,48,0.22) 55%, rgba(4,6,20,0.42) 100%)'

export function backdropFor(kind: SkyKind, isDay: boolean): Backdrop {
  const day = (src: string, filter = 'none', tint = 'rgba(4,8,20,0.15)'): Backdrop => ({ src, filter, tint })
  const night = (src: string, filter = NIGHT_GRADE, tint = NIGHT_TINT): Backdrop => ({ src, filter, tint })

  switch (kind) {
    case 'clear':
      return isDay ? day('/backgrounds/bg-sunny') : day('/backgrounds/bg-night', 'none', 'rgba(4,8,20,0.2)')
    case 'partly':
      // At night the moonlit painting stays, and live clouds drift across it.
      return isDay ? day('/backgrounds/bg-cloudy') : day('/backgrounds/bg-night', 'brightness(0.8)', 'rgba(4,8,20,0.25)')
    case 'overcast':
      return isDay ? day('/backgrounds/bg-cloudy', 'saturate(0.8) brightness(0.92)', 'rgba(20,28,45,0.22)') : night('/backgrounds/bg-cloudy')
    case 'fog':
      return isDay
        ? day('/backgrounds/bg-cloudy', 'saturate(0.45) brightness(1.02) contrast(0.85)', 'rgba(150,160,175,0.25)')
        : night('/backgrounds/bg-cloudy', 'brightness(0.52) saturate(0.45) contrast(0.85)')
    case 'drizzle':
    case 'rain':
      return isDay ? day('/backgrounds/bg-rain') : night('/backgrounds/bg-rain')
    case 'storm':
      return isDay
        ? day('/backgrounds/bg-rain', 'brightness(0.72) contrast(1.12) saturate(0.8)', 'rgba(8,10,22,0.3)')
        : night('/backgrounds/bg-rain', 'brightness(0.45) saturate(0.6) contrast(1.12)')
    case 'snow':
      return isDay
        ? day('/backgrounds/bg-snow', 'none', 'rgba(20,30,60,0.12)')
        : night('/backgrounds/bg-snow', 'brightness(0.55) saturate(0.8) hue-rotate(10deg)', 'linear-gradient(180deg, rgba(10,18,52,0.5), rgba(6,10,30,0.4))')
  }
}

/**
 * Maps a point in the photo (fractions from the top-left) to screen UV
 * (0–1 from the bottom-left) under `background-size: cover; background-position: center`.
 */
export function coverPoint(px: number, py: number, viewAspect: number, imgAspect = PHOTO_ASPECT): [number, number] {
  let sx = px
  let sy = py
  if (viewAspect > imgAspect) {
    const visible = imgAspect / viewAspect
    sy = (py - (1 - visible) / 2) / visible
  } else {
    const visible = viewAspect / imgAspect
    sx = (px - (1 - visible) / 2) / visible
  }
  return [sx, 1 - sy]
}

/**
 * Horizontal wind on screen: −1 (blowing left) … 1 (blowing right).
 * Facing north, a westerly (from 270°) blows to the right. Wind along the
 * line of sight still gets a visible sideways component so it reads as wind.
 */
export function screenWind(speedKmh: number, fromDeg: number) {
  const strength = Math.min(1, Math.max(0, (speedKmh - 6) / 44))
  const s = Math.sin((fromDeg * Math.PI) / 180)
  const side = s > 0 ? -1 : 1
  return side * strength * (0.55 + 0.45 * Math.abs(s))
}

/** Gusty enough for wind streaks and blowing leaves. */
export const isWindy = (speedKmh: number) => speedKmh >= 28
