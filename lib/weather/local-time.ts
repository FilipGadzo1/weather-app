/*
 * City-local time helpers.
 *
 * Open-Meteo (with timezone=auto) returns every time as the CITY's wall clock
 * with no offset: "2026-11-29T08:18". Passing that to `new Date()` parses it in
 * the VIEWER's timezone (or the server's), which shifts everything for any
 * city in another zone. So these helpers read the digits straight from the
 * string, and compute "now" as the city's wall clock.
 */

const pad = (n: number) => String(n).padStart(2, '0')

/** The current wall-clock time in `timezone`, as "YYYY-MM-DDTHH:mm". */
export function cityNow(timezone: string, now: Date = new Date()): string {
  let parts: Intl.DateTimeFormatPart[]
  try {
    parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now)
  } catch {
    return now.toISOString().slice(0, 16)
  }
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00'
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`
}

function parts(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(iso)
  if (!m) return null
  return { y: +m[1], mo: +m[2], d: +m[3], h: +(m[4] ?? 0), mi: +(m[5] ?? 0) }
}

/** Milliseconds for a wall-clock string, only meaningful for differences between such strings. */
export function wallClockMs(iso: string): number {
  const p = parts(iso)
  return p ? Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi) : NaN
}

export const minutesBetween = (a: string, b: string) => Math.round((wallClockMs(b) - wallClockMs(a)) / 60000)

/** "9 AM", "12 PM". */
export function hourLabel(iso: string): string {
  const p = parts(iso)
  if (!p) return ''
  const h12 = p.h % 12 === 0 ? 12 : p.h % 12
  return `${h12} ${p.h < 12 ? 'AM' : 'PM'}`
}

/** "8:18 AM" (12h) or "08:18" (24h). */
export function clockLabel(iso: string | null | undefined, style: '12h' | '24h' = '12h'): string {
  const p = iso ? parts(iso) : null
  if (!p || !iso?.includes('T')) return '—'
  if (style === '24h') return `${pad(p.h)}:${pad(p.mi)}`
  const h12 = p.h % 12 === 0 ? 12 : p.h % 12
  return `${h12}:${pad(p.mi)} ${p.h < 12 ? 'AM' : 'PM'}`
}

function utcDate(date: string) {
  const p = parts(date)
  return p ? new Date(Date.UTC(p.y, p.mo - 1, p.d, 12)) : new Date(NaN)
}

/** "Sun" for "2026-11-29". */
export const weekdayLabel = (date: string, style: 'short' | 'long' = 'short') =>
  utcDate(date).toLocaleDateString('en-US', { weekday: style, timeZone: 'UTC' })

/** "Dec 1" for "2026-12-01". */
export const dateLabel = (date: string) =>
  utcDate(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
