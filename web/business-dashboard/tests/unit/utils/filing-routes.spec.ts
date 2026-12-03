// @vitest-environment node
import { describe, expect, it } from 'vitest'

const identifier = 'BC1234567'

describe('filing routes', () => {
  it('address change: firms use the change of registration, others the address change', () => {
    expect(getAddressChangeRoute('FM1234567', true)).toEqual({ app: 'edit', path: 'FM1234567/change' })
    expect(getAddressChangeRoute(identifier, false)).toEqual({
      app: 'filings', path: `${identifier}/standalone-addresses`, query: { filingId: '0' }
    })
  })

  it.each([
    ['firm', true, false, { app: 'edit', path: `${identifier}/change` }],
    ['firm, even when migrated', true, true, { app: 'edit', path: `${identifier}/change` }],
    ['migrated', false, true, { app: 'personRoles', path: `manage-directors/${identifier}` }],
    [
      'not migrated',
      false,
      false,
      { app: 'filings', path: `${identifier}/standalone-directors`, query: { filingId: '0' } }
    ]
  ])('party change: %s', (_case, isFirm, isMigrated, expected) => {
    expect(getPartyChangeRoute(identifier, isFirm, isMigrated)).toEqual(expected)
  })

  it('builds the url with the account, business and route parameters', () => {
    const route = getAddressChangeRoute(identifier, false)

    expect(toFilingUrl(route, 'http://filings/', identifier, 123))
      .toBe(`http://filings/${identifier}/standalone-addresses?accountid=123&businessid=${identifier}&filingId=0`)
    expect(toFilingUrl({ app: 'edit', path: `${identifier}/change` }, 'http://edit/', identifier))
      .toBe(`http://edit/${identifier}/change?businessid=${identifier}`)
  })
})
