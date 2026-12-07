// @vitest-environment node
import { describe, expect, it } from 'vitest'

// 11:00 am Pacific, June 15
const now = new Date('2026-06-15T18:00:00Z')

describe('getNrExpiryDays', () => {
  it.each([
    ['later today', '2026-06-16T06:59:00+00:00', 0],
    ['tomorrow', '2026-06-17T06:59:00+00:00', 1],
    ['in ten days', '2026-06-26T06:59:00+00:00', 10],
    ['yesterday', '2026-06-15T06:59:00+00:00', undefined],
    ['unusable date', 'not a date', undefined],
    ['no date', undefined, undefined]
  ])('%s', (_case, expirationDate, expected) => {
    expect(getNrExpiryDays(expirationDate, now)).toBe(expected)
  })
})
