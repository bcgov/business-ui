// @vitest-environment node
import { describe, expect, it } from 'vitest'

describe('isNameRequestError', () => {
  it.each([
    ['response url', { response: { url: 'https://api/api/v2/nameRequests/NR 1234567/validate' } }, true],
    ['request string', { request: 'nameRequests/NR 1234567/validate' }, true],
    ['bootstrap filing fetch', { response: { url: 'https://api/api/v2/businesses/T1234567ab/filings' } }, false],
    ['plain error', new Error('failed'), false],
    ['nothing', undefined, false]
  ])('%s', (_, error, expected) => {
    expect(isNameRequestError(error)).toBe(expected)
  })
})
