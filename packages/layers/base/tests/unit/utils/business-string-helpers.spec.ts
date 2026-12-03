// @vitest-environment node
import { describe, expect, it } from 'vitest'

describe('isTempRegIdentifier', () => {
  it.each([
    ['Tabc12XyZ9', true],
    ['TMYHLpcaq7', true],
    ['TMY0000008', false],
    ['BC1234567', false],
    ['T123', false],
    ['', false]
  ])('%s -> %s', (identifier, expected) => {
    expect(isTempRegIdentifier(identifier)).toBe(expected)
  })
})
