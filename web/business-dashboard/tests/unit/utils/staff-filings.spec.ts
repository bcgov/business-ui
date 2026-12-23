// @vitest-environment node
import { describe, expect, it } from 'vitest'

const ctx = (overrides: Partial<StaffMenuContext> = {}): StaffMenuContext => ({
  can: () => true,
  isFrozen: false,
  isMigrated: () => true,
  isVisible: () => true,
  showGroups: true,
  ...overrides
})
const only = (...actions: DashboardAction[]) => (action: DashboardAction) => actions.includes(action)
const ids = (entries: StaffMenuEntry[]) => entries.map(entry => entry.id)

const today = '2026-12-02'
const form = (overrides: Partial<StaffFormState> = {}): StaffFormState =>
  ({ courtOrderNumber: '', isPlanOfArrangement: false, notation: 'some detail', ...overrides })

describe('staff filings', () => {
  describe('getStaffFilingMenu', () => {
    it('lists every item in menu order, then the receiver and liquidator groups', () => {
      expect(ids(getStaffFilingMenu(ctx()))).toEqual([
        ...STAFF_FILING_ITEMS.map(item => item.id),
        'receiverFilings',
        'liquidatorFilings'
      ])
    })

    it('shows only the visible items', () => {
      const menu = getStaffFilingMenu(ctx({ isVisible: only('courtOrder', 'registrarsOrder'), showGroups: false }))

      expect(ids(menu)).toEqual(['registrarsOrder', 'courtOrder'])
    })

    it('disables an item the business cannot file now', () => {
      const menu = getStaffFilingMenu(ctx({ can: only('registrarsOrder'), showGroups: false }))

      expect(menu.find(entry => entry.id === 'registrarsOrder')?.disabled).toBe(false)
      expect(menu.find(entry => entry.id === 'courtOrder')?.disabled).toBe(true)
    })

    it('labels freeze / unfreeze by the admin freeze', () => {
      const label = (isFrozen: boolean) =>
        getStaffFilingMenu(ctx({ isFrozen })).find(entry => entry.id === 'freezeUnfreeze')?.labelKey

      expect(label(false)).toBe('staffFiling.menu.adminFreeze')
      expect(label(true)).toBe('staffFiling.menu.adminUnfreeze')
    })

    it('groups list all their sub-types, each disabled when it cannot be filed now', () => {
      const menu = getStaffFilingMenu(ctx({ can: only('appointReceiver'), isVisible: () => false }))

      expect(ids(menu)).toEqual(['receiverFilings', 'liquidatorFilings'])
      expect(menu[0]!.disabled).toBe(false)
      expect(menu[0]!.children!.map(child => [child.id, child.disabled])).toEqual([
        ['appointReceiver', false],
        ['ceaseReceiver', true],
        ['amendReceiver', true],
        ['changeAddressReceiver', true]
      ])
      expect(ids(menu[1]!.children!)).toEqual([
        'appointLiquidator',
        'ceaseLiquidator',
        'changeAddressLiquidator',
        'intentToLiquidate',
        'liquidationReport'
      ])
    })

    it('no groups without showGroups', () => {
      expect(ids(getStaffFilingMenu(ctx({ isVisible: () => false, showGroups: false })))).toEqual([])
    })

    describe('AGM extension', () => {
      it('listed after delay of dissolution when its feature is listed', () => {
        const menu = ids(getStaffFilingMenu(ctx({ isMigrated: feature => feature === 'migrated-agm-extension' })))

        expect(menu[menu.indexOf('delayDissolution') + 1]).toBe('staffAgmExtension')
      })

      it('left out until its feature is listed, the other items stay', () => {
        const menu = getStaffFilingMenu(ctx({ isMigrated: feature => feature !== 'migrated-agm-extension' }))

        expect(ids(menu)).toEqual([
          ...STAFF_FILING_ITEMS.map(item => item.id).filter(id => id !== 'staffAgmExtension'),
          'receiverFilings',
          'liquidatorFilings'
        ])
      })

      it('disabled when the business cannot file it now', () => {
        const entry = (can: StaffMenuContext['can']) =>
          getStaffFilingMenu(ctx({ can })).find(item => item.id === 'staffAgmExtension')

        expect(entry(() => true)).toEqual({
          disabled: false,
          id: 'staffAgmExtension',
          labelKey: 'staffFiling.menu.agmExtension'
        })
        expect(entry(only('courtOrder'))?.disabled).toBe(true)
      })
    })

    describe('More Actions duplicates', () => {
      it('dropped when they are all there is', () => {
        const isVisible = only('consentAmalgamationOut', 'consentContinuationOut', 'delayDissolution')

        expect(getStaffFilingMenu(ctx({ isVisible, showGroups: false }))).toEqual([])
      })

      it('dropped beside other items when there are 3 entries or fewer', () => {
        const isVisible = only('courtOrder', 'delayDissolution')

        expect(ids(getStaffFilingMenu(ctx({ isVisible, showGroups: false })))).toEqual(['courtOrder'])
      })

      it('the groups count as entries', () => {
        expect(ids(getStaffFilingMenu(ctx({ isVisible: only('delayDissolution') }))))
          .toEqual(['receiverFilings', 'liquidatorFilings'])
        expect(ids(getStaffFilingMenu(ctx({ isVisible: only('courtOrder', 'delayDissolution') }))))
          .toEqual(['courtOrder', 'delayDissolution', 'receiverFilings', 'liquidatorFilings'])
      })

      it('kept when there are more than 3 entries', () => {
        const isVisible = only('courtOrder', 'registrarsOrder', 'delayDissolution')

        expect(ids(getStaffFilingMenu(ctx({ isVisible })))).toEqual([
          'registrarsOrder',
          'courtOrder',
          'delayDissolution',
          'receiverFilings',
          'liquidatorFilings'
        ])
      })
    })
  })

  describe('buildStaffFormData', () => {
    it.each([FilingType.REGISTRARS_NOTATION, FilingType.REGISTRARS_ORDER] as StaffFormType[])(
      '%s: order details, with the court order when there is a number',
      (filingType) => {
        expect(buildStaffFormData(filingType, form(), today)).toEqual({ orderDetails: 'some detail' })
        expect(buildStaffFormData(filingType, form({ courtOrderNumber: 'S-12345' }), today))
          .toEqual({ effectOfOrder: '', fileNumber: 'S-12345', orderDetails: 'some detail' })
        expect(buildStaffFormData(filingType, form({ courtOrderNumber: 'S-12345', isPlanOfArrangement: true }), today))
          .toEqual({ effectOfOrder: 'planOfArrangement', fileNumber: 'S-12345', orderDetails: 'some detail' })
      }
    )

    it('put back on: details, with the court order when there is a number', () => {
      expect(buildStaffFormData(FilingType.PUT_BACK_ON, form(), today)).toEqual({ details: 'some detail' })
      expect(buildStaffFormData(FilingType.PUT_BACK_ON, form({ courtOrderNumber: 'S-12345' }), today)).toEqual({
        courtOrder: { effectOfOrder: '', fileNumber: 'S-12345' },
        details: 'some detail'
      })
    })

    it('administrative dissolution: dated today, the court order repeats the details', () => {
      expect(buildStaffFormData(FilingType.DISSOLUTION, form(), today)).toEqual({
        details: 'some detail',
        dissolutionDate: today,
        dissolutionType: 'administrative'
      })
      const withOrder = form({ courtOrderNumber: 'S-12345', isPlanOfArrangement: true })
      expect(buildStaffFormData(FilingType.DISSOLUTION, withOrder, today)).toEqual({
        courtOrder: { effectOfOrder: 'planOfArrangement', fileNumber: 'S-12345', orderDetails: 'some detail' },
        details: 'some detail',
        dissolutionDate: today,
        dissolutionType: 'administrative'
      })
    })
  })

  it('buildFreezeData: freezes an unfrozen business, unfreezes a frozen one', () => {
    expect(buildFreezeData(false)).toEqual({ freeze: true })
    expect(buildFreezeData(true)).toEqual({ freeze: false })
  })

  it('buildStaffFilingBody: business, header and the filing data under its type', () => {
    const business = {
      foundingDate: '2020-01-01T08:00:00+00:00',
      identifier: 'BC1234567',
      legalName: 'TEST LTD.',
      legalType: 'BC',
      state: 'ACTIVE'
    } as unknown as BusinessData

    expect(buildStaffFilingBody(business, FilingType.ADMIN_FREEZE, { freeze: true }, today)).toEqual({
      filing: {
        adminFreeze: { freeze: true },
        business: {
          foundingDate: '2020-01-01T08:00:00+00:00',
          identifier: 'BC1234567',
          legalName: 'TEST LTD.',
          legalType: 'BC',
          startDate: undefined
        },
        header: { date: today, name: 'adminFreeze' }
      }
    })
  })
})
