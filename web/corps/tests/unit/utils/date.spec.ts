import { describe, expect, it } from 'vitest'

describe('toPacificDateStr', () => {
  it.each([
    ['2019-10-30T05:00:00.000000+00:00', '2019-10-29'], // previous day in Pacific time
    ['2019-10-30T07:00:00.000000+00:00', '2019-10-30'], // midnight PDT
    ['2019-12-30T07:00:00.000000+00:00', '2019-12-29'], // 11pm PST
    ['not a date', undefined],
    [undefined, undefined]
  ])('should convert %s to %s', (dateTime, expected) => {
    expect(toPacificDateStr(dateTime as ApiDateTimeUtc | undefined)).toBe(expected)
  })
})
