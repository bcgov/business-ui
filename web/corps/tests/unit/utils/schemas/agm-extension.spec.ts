import { describe, expect, it } from 'vitest'

describe('getAgmExtensionSchema', () => {
  it('provides defaults for a new filing', () => {
    expect(getAgmExtensionSchema().parse({})).toEqual({
      isFirstAgm: null,
      year: '',
      prevAgmDate: '',
      isPrevExtension: null,
      prevExpiryDate: '',
      authorization: {
        isAuthorized: false,
        completingParty: ''
      },
      folio: { folioNumber: '' }
    })
  })
})

describe('getAgmExtensionYearRange', () => {
  it('uses the incorporation year through the current year', () => {
    expect(getAgmExtensionYearRange('2022-05-01', '2026-12-10')).toEqual({
      currentYear: 2026,
      foundingYear: 2022,
      minYear: 2022,
      maxYear: 2026
    })
  })

  it('uses the default founding year when the incorporation date is unavailable', () => {
    expect(getAgmExtensionYearRange(undefined, '2026-12-10')).toEqual({
      currentYear: 2026,
      foundingYear: 2024,
      minYear: 2024,
      maxYear: 2026
    })
  })
})

describe('getAgmExtensionValidationSchema', () => {
  const foundingDate = '2020-01-01'
  const currentDate = '2025-01-20'
  const originalDeadline = '2025-12-31'

  const validForm = {
    isFirstAgm: true,
    year: '',
    prevAgmDate: '',
    isPrevExtension: false,
    prevExpiryDate: ''
  }

  const validSubsequentAgmForm = {
    ...validForm,
    isFirstAgm: false,
    year: '2025',
    prevAgmDate: '2025-01-15'
  }

  it('requires the first-AGM selection and previous-extension selection initially', () => {
    const result = getAgmExtensionValidationSchema(foundingDate, currentDate).safeParse({
      ...validForm,
      isFirstAgm: null,
      isPrevExtension: null
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      const paths = result.error.issues.map(issue => issue.path.join('.'))
      expect(paths).toContain('isFirstAgm')
      expect(paths).not.toContain('year')
      expect(paths).toContain('isPrevExtension')
    }
  })

  it('does not require AGM year or previous AGM date for the first AGM', () => {
    const result = getAgmExtensionValidationSchema(foundingDate, currentDate).safeParse(validForm)

    expect(result.success).toBe(true)
  })

  it('requires a valid year and previous AGM date when it is not the first AGM', () => {
    const result = getAgmExtensionValidationSchema(foundingDate, currentDate).safeParse({
      ...validSubsequentAgmForm,
      year: '',
      prevAgmDate: ''
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      const paths = result.error.issues.map(issue => issue.path.join('.'))
      expect(paths).toContain('year')
      expect(paths).toContain('prevAgmDate')
    }
  })

  it.each([
    ['before the incorporation year', '2019'],
    ['after the current year', '2026'],
    ['a non-numeric year', '20XX'],
    ['an empty year', '']
  ])('rejects an AGM year that is %s', (_description, year) => {
    const result = getAgmExtensionValidationSchema(foundingDate, currentDate).safeParse({
      ...validSubsequentAgmForm,
      year
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.map(issue => issue.path.join('.'))).toContain('year')
    }
  })

  it('accepts the incorporation date as the previous AGM date', () => {
    const result = getAgmExtensionValidationSchema(foundingDate, currentDate).safeParse({
      ...validSubsequentAgmForm,
      prevAgmDate: foundingDate
    })

    expect(result.success).toBe(true)
  })

  it('accepts today as the previous AGM date', () => {
    const result = getAgmExtensionValidationSchema(foundingDate, currentDate).safeParse({
      ...validSubsequentAgmForm,
      prevAgmDate: currentDate
    })

    expect(result.success).toBe(true)
  })

  it.each([
    ['before the incorporation date', '2019-12-31'],
    ['after today', '2025-01-21'],
    ['an invalid date', 'not-a-date'],
    ['an empty date', '']
  ])('rejects a previous AGM date that is %s', (_description, prevAgmDate) => {
    const result = getAgmExtensionValidationSchema(foundingDate, currentDate).safeParse({
      ...validSubsequentAgmForm,
      prevAgmDate
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.map(issue => issue.path.join('.'))).toContain('prevAgmDate')
    }
  })

  it('does not require a previous extension expiry when there is no previous extension', () => {
    const result = getAgmExtensionValidationSchema(foundingDate, currentDate).safeParse({
      ...validSubsequentAgmForm,
      isPrevExtension: false,
      prevExpiryDate: ''
    })

    expect(result.success).toBe(true)
  })

  it('accepts a previous extension expiry on either inclusive boundary', () => {
    const schema = getAgmExtensionValidationSchema(
      foundingDate,
      currentDate,
      originalDeadline
    )

    expect(schema.safeParse({
      ...validSubsequentAgmForm,
      isPrevExtension: true,
      prevExpiryDate: originalDeadline
    }).success).toBe(true)

    expect(schema.safeParse({
      ...validSubsequentAgmForm,
      isPrevExtension: true,
      prevExpiryDate: '2026-12-31'
    }).success).toBe(true)
  })

  it.each([
    ['before the original AGM deadline', '2025-12-30'],
    ['after the maximum allowed expiry date', '2027-01-01'],
    ['an invalid date', 'not-a-date'],
    ['an empty date', '']
  ])('rejects a previous extension expiry that is %s', (_description, prevExpiryDate) => {
    const result = getAgmExtensionValidationSchema(
      foundingDate,
      currentDate,
      originalDeadline
    ).safeParse({
      ...validSubsequentAgmForm,
      isPrevExtension: true,
      prevExpiryDate
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.map(issue => issue.path.join('.'))).toContain('prevExpiryDate')
    }
  })

  it('rejects a previous extension expiry after the previous AGM but before the original AGM deadline', () => {
    const result = getAgmExtensionValidationSchema(
      foundingDate,
      currentDate,
      originalDeadline
    ).safeParse({
      ...validSubsequentAgmForm,
      isPrevExtension: true,
      prevExpiryDate: '2025-06-15'
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.map(issue => issue.path.join('.'))).toContain('prevExpiryDate')
    }
  })

  it('rejects a previous extension expiry when the original deadline is unavailable', () => {
    const result = getAgmExtensionValidationSchema(
      foundingDate,
      currentDate
    ).safeParse({
      ...validSubsequentAgmForm,
      isPrevExtension: true,
      prevExpiryDate: '2026-06-30'
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.map(issue => issue.path.join('.'))).toContain('prevExpiryDate')
    }
  })
})
