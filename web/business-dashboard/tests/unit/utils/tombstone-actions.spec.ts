// @vitest-environment node
import { describe, expect, it } from 'vitest'

const offices = {
  businessOffice: { deliveryAddress: { streetAddress: 'business' } },
  registeredOffice: { deliveryAddress: { streetAddress: 'registered' } }
} as unknown as ApiEntityOfficeAddress

const ctx = (overrides: Partial<TombstoneMenuContext> = {}): TombstoneMenuContext => ({
  allowedActions: { arReminder: true, digitalBusinessCard: true },
  can: () => true,
  isAdminFrozen: false,
  isAuthorized: () => true,
  isFlagOn: () => true,
  isVisible: () => true,
  ...overrides
})

const names = (groups: TombstoneMenuItem[][]) => groups.map(group => group.map(item => item.name))
const item = (groups: TombstoneMenuItem[][], name: TombstoneMenuAction) =>
  groups.flat().find(entry => entry.name === name)

describe('tombstone actions', () => {
  describe('getTombstoneMenu', () => {
    it('lists the filing actions, then the settings, in two groups', () => {
      expect(names(getTombstoneMenu(ctx()))).toEqual([
        [
          'digitalCredentials',
          'delayDissolution',
          'voluntaryDissolution',
          'consentAmalgamationOut',
          'consentContinuationOut',
          'agmExtension',
          'agmLocationChange',
          'amalgamation'
        ],
        ['arReminders', 'viewAccess']
      ])
    })

    it('leaves out hidden actions and empty groups', () => {
      const menu = getTombstoneMenu(ctx({
        allowedActions: {},
        isVisible: action => action === 'amalgamation'
      }))

      expect(names(menu)).toEqual([['amalgamation'], ['viewAccess']])
    })

    it('is empty when nothing applies', () => {
      expect(getTombstoneMenu(ctx({ allowedActions: {}, isFlagOn: () => false, isVisible: () => false })))
        .toEqual([])
    })

    it.each<[string, Partial<TombstoneMenuContext>]>([
      ['the flag is off', { isFlagOn: flag => flag !== LDFlag.EnableDigitalCredentials }],
      ['the business has no digital business card', { allowedActions: { arReminder: true } }]
    ])('no digital credentials when %s', (_case, overrides) => {
      expect(item(getTombstoneMenu(ctx(overrides)), 'digitalCredentials')).toBeUndefined()
    })

    it.each<[string, Partial<TombstoneMenuContext>]>([
      ['the flag is off', { isFlagOn: flag => flag !== LDFlag.EnableAnnualReportReminders }],
      ['the user may not opt out', { isAuthorized: action => action !== AuthorizedAction.AR_REMINDER_OPT_OUT }],
      ['the business does not allow it', { allowedActions: { digitalBusinessCard: true } }]
    ])('no annual report reminders when %s', (_case, overrides) => {
      expect(item(getTombstoneMenu(ctx(overrides)), 'arReminders')).toBeUndefined()
    })

    it('no view access when its flag is off', () => {
      expect(item(getTombstoneMenu(ctx({ isFlagOn: flag => flag !== LDFlag.EnableViewAccess })), 'viewAccess'))
        .toBeUndefined()
    })

    it('a shown filing action is disabled when it cannot be filed now', () => {
      const menu = getTombstoneMenu(ctx({ can: action => action !== 'delayDissolution' }))

      expect(item(menu, 'delayDissolution')).toEqual({
        disabled: true,
        name: 'delayDissolution',
        tooltip: 'tombstone.tooltip.delayDissolution'
      })
      expect(item(menu, 'voluntaryDissolution')?.disabled).toBe(false)
    })

    it.each(['agmExtension', 'agmLocationChange'] as const)('%s explains its requirements when disabled', (name) => {
      expect(item(getTombstoneMenu(ctx()), name)?.tooltip).toBe(`tombstone.tooltip.${name}`)
      expect(item(getTombstoneMenu(ctx({ can: () => false })), name)?.tooltip)
        .toBe(`tombstone.tooltip.${name}Requirements`)
    })

    it('amalgamation explains the admin freeze', () => {
      expect(item(getTombstoneMenu(ctx({ isAdminFrozen: true })), 'amalgamation')?.tooltip)
        .toBe('tombstone.tooltip.amalgamationFrozen')
    })
  })

  describe('getDissolutionWording', () => {
    it.each([
      [CorpTypeCd.COOP, 'CP'],
      [CorpTypeCd.SOLE_PROP, 'SP'],
      [CorpTypeCd.PARTNERSHIP, 'GP'],
      [CorpTypeCd.BENEFIT_COMPANY, 'default'],
      [CorpTypeCd.BC_ULC_COMPANY, 'default'],
      [undefined, 'default']
    ])('%s: %s', (legalType, expected) => {
      expect(getDissolutionWording(legalType)).toBe(expected)
    })
  })

  describe('getCustodialOffice', () => {
    it.each([
      [CorpTypeCd.BENEFIT_COMPANY, 'registered'],
      [CorpTypeCd.COOP, 'registered'],
      [CorpTypeCd.SOLE_PROP, 'business'],
      [CorpTypeCd.PARTNERSHIP, 'business']
    ])('%s: the %s office', (legalType, expected) => {
      expect(getCustodialOffice(offices, legalType)?.deliveryAddress?.streetAddress).toBe(expected)
    })

    it('undefined without offices', () => {
      expect(getCustodialOffice(undefined, CorpTypeCd.BENEFIT_COMPANY)).toBeUndefined()
    })
  })

  it('getSummaryFilename', () => {
    expect(getSummaryFilename('BC1234567', '2026-12-02')).toBe('BC1234567 Summary - 2026-12-02.pdf')
  })
})
