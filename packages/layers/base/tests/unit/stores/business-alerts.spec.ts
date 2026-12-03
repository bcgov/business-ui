import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

const warning = (warningType: ApiWarningType): BusinessWarning => ({ code: '', message: '', warningType })

describe('useBusinessStore businessAlerts', () => {
  const alertTypes = (business: Partial<BusinessData>) => {
    const store = useBusinessStore()
    store.business = { goodStanding: true, legalType: CorpTypeCd.BC_COMPANY, warnings: [], ...business } as BusinessData
    return store.businessAlerts.map(alert => alert.alertType)
  }

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
  })

  it('shows the compliance alert for a compliance warning', () => {
    const store = useBusinessStore()

    expect(alertTypes({ warnings: [warning(ApiWarningType.COMPLIANCE)] })).toEqual([BusinessAlert.COMPLIANCE])
    expect(store.businessAlerts[0]).toMatchObject({
      contentExtra: [],
      label: 'This business is not in compliance',
      showContact: true
    })
  })

  it('shows the liquidation alert with a red icon', () => {
    const store = useBusinessStore()

    expect(alertTypes({ inLiquidation: true })).toEqual([BusinessAlert.LIQUIDATION])
    expect(store.businessAlerts[0]?.ui).toEqual({ leadingIcon: 'text-error' })
  })

  it('shows not in good standing when the flag is false', () => {
    expect(alertTypes({ goodStanding: false })).toEqual([BusinessAlert.GOODSTANDING])
  })

  it.each([
    CorpTypeCd.CEMETERY,
    CorpTypeCd.LIBRARY,
    CorpTypeCd.PARISHES,
    CorpTypeCd.PENSION_FUND_SOCIETY,
    CorpTypeCd.RAILWAYS,
    CorpTypeCd.SOCIETY_BRANCH,
    CorpTypeCd.TRAMWAYS,
    CorpTypeCd.XPRO_COOP
  ])('ignores the good standing flag for %s, but not a warning', (legalType) => {
    expect(alertTypes({ goodStanding: false, legalType })).toEqual([])
    expect(alertTypes({ goodStanding: false, legalType, warnings: [warning(ApiWarningType.NOT_IN_GOOD_STANDING)] }))
      .toEqual([BusinessAlert.GOODSTANDING])
  })

  it.each([CorpTypeCd.COOP, CorpTypeCd.BENEFIT_COMPANY, CorpTypeCd.SOLE_PROP, CorpTypeCd.SOCIETY])(
    'keeps the good standing flag for %s',
    (legalType) => {
      expect(alertTypes({ goodStanding: false, legalType })).toEqual([BusinessAlert.GOODSTANDING])
    }
  )
})
