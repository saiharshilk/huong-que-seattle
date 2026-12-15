import type { DayKey, OpenSpan, WeeklyHours } from '../content/business'

export const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
const WEEKDAY_TO_KEY: Record<string, DayKey> = {
  Mon: 'mon', Tue: 'tue', Wed: 'wed', Thu: 'thu', Fri: 'fri', Sat: 'sat', Sun: 'sun',
}

/** Day key + minutes since midnight for `now` in the given IANA time zone. */
export function zonedNow(now: Date, timeZone: string): { day: DayKey; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const hour = Number(get('hour')) % 24
  return { day: WEEKDAY_TO_KEY[get('weekday')], minutes: hour * 60 + Number(get('minute')) }
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function spanCovers(span: OpenSpan, minutes: number, offsetDay: 0 | 1): boolean {
  const open = toMin(span.open)
  let close = toMin(span.close)
  if (close <= open) close += 24 * 60 // closes after midnight
  const t = minutes + offsetDay * 24 * 60
  return t >= open && t < close
}

export type OpenStatus = { isOpen: boolean }

/**
 * Returns null when hours are unknown (TODO) — callers must then hide the badge.
 * Handles spans that run past midnight.
 */
export function computeOpenStatus(
  hours: WeeklyHours | null,
  now: Date,
  timeZone: string,
): OpenStatus | null {
  if (!hours) return null
  const { day, minutes } = zonedNow(now, timeZone)
  const idx = DAY_ORDER.indexOf(day)
  const prev = DAY_ORDER[(idx + 6) % 7]
  const today = hours[day] ?? []
  const yesterday = hours[prev] ?? []
  const open =
    today.some((s) => spanCovers(s, minutes, 0)) ||
    yesterday.some((s) => toMin(s.close) <= toMin(s.open) && spanCovers(s, minutes, 1))
  return { isOpen: open }
}

/** "10:00" → "10 AM", "19:30" → "7:30 PM" */
export function formatTime(hhmm: string, lang: 'en' | 'vi'): string {
  const [h, m] = hhmm.split(':').map(Number)
  if (lang === 'vi') return `${h}:${String(m).padStart(2, '0')}`
  const suffix = h >= 12 && h < 24 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m ? `${h12}:${String(m).padStart(2, '0')} ${suffix}` : `${h12} ${suffix}`
}
