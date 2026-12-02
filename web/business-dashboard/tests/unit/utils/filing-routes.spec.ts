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
    expect(toFilingUrl({ app: 'filings', path: 'T123/notice-of-withdrawal/' }, 'http://filings/', ''))
      .toBe('http://filings/T123/notice-of-withdrawal/')
  })

  it.each<[FilingRouteName, Partial<FilingRouteContext>, FilingRoute]>([
    ['agmExtension', {}, { app: 'filings', path: `${identifier}/agm-extension`, query: { filingId: '0' } }],
    ['agmLocationChange', {}, { app: 'filings', path: `${identifier}/agm-location-chg`, query: { filingId: '0' } }],
    ['agmLocationChange', { isMigrated: true }, { app: 'corps', path: `agm-location-change/${identifier}` }],
    ['amalgamation', {}, { app: 'filings', path: `${identifier}/amalgamation-selection` }],
    [
      'continuationOut',
      { filingId: 55 },
      {
        app: 'filings',
        path: `${identifier}/continuation-out`,
        query: { consentContinuationOutFilingId: '55', filingId: '0' }
      }
    ],
    [
      'correction',
      { filingId: 77 },
      { app: 'edit', path: `${identifier}/correction/`, query: { 'correction-id': '77' } }
    ],
    ['correction', { filingId: 77, isMigrated: true }, { app: 'corps', path: `correction/${identifier}/77` }],
    ['courtOrder', {}, { app: 'filings', path: `${identifier}/court-order`, query: { filingId: '0' } }],
    ['courtOrder', { filingId: 88, isMigrated: true }, { app: 'corps', path: `court-order/${identifier}/88` }],
    ['delayDissolution', {}, { app: 'corps', path: `dissolution/${identifier}/delay` }],
    [
      'limitedRestorationToFull',
      { filingId: 99 },
      { app: 'edit', path: `${identifier}/limitedRestorationToFull`, query: { 'restoration-id': '99' } }
    ],
    [
      'manageReceivers',
      { subType: 'appointReceiver' },
      { app: 'personRoles', path: `manage-receivers/${identifier}/appointReceiver` }
    ],
    [
      'noticeOfWithdrawal',
      { filingId: 12 },
      {
        app: 'filings',
        path: `${identifier}/notice-of-withdrawal/`,
        query: { filingId: '0', filingToBeWithdrawn: '12' }
      }
    ],
    ['restoration', {}, { app: 'create', path: 'restoration-business-name', query: { id: identifier } }],
    ['viewAccess', {}, { app: 'brd', path: `business/${identifier}/viewAccess` }],
    [
      'voluntaryDissolution',
      {},
      { app: 'create', path: 'dissolution-define-dissolution', query: { id: identifier } }
    ],
    ['voluntaryDissolution', { isFirm: true }, { app: 'create', path: 'define-dissolution', query: { id: identifier } }]
  ])('%s route with %o', (name, ctx, expected) => {
    expect(FILING_ROUTES[name]({ identifier, ...ctx })).toEqual(expected)
  })
})
