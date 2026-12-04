import { describe, expect, it } from 'vitest'

const valid: StaffFormState = { courtOrderNumber: '', isPlanOfArrangement: false, notation: 'some detail' }

// the setup file's i18n returns english for known keys
const errors = (filingType: StaffFormType, form: Partial<StaffFormState>) => {
  const result = getStaffFilingSchema(filingType).safeParse({ ...valid, ...form })
  return result.success ? [] : result.error.issues.map(issue => [issue.path.join('.'), issue.message])
}

describe('getStaffFilingSchema', () => {
  it('passes a filled-in form with or without a court order', () => {
    expect(errors(FilingType.REGISTRARS_NOTATION, {})).toEqual([])
    expect(errors(FilingType.REGISTRARS_NOTATION, { courtOrderNumber: 'S-12345', isPlanOfArrangement: true }))
      .toEqual([])
  })

  it.each([
    [FilingType.REGISTRARS_NOTATION, 'Enter a Registrar\'s Notation'],
    [FilingType.REGISTRARS_ORDER, 'Enter a Registrar\'s Order'],
    [FilingType.DISSOLUTION, 'Enter a detailed comment'],
    [FilingType.PUT_BACK_ON, 'Enter a detailed comment']
  ] as Array<[StaffFormType, string]>)('%s: requires the notation', (filingType, message) => {
    expect(errors(filingType, { notation: '' })).toEqual([['notation', message]])
    expect(errors(filingType, { notation: ' \n ' })).toEqual([['notation', message]])
  })

  it('limits the notation to 2000 characters', () => {
    expect(errors(FilingType.REGISTRARS_ORDER, { notation: 'a'.repeat(2000) })).toEqual([])
    expect(errors(FilingType.REGISTRARS_ORDER, { notation: 'a'.repeat(2001) })).toHaveLength(1)
  })

  it.each([
    ['too short', '1234', 'Court order number is invalid'],
    ['too long', '1'.repeat(21), 'Court order number is invalid'],
    ['a leading space', ' 12345', 'Invalid spaces'],
    ['a trailing space', '12345 ', 'Invalid spaces']
  ])('court order number with %s', (_case, courtOrderNumber, message) => {
    expect(errors(FilingType.PUT_BACK_ON, { courtOrderNumber })).toEqual([['courtOrderNumber', message]])
  })

  it('a plan of arrangement requires the court order number', () => {
    expect(errors(FilingType.DISSOLUTION, { isPlanOfArrangement: true }))
      .toEqual([['courtOrderNumber', 'Court order number is required.']])
  })
})
