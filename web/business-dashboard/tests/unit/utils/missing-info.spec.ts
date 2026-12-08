// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { missingInfoWarning as missingInfo } from '../test-utils'

describe('hasMissingInfoOutsideReviewTodo', () => {
  it.each([
    ['no warnings', [], false],
    ['other warning types', [{ code: '', message: '', warningType: ApiWarningType.NOT_IN_GOOD_STANDING }], false],
    ['office address warning', [missingInfo({ officeType: 'registeredOffice' as OfficeType })], false],
    ['director address warning', [missingInfo({ partyId: 12 })], false],
    ['warning without data', [missingInfo()], true],
    ['covered and uncovered warnings', [missingInfo({ partyId: 12 }), missingInfo({})], true]
  ])('%s', (_case, warnings, expected) => {
    expect(hasMissingInfoOutsideReviewTodo(warnings)).toBe(expected)
  })

  it('handles missing warnings', () => {
    expect(hasMissingInfoOutsideReviewTodo(undefined)).toBe(false)
  })
})
