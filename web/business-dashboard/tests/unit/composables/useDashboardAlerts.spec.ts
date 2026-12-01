import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'

const mockReceivers = ref<OrgPerson[]>([])
mockNuxtImport('useDashboardParties', () => () => ({
  isPending: ref(false),
  withRole: (roleType: RoleType) => roleType === RoleType.RECEIVER ? mockReceivers.value : []
}))

const missingInfo = (data?: BusinessWarning['data']): BusinessWarning =>
  ({ code: '', data, message: '', warningType: ApiWarningType.MISSING_REQUIRED_BUSINESS_INFO })

describe('useDashboardAlerts', () => {
  const alertTypes = (business: Partial<BusinessData>) => {
    useBusinessStore().business = {
      goodStanding: true, identifier: 'BC1234567', legalType: CorpTypeCd.BENEFIT_COMPANY, warnings: [], ...business
    } as BusinessData
    return useDashboardAlerts().alerts.value.map(alert => alert.alertType)
  }

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    mockReceivers.value = []
  })

  it('has no alerts for a business without any', () => {
    expect(alertTypes({})).toEqual([])
  })

  it('passes the layer alerts through', () => {
    expect(alertTypes({ adminFreeze: true, goodStanding: false }))
      .toEqual([BusinessAlert.FROZEN, BusinessAlert.GOODSTANDING])
  })

  it('adds receivership for a current receiver, after the layer alerts', () => {
    mockReceivers.value = [{ officer: { organizationName: 'RECEIVER INC.' }, roles: [] } as unknown as OrgPerson]

    expect(alertTypes({ adminFreeze: true })).toEqual([BusinessAlert.FROZEN, BusinessAlert.RECEIVERSHIP])
    const receivership = useDashboardAlerts().alerts.value.at(-1)
    expect(receivership?.label).toBe('Receiver/Receiver Manager filed against this company')
    expect(receivership?.showContact).toBe(true)
  })

  it.each([
    ['office address only', [missingInfo({ officeType: 'registeredOffice' as OfficeType })], []],
    ['director address only', [missingInfo({ partyId: 1 })], []],
    ['something the to-do does not list', [missingInfo()], [BusinessAlert.MISSINGINFO]],
    ['both kinds', [missingInfo({ partyId: 1 }), missingInfo()], [BusinessAlert.MISSINGINFO]]
  ])('missing information: %s', (_case, warnings, expected) => {
    expect(alertTypes({ warnings })).toEqual(expected)
  })
})
