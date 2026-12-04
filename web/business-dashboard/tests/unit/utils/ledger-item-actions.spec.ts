// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'

const NOW = new Date('2026-06-01T12:00:00Z')
const FUTURE = 'Wed, 01 Jul 2026 07:00:00 GMT'
const PAST = 'Fri, 01 May 2026 07:00:00 GMT'

const filing = (overrides: Partial<BusinessLedgerItem> = {}) => ({
  effectiveDate: PAST,
  filingId: 123,
  isFutureEffective: false,
  name: FilingType.CHANGE_OF_DIRECTORS,
  status: FilingStatus.COMPLETED,
  withdrawalPending: false,
  ...overrides
}) as BusinessLedgerItem

const futureEffective = (overrides: Partial<BusinessLedgerItem> = {}) =>
  filing({ effectiveDate: FUTURE, isFutureEffective: true, status: FilingStatus.PAID, ...overrides })

const context = (overrides: Partial<LedgerItemActionContext> = {}): LedgerItemActionContext => ({
  can: () => true,
  getFilingsConfig: () => ({ correction: 'legacy', filing: 'legacy' }),
  hasBusiness: true,
  isArCorrectionListed: true,
  isAuthorized: () => true,
  isBaseCompany: true,
  isCoop: false,
  isFirm: false,
  isManagedInColin: false,
  isVisible: () => true,
  isWithdrawalEnabled: true,
  now: NOW,
  ...overrides
})

const company = { isBaseCompany: true, isCoop: false, isFirm: false }
const coop = { isBaseCompany: false, isCoop: true, isFirm: false }
const firm = { isBaseCompany: false, isCoop: false, isFirm: true }

describe('ledger item actions', () => {
  describe('isFutureEffectiveFiling', () => {
    it.each([
      ['paid, future effective, effective date to come', futureEffective(), true],
      ['effective date passed', futureEffective({ effectiveDate: PAST }), false],
      ['no effective date', futureEffective({ effectiveDate: '' }), false],
      ['not paid', futureEffective({ status: FilingStatus.COMPLETED }), false],
      ['not future effective', futureEffective({ isFutureEffective: false }), false]
    ])('%s', (_case, item, expected) => {
      expect(isFutureEffectiveFiling(item, NOW)).toBe(expected)
    })
  })

  describe('getCorrectionTarget', () => {
    const config: FilingTargetConfig = { correction: 'modern', filing: 'legacy' }

    it('the correction target of the filing type', () => {
      expect(getCorrectionTarget(filing(), config)).toBe('modern')
    })

    it('a correction of a correction: where corrections are filed', () => {
      expect(getCorrectionTarget(filing({ name: FilingType.CORRECTION }), config)).toBe('legacy')
    })
  })

  describe('isCorrectionDisabled', () => {
    it('enabled for a completed filing the business may correct', () => {
      expect(isCorrectionDisabled(filing(), context())).toBe(false)
    })

    it('looks up the config of the filing type and sub-type', () => {
      const getFilingsConfig = vi.fn(() => ({ correction: 'legacy' as const, filing: 'legacy' as const }))
      const item = filing({ filingSubType: FilingSubType.DISSOLUTION_VOLUNTARY, name: FilingType.DISSOLUTION })

      isCorrectionDisabled(item, context({ getFilingsConfig }))

      expect(getFilingsConfig).toHaveBeenCalledWith(FilingType.DISSOLUTION, FilingSubType.DISSOLUTION_VOLUNTARY)
    })

    it.each<[string, FilingTargetConfig]>([
      ['correction off', { correction: 'off', filing: 'legacy' }],
      ['no correction target', { filing: 'legacy' }]
    ])('disabled: %s', (_case, config) => {
      expect(isCorrectionDisabled(filing(), context({ getFilingsConfig: () => config }))).toBe(true)
    })

    it('a correction of a correction is disabled when corrections are not filed anywhere', () => {
      const ctx = context({ getFilingsConfig: () => ({ correction: 'legacy', filing: 'off' }) })

      expect(isCorrectionDisabled(filing({ name: FilingType.CORRECTION }), ctx)).toBe(true)
    })

    it('disabled when the business may not file a correction', () => {
      const can = vi.fn(() => false)

      expect(isCorrectionDisabled(filing(), context({ can }))).toBe(true)
      expect(can).toHaveBeenCalledWith('correction')
    })

    it.each([
      [FilingStatus.PAID, true],
      [FilingStatus.COMPLETED, false],
      [FilingStatus.CORRECTED, false]
    ])('future effective filing, %s: disabled %s', (status, expected) => {
      expect(isCorrectionDisabled(futureEffective({ status }), context())).toBe(expected)
    })

    it.each([
      [FilingType.AMALGAMATION_APPLICATION, company, false],
      [FilingType.AMALGAMATION_APPLICATION, coop, true],
      [FilingType.CONTINUATION_IN, company, false],
      [FilingType.CONTINUATION_IN, firm, true],
      [FilingType.CHANGE_OF_REGISTRATION, firm, false],
      [FilingType.CHANGE_OF_REGISTRATION, company, true],
      [FilingType.REGISTRATION, firm, false],
      [FilingType.REGISTRATION, coop, true],
      [FilingType.CORRECTION, firm, false],
      [FilingType.CORRECTION, company, false],
      [FilingType.CORRECTION, coop, false],
      [FilingType.CORRECTION, { isBaseCompany: false, isCoop: false, isFirm: false }, true],
      [FilingType.INCORPORATION_APPLICATION, company, false],
      [FilingType.INCORPORATION_APPLICATION, coop, false],
      [FilingType.INCORPORATION_APPLICATION, firm, true]
    ])('%s by %o: disabled %s', (name, entity, expected) => {
      expect(isCorrectionDisabled(filing({ name }), context(entity))).toBe(expected)
    })

    it('annual report: only for the legal types the flag lists', () => {
      const annualReport = filing({ name: FilingType.ANNUAL_REPORT })

      expect(isCorrectionDisabled(annualReport, context({ isArCorrectionListed: true }))).toBe(false)
      expect(isCorrectionDisabled(annualReport, context({ isArCorrectionListed: false }))).toBe(true)
    })
  })

  describe('isWithdrawalDisabled', () => {
    it('enabled for a future effective filing with no withdrawal pending', () => {
      expect(isWithdrawalDisabled(futureEffective(), context())).toBe(false)
    })

    it.each<[string, BusinessLedgerItem, Partial<LedgerItemActionContext>]>([
      ['the flag is off', futureEffective(), { isWithdrawalEnabled: false }],
      ['the user may not file it', futureEffective(), { isAuthorized: () => false }],
      ['the filing is not future effective', filing(), {}],
      ['the filing is already effective', futureEffective(), { now: new Date('2026-08-01T00:00:00Z') }],
      ['a withdrawal is pending', futureEffective({ withdrawalPending: true }), {}]
    ])('disabled when %s', (_case, item, ctx) => {
      expect(isWithdrawalDisabled(item, context(ctx))).toBe(true)
    })

    it('checks the notice of withdrawal permission', () => {
      const isAuthorized = vi.fn(() => true)

      isWithdrawalDisabled(futureEffective(), context({ isAuthorized }))

      expect(isAuthorized).toHaveBeenCalledWith(AuthorizedAction.NOTICE_WITHDRAWAL_FILING)
    })
  })

  describe('getLedgerItemActions', () => {
    it('lists correction, detail and withdrawal, each with its state', () => {
      expect(getLedgerItemActions(filing(), context())).toEqual([
        { action: 'correction', disabled: false },
        { action: 'detail', disabled: false },
        { action: 'withdrawal', disabled: true }
      ])
    })

    it('none for a business managed in COLIN', () => {
      expect(getLedgerItemActions(filing(), context({ isManagedInColin: true }))).toEqual([])
    })

    it('none when every action is disabled', () => {
      expect(getLedgerItemActions(filing(), context({ can: () => false, isAuthorized: () => false }))).toEqual([])
    })

    it('kept when only one action is enabled', () => {
      const isAuthorized = (action: AuthorizedAction) => action === AuthorizedAction.DETAIL_COMMENTS

      expect(getLedgerItemActions(filing(), context({ can: () => false, isAuthorized }))
        .filter(({ disabled }) => !disabled)).toEqual([{ action: 'detail', disabled: false }])
    })

    it('add detail is disabled when the user may not add detail comments', () => {
      const isAuthorized = (action: AuthorizedAction) => action !== AuthorizedAction.DETAIL_COMMENTS

      expect(getLedgerItemActions(filing(), context({ isAuthorized })).find(({ action }) => action === 'detail'))
        .toEqual({ action: 'detail', disabled: true })
    })

    it('no add detail when there is no business (temporary registration)', () => {
      const actions = getLedgerItemActions(filing(), context({ hasBusiness: false }))

      expect(actions.length).toBeGreaterThan(0)
      expect(actions.find(({ action }) => action === 'detail')).toBeUndefined()
    })

    it.each([
      [FilingType.CONSENT_CONTINUATION_OUT, 'continuationOut'],
      [FilingType.CONSENT_AMALGAMATION_OUT, 'amalgamationOut']
    ] as const)('%s: lists %s when it applies, enabled when the business may file it', (name, action) => {
      const can = vi.fn((wanted: DashboardAction) => wanted !== action)
      const isVisible = vi.fn(() => true)

      expect(getLedgerItemActions(filing({ name }), context({ can, isVisible })).at(-1))
        .toEqual({ action, disabled: true })
      expect(isVisible).toHaveBeenCalledWith(action)
      expect(getLedgerItemActions(filing({ name }), context()).at(-1)).toEqual({ action, disabled: false })
    })

    it('no continue out when it does not apply to the business', () => {
      const actions = getLedgerItemActions(
        filing({ name: FilingType.CONSENT_CONTINUATION_OUT }),
        context({ isVisible: () => false })
      )

      expect(actions.map(({ action }) => action)).toEqual(['correction', 'detail', 'withdrawal'])
    })

    it('no continue or amalgamate out on other filings', () => {
      expect(getLedgerItemActions(filing(), context()).map(({ action }) => action))
        .toEqual(['correction', 'detail', 'withdrawal'])
    })
  })
})
