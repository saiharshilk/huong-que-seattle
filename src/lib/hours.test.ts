import { describe, expect, it } from 'vitest'
import { computeOpenStatus } from './hours'
import type { WeeklyHours } from '../content/business'

const TZ = 'America/Los_Angeles'
const hours: WeeklyHours = {
  mon: null,
  tue: [{ open: '10:00', close: '19:00' }],
  wed: [{ open: '10:00', close: '19:00' }],
  thu: [{ open: '10:00', close: '19:00' }],
  fri: [{ open: '10:00', close: '01:00' }],
  sat: [{ open: '10:00', close: '19:00' }],
  sun: [{ open: '10:00', close: '19:00' }],
}

describe('computeOpenStatus', () => {
  it('returns null while hours are TODO', () => {
    expect(computeOpenStatus(null, new Date(), TZ)).toBeNull()
  })
  it('uses Pacific time, not UTC (Tue 10:30 PST = 18:30 UTC)', () => {
    expect(computeOpenStatus(hours, new Date('2026-12-15T18:30:00Z'), TZ)?.isOpen).toBe(true)
    // Tue 09:30 PST
    expect(computeOpenStatus(hours, new Date('2026-12-15T17:30:00Z'), TZ)?.isOpen).toBe(false)
  })
  it('closed all day Monday', () => {
    expect(computeOpenStatus(hours, new Date('2026-12-14T20:00:00Z'), TZ)?.isOpen).toBe(false)
  })
  it('handles spans past midnight (Fri until 1 AM → Sat 00:30 open)', () => {
    // Sat 00:30 PST = Sat 08:30 UTC
    expect(computeOpenStatus(hours, new Date('2026-12-19T08:30:00Z'), TZ)?.isOpen).toBe(true)
    expect(computeOpenStatus(hours, new Date('2026-12-19T09:30:00Z'), TZ)?.isOpen).toBe(false)
  })
  it('handles daylight saving time (Tue 10:30 PDT = 17:30 UTC in July)', () => {
    expect(computeOpenStatus(hours, new Date('2026-07-14T17:30:00Z'), TZ)?.isOpen).toBe(true)
  })
})
