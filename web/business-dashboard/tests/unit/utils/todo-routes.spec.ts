// @vitest-environment node
import { describe, expect, it } from 'vitest'

const ID = 'BC1234567'
const TEMP_ID = 'T1234567ab'
const NOT_MIGRATED = {
  agmLocationChange: false,
  agmExtension: false,
  annualReport: false,
  courtOrder: false,
  directorChange: false
}

const context = (overrides: Partial<TodoRouteContext> = {}): TodoRouteContext => ({
  identifier: ID,
  isCorrectionMigrated: () => false,
  isLegalTypeListed: () => true,
  migrated: NOT_MIGRATED,
  tempIdentifier: TEMP_ID,
  ...overrides
})

const migrated = (name: keyof typeof NOT_MIGRATED) => context({ migrated: { ...NOT_MIGRATED, [name]: true } })

const todo = (name: FilingType, overrides: Partial<DashboardTodo> = {}) => ({ filingId: 55, name, ...overrides })

const resume = (name: FilingType, overrides: Partial<DashboardTodo> = {}, ctx = context()) =>
  getTodoRoute('resume', todo(name, overrides), ctx)

describe('getTodoRoute resume', () => {
  it.each([
    [FilingType.ALTERATION, { app: 'edit', path: `${ID}/alteration/`, query: { 'alteration-id': '55' } }],
    [FilingType.CHANGE_OF_ADDRESS, { app: 'filings', path: `${ID}/standalone-addresses`, query: { filingId: '55' } }],
    [FilingType.CHANGE_OF_OFFICERS, { app: 'personRoles', path: `officer-change/${ID}/`, query: { draft: '55' } }],
    [FilingType.CHANGE_OF_REGISTRATION, { app: 'edit', path: `${ID}/change/`, query: { 'change-id': '55' } }],
    [FilingType.CONSENT_CONTINUATION_OUT, {
      app: 'filings', path: `${ID}/consent-continuation-out`, query: { filingId: '55' }
    }],
    [FilingType.CONTINUATION_OUT, { app: 'filings', path: `${ID}/continuation-out`, query: { filingId: '55' } }],
    [FilingType.CONVERSION, { app: 'edit', path: `${ID}/conversion/`, query: { 'conversion-id': '55' } }],
    [FilingType.DISSOLUTION, { app: 'create', path: 'define-dissolution', query: { id: ID } }],
    [FilingType.REVIEW_IMPORTED_DATA, { app: 'corps', path: `review-imported-data/${ID}`, query: { draft: '55' } }],
    [FilingType.SPECIAL_RESOLUTION, {
      app: 'edit', path: `${ID}/special-resolution/`, query: { 'special-resolution-id': '55' }
    }],
    [FilingType.TRANSITION, { app: 'corps', path: `transition/${ID}`, query: { draft: '55' } }]
  ])('%s', (name, expected) => {
    expect(resume(name)).toEqual(expected)
  })

  it.each([
    [FilingType.AMALGAMATION_APPLICATION, ''],
    [FilingType.CONTINUATION_IN, 'continuation-in-business-home'],
    [FilingType.INCORPORATION_APPLICATION, 'incorporation-define-company'],
    [FilingType.REGISTRATION, 'define-registration']
  ])('%s resumes in the create app by the temp identifier', (name, path) => {
    expect(resume(name)).toEqual({ app: 'create', path, query: { id: TEMP_ID } })
  })

  it('annual report keeps its year', () => {
    expect(resume(FilingType.ANNUAL_REPORT, { arFilingYear: 2025 })).toEqual({
      app: 'filings',
      path: `${ID}/annual-report`,
      query: { arFilingYear: '2025', filingId: '55' }
    })
  })

  it('AGM location change follows its migration', () => {
    expect(resume(FilingType.AGM_LOCATION_CHANGE))
      .toEqual({ app: 'filings', path: `${ID}/agm-location-chg`, query: { filingId: '55' } })
    expect(resume(FilingType.AGM_LOCATION_CHANGE, {}, migrated('agmLocationChange')))
      .toEqual({ app: 'corps', path: `agm-location-change/${ID}`, query: { draft: '55' } })
  })

  it('AGM extension follows its migration', () => {
    expect(resume(FilingType.AGM_EXTENSION))
      .toEqual({ app: 'filings', path: `${ID}/agm-extension`, query: { filingId: '55' } })
    expect(resume(FilingType.AGM_EXTENSION, {}, migrated('agmExtension')))
      .toEqual({ app: 'corps', path: `agm-extension/${ID}`, query: { draft: '55' } })
  })

  it('director change follows its migration', () => {
    expect(resume(FilingType.CHANGE_OF_DIRECTORS))
      .toEqual({ app: 'filings', path: `${ID}/standalone-directors`, query: { filingId: '55' } })
    expect(resume(FilingType.CHANGE_OF_DIRECTORS, {}, migrated('directorChange')))
      .toEqual({ app: 'personRoles', path: `manage-directors/${ID}/`, query: { draft: '55' } })
  })

  it.each([
    [FilingType.CHANGE_OF_LIQUIDATORS, 'manage-liquidators', FilingSubType.APPOINT_LIQUIDATOR],
    [FilingType.CHANGE_OF_RECEIVERS, 'manage-receivers', FilingSubType.CEASE_RECEIVER]
  ])('%s resumes its sub-type in person roles', (name, page, subType) => {
    expect(resume(name, { subType }))
      .toEqual({ app: 'personRoles', path: `${page}/${ID}/${subType}`, query: { draft: '55' } })
  })

  it.each([
    [FilingType.AMALGAMATION_OUT, 'amalgamation-out'],
    [FilingType.CONSENT_AMALGAMATION_OUT, 'consent-amalgamation-out']
  ])('%s only for the legal types its flag lists', (name, page) => {
    expect(resume(name)).toEqual({ app: 'filings', path: `${ID}/${page}`, query: { filingId: '55' } })
    expect(resume(name, {}, context({ isLegalTypeListed: () => false }))).toBeUndefined()
  })

  describe('correction', () => {
    const corrected = { correctedFilingSubType: undefined, correctedFilingType: FilingType.CHANGE_OF_ADDRESS }

    it('resumes in the edit app', () => {
      expect(resume(FilingType.CORRECTION, corrected))
        .toEqual({ app: 'edit', path: `${ID}/correction/`, query: { 'correction-id': '55' } })
    })

    it('resumes in the corps app when the corrected filing is migrated', () => {
      const ctx = context({ isCorrectionMigrated: type => type === FilingType.CHANGE_OF_ADDRESS })

      expect(resume(FilingType.CORRECTION, corrected, ctx)).toEqual({ app: 'corps', path: `correction/${ID}/55` })
    })
  })

  describe('court order', () => {
    it('resumes in the corps app with the draft id in the path', () => {
      expect(resume(FilingType.COURT_ORDER, {}, migrated('courtOrder')))
        .toEqual({ app: 'corps', path: `court-order/${ID}/55` })
    })

    it('has nowhere to go when not migrated', () => {
      expect(resume(FilingType.COURT_ORDER)).toBeUndefined()
    })
  })

  it.each([
    [FilingSubType.LIMITED_RESTORATION_EXTENSION, {
      app: 'edit', path: `${ID}/limitedRestorationExtension`, query: { 'restoration-id': '55' }
    }],
    [FilingSubType.LIMITED_RESTORATION_TO_FULL, {
      app: 'edit', path: `${ID}/limitedRestorationToFull`, query: { 'restoration-id': '55' }
    }],
    [FilingSubType.FULL_RESTORATION, { app: 'create', path: 'restoration-business-name', query: { id: ID } }]
  ])('restoration %s', (subType, expected) => {
    expect(resume(FilingType.RESTORATION, { subType })).toEqual(expected)
  })
})

describe('getTodoRoute file', () => {
  const file = (name: FilingType, ctx = context()) =>
    getTodoRoute('file', { arFilingYear: 2025, name }, ctx)

  it('annual report starts in the filings app with its year', () => {
    expect(file(FilingType.ANNUAL_REPORT)).toEqual({
      app: 'filings',
      path: `${ID}/annual-report`,
      query: { arFilingYear: '2025', filingId: '0' }
    })
  })

  it('a migrated annual report starts in the corps app with no id or year', () => {
    expect(file(FilingType.ANNUAL_REPORT, migrated('annualReport')))
      .toEqual({ app: 'corps', path: `annual-report/${ID}` })
  })

  it.each([
    [FilingType.CONVERSION, { app: 'edit', path: `${ID}/conversion` }],
    [FilingType.REVIEW_IMPORTED_DATA, { app: 'corps', path: `review-imported-data/${ID}` }],
    [FilingType.TRANSITION, { app: 'corps', path: `transition/${ID}` }]
  ])('%s', (name, expected) => {
    expect(file(name)).toEqual(expected)
  })

  it('nothing for other filing types', () => {
    expect(file(FilingType.CHANGE_OF_ADDRESS)).toBeUndefined()
  })
})

describe('getTodoRoute file liquidation report', () => {
  it('starts in the person roles app with the report year', () => {
    const lrTodo = { liquidationReportYear: 2025, name: FilingType.CHANGE_OF_LIQUIDATORS }

    expect(getTodoRoute('file', lrTodo, context())).toEqual({
      app: 'personRoles',
      path: `manage-liquidators/${ID}/${FilingSubType.LIQUIDATION_REPORT}`,
      query: { year: '2025' }
    })
  })

  it('has no year without one from the api', () => {
    expect(getTodoRoute('file', { name: FilingType.CHANGE_OF_LIQUIDATORS }, context())).toEqual({
      app: 'personRoles',
      path: `manage-liquidators/${ID}/${FilingSubType.LIQUIDATION_REPORT}`
    })
  })
})
