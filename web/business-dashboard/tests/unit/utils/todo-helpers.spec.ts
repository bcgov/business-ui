// @vitest-environment node
import { describe, expect, it } from 'vitest'

const t: Translate = (key, named) => named ? `${key} ${JSON.stringify(named)}` : key

const textContext = (overrides: Partial<TodoTextContext> = {}): TodoTextContext => ({
  corpDescription: 'BC Limited Company',
  filingName: (type, subType) => subType ? `${type}.${subType}` : type,
  isFirm: false,
  t,
  ...overrides
})

const title = (name: FilingType, options: {
  ctx?: Partial<TodoTextContext>
  header?: Partial<TodoHeader>
  isAlteringToBen?: boolean
  subType?: FilingSubType
} = {}) => getTodoTitle({
  ctx: textContext(options.ctx),
  header: { name, ...options.header } as TodoHeader,
  isAlteringToBen: !!options.isAlteringToBen,
  name,
  subType: options.subType
})

describe('getTodoTitle', () => {
  it('is the filing name unless the type has its own wording', () => {
    expect(title(FilingType.AGM_EXTENSION)).toBe(FilingType.AGM_EXTENSION)
    expect(title(FilingType.CHANGE_OF_ADDRESS)).toBe('todo.title.changeOfAddress')
    expect(title(FilingType.CHANGE_OF_DIRECTORS)).toBe('todo.title.changeOfDirectors')
    expect(title(FilingType.TRANSITION)).toBe('todo.title.transition')
  })

  it('annual report names its year', () => {
    expect(title(FilingType.ANNUAL_REPORT, { header: { ARFilingYear: 2025 } }))
      .toBe('todo.title.annualReport {"year":2025}')
  })

  it('change of registration names the legal type', () => {
    expect(title(FilingType.CHANGE_OF_REGISTRATION, { ctx: { corpDescription: 'BC Sole Proprietorship' } }))
      .toBe('todo.title.changeOfRegistration {"corp":"BC Sole Proprietorship"}')
  })

  it('an alteration to a benefit company says so', () => {
    expect(title(FilingType.ALTERATION)).toBe(FilingType.ALTERATION)
    expect(title(FilingType.ALTERATION, { isAlteringToBen: true }))
      .toBe('todo.title.alterationToBen {"corp":"BC Limited Company","name":"changeOfCompanyInfo"}')
  })

  it('a correction names the corrected filing', () => {
    const header = {
      correctedFilingSubType: FilingSubType.DISSOLUTION_VOLUNTARY,
      correctedFilingType: FilingType.DISSOLUTION
    }
    expect(title(FilingType.CORRECTION, { header }))
      .toBe('todo.title.correction {"corrected":"dissolution.voluntary","name":"correction"}')
  })

  it.each([FilingType.ALTERATION, FilingType.CORRECTION, FilingType.SPECIAL_RESOLUTION])(
    'a priority %s is marked',
    (name) => {
      expect(title(name, { header: { priority: true } })).toContain('todo.title.priority')
    }
  )

  it('priority is not marked on other filings', () => {
    expect(title(FilingType.CHANGE_OF_ADDRESS, { header: { priority: true } })).toBe('todo.title.changeOfAddress')
  })

  it.each([
    [FilingSubType.DISSOLUTION_ADMINISTRATIVE, false, 'todo.dissolution.administrative'],
    [FilingSubType.DISSOLUTION_DELAY, false, 'todo.dissolution.delay'],
    [FilingSubType.DISSOLUTION_VOLUNTARY, false, 'todo.dissolution.voluntary'],
    [FilingSubType.DISSOLUTION_VOLUNTARY, true, 'todo.dissolution.firm'],
    [FilingSubType.DISSOLUTION_COURT_ORDERED_LIQUIDATION, false, FilingType.DISSOLUTION],
    [undefined, false, FilingType.DISSOLUTION]
  ])('dissolution %s (firm: %s)', (subType, isFirm, expected) => {
    expect(title(FilingType.DISSOLUTION, { ctx: { isFirm }, subType })).toBe(expected)
  })

  it.each([
    [FilingType.CHANGE_OF_LIQUIDATORS, FilingSubType.INTENT_TO_LIQUIDATE],
    [FilingType.CHANGE_OF_RECEIVERS, FilingSubType.APPOINT_RECEIVER]
  ])('%s is titled by its sub-type', (name, subType) => {
    expect(title(name, { subType })).toBe(`todo.subTypeTitle.${subType}`)
  })
})

describe('getMissingInfoCategories', () => {
  const missingInfo = (data?: BusinessWarning['data']): BusinessWarning =>
    ({ code: '', data, message: '', warningType: ApiWarningType.MISSING_REQUIRED_BUSINESS_INFO })

  it('one category per kind of missing address, office first', () => {
    const warnings = [
      missingInfo({ partyId: 1 }),
      missingInfo({ partyId: 2 }),
      missingInfo({ officeType: 'recordsOffice' as OfficeType }),
      missingInfo({})
    ]
    expect(getMissingInfoCategories(warnings)).toEqual(['officeAddress', 'directorAddress'])
  })

  it('ignores other warning types and missing warnings', () => {
    const other = { code: '', data: { partyId: 1 }, message: '', warningType: ApiWarningType.NOT_IN_GOOD_STANDING }
    expect(getMissingInfoCategories([other])).toEqual([])
    expect(getMissingInfoCategories(undefined)).toEqual([])
  })
})

describe('legal obligations', () => {
  it.each([
    [CorpTypeCd.BC_COMPANY, 'corp'],
    [CorpTypeCd.BENEFIT_COMPANY, 'corp'],
    [CorpTypeCd.BC_CCC, 'corp'],
    [CorpTypeCd.BC_ULC_COMPANY, 'corp'],
    [CorpTypeCd.SOLE_PROP, 'firm'],
    [CorpTypeCd.PARTNERSHIP, 'firm'],
    [CorpTypeCd.COOP, undefined],
    [CorpTypeCd.CONTINUE_IN, 'corp'],
    [CorpTypeCd.BEN_CONTINUE_IN, 'corp'],
    [CorpTypeCd.CCC_CONTINUE_IN, 'corp'],
    [CorpTypeCd.ULC_CONTINUE_IN, 'corp'],
    [undefined, undefined]
  ])('wording for %s', (legalType, group) => {
    expect(getObligationsWording(legalType)?.group).toBe(group)
  })

  it.each([
    [[FilingType.INCORPORATION_APPLICATION], true],
    [[FilingType.REGISTRATION], true],
    [[FilingType.AMALGAMATION_APPLICATION], true],
    [[FilingType.CONTINUATION_IN], true],
    [[FilingType.CHANGE_OF_ADDRESS], false],
    [[FilingType.CHANGE_OF_ADDRESS, FilingType.INCORPORATION_APPLICATION], false],
    [[], false]
  ])('only the application filed: %s', (names, expected) => {
    expect(hasOnlyApplicationFiling(names.map(name => ({ name })))).toBe(expected)
  })
})

describe('name request details', () => {
  const nameRequest = (overrides: Partial<NameRequest> = {}) =>
    ({ consentFlag: null, state: NameRequestState.CONDITIONAL, ...overrides }) as NameRequest

  it.each([
    [NrRequestActionCode.NEW_BUSINESS, 'newBusiness'],
    [NrRequestActionCode.AMALGAMATE, 'amalgamation'],
    [NrRequestActionCode.MOVE, 'continuationIn'],
    [NrRequestActionCode.RESTORE, 'restoration'],
    [NrRequestActionCode.CHANGE_NAME, undefined]
  ])('request type for %s', (code, expected) => {
    expect(getNrRequestType(nameRequest({ request_action_cd: code }))).toBe(expected)
  })

  it.each([
    [NameRequestState.APPROVED, 'Y', 'notRequired'],
    [NameRequestState.CONDITIONAL, null, 'notRequired'],
    [NameRequestState.CONDITIONAL, 'R', 'received'],
    [NameRequestState.CONDITIONAL, 'N', 'waived'],
    [NameRequestState.CONDITIONAL, 'Y', 'notReceived']
  ])('consent for %s with flag %s', (state, consentFlag, expected) => {
    expect(getNrConsentState(nameRequest({ consentFlag: consentFlag as string, state }))).toBe(expected)
  })

  it('formats the applicant', () => {
    const applicant = {
      addrLine1: '123 Main St',
      addrLine2: '',
      addrLine3: 'Unit 4',
      city: 'Victoria',
      countryTypeCd: 'CA',
      firstName: 'Ada',
      lastName: 'Lovelace',
      middleName: '',
      postalCd: 'V8V 1A1',
      stateProvinceCd: 'BC'
    } as NrApplicant

    expect(getNrApplicantName(applicant)).toBe('Ada Lovelace')
    expect(getNrApplicantAddress(applicant)).toBe('123 Main St, Unit 4, Victoria, BC, V8V 1A1, Canada')
    expect(getNrApplicantAddress(undefined)).toBe('')
  })

  it('words the approval by days to expiry', () => {
    const words: Translate = (key, named, plural) => `${key}${plural === undefined ? '' : `#${plural}`}${
      named?.expiry ? `(${named.expiry})` : ''}`
    const inDays = (days: number) => new Date(Date.now() + days * 86400000).toISOString()

    expect(getNrApprovedText(inDays(10), words)).toBe('text.nrApproved(text.nrExpires#10)')
    expect(getNrApprovedText(inDays(-3), words)).toBe('text.nrApproved(text.nrExpired)')
    expect(getNrApprovedText(undefined, words)).toBe('text.nrApproved(text.nrExpired)')
  })
})
