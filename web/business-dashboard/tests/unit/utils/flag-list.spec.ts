// @vitest-environment node
import { describe, expect, it } from 'vitest'

describe('flagListIncludes', () => {
  it.each([
    ['comma-separated string', 'BC, BEN ,ULC', 'BEN', true],
    ['space-separated string', 'BC BEN ULC', 'BEN', true],
    ['array', ['BC', 'BEN'], 'BEN', true],
    ['substring of a listed value', 'CBEN,CC', 'BEN', false],
    ['substring in an array', ['BC1234567'], 'BC123', false],
    ['value not listed', 'BC,ULC', 'BEN', false],
    ['flag not set', undefined, 'BEN', false],
    ['non-list flag', true, 'BEN', false],
    ['no value', 'BC,BEN', undefined, false]
  ])('%s', (_, flagValue, value, expected) => {
    expect(flagListIncludes(flagValue, value)).toBe(expected)
  })
})
