// @vitest-environment node
import { describe, expect, it } from 'vitest'

describe('getBackoffInterval', () => {
  it.each([
    [0, 1000],
    [9999, 1000],
    [10000, 10000],
    [59999, 10000],
    [60000, 60000],
    [1799999, 60000],
    [1800000, 3600000]
  ])('%i ms elapsed -> %i ms', (elapsed, expected) => {
    expect(getBackoffInterval(elapsed)).toBe(expected)
  })
})
