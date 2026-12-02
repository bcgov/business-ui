// @vitest-environment node
import { describe, expect, it } from 'vitest'

const now = new Date('2026-06-15T19:00:00Z')
const consent = (type: string, expiry?: string) => ({ data: { [type]: { expiry } } }) as unknown as BusinessLedgerItem

describe('hasActiveConsent', () => {
  it.each([
    ['expires later', [consent('consentContinuationOut', '2026-12-01T08:00:00+00:00')], true],
    ['expired', [consent('consentContinuationOut', '2026-01-01T08:00:00+00:00')], false],
    ['consent of the other type', [consent('consentAmalgamationOut', '2026-12-01T08:00:00+00:00')], false],
    ['no consent filings', [{ data: {} } as BusinessLedgerItem, {} as BusinessLedgerItem], false],
    [
      'latest consent expired, an older one would not have',
      [
        consent('consentContinuationOut', '2026-01-01T08:00:00+00:00'),
        consent('consentContinuationOut', '2026-12-01T08:00:00+00:00')
      ],
      false
    ]
  ])('%s', (_case, filings, expected) => {
    expect(hasActiveConsent(filings, 'consentContinuationOut', now)).toBe(expected)
  })
})
