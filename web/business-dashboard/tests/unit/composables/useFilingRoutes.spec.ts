import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { mockRtc } from '../setup'

const identifier = 'BC1234567'

const mockNewFeatures = ref('')
mockNuxtImport('useConnectLaunchDarkly', () => () => ({
  getFeatureFlag: (flag: string) => computed(() =>
    flag === LDFlag.EnableNewFeature ? mockNewFeatures.value : undefined)
}))

describe('useFilingRoutes', () => {
  const routes = (legalType: CorpTypeCd) => {
    useBusinessStore().business = { identifier, legalType } as BusinessData
    return useFilingRoutes()
  }

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    mockNewFeatures.value = ''
    mockRtc.businessFilingsUrl = 'http://filings/'
    mockRtc.personRolesUrl = 'http://person-roles/'
    useConnectAccountStore().currentAccount = { id: 123 } as ConnectAccount
  })

  it('company: address and director changes go to the filings app', () => {
    const { addressChangeUrl, partyChangeUrl } = routes(CorpTypeCd.BENEFIT_COMPANY)

    expect(addressChangeUrl.value)
      .toBe(`http://filings/${identifier}/standalone-addresses?accountid=123&businessid=${identifier}&filingId=0`)
    expect(partyChangeUrl.value)
      .toBe(`http://filings/${identifier}/standalone-directors?accountid=123&businessid=${identifier}&filingId=0`)
  })

  it('firm: both changes go to the change of registration in the edit app', () => {
    const { addressChangeUrl, partyChangeUrl } = routes(CorpTypeCd.SOLE_PROP)
    const url = `http://edit/${identifier}/change?accountid=123&businessid=${identifier}`

    expect(addressChangeUrl.value).toBe(url)
    expect(partyChangeUrl.value).toBe(url)
  })

  it.each([
    ['company with its flag', CorpTypeCd.BC_COMPANY, 'migrated-director-change', true],
    ['company with the coop flag', CorpTypeCd.BC_COMPANY, 'migrated-director-change-coop', false],
    ['coop with its flag', CorpTypeCd.COOP, 'other,migrated-director-change-coop', true],
    ['coop with the company flag', CorpTypeCd.COOP, 'migrated-director-change', false],
    ['firm with both flags', CorpTypeCd.PARTNERSHIP, 'migrated-director-change,migrated-director-change-coop', false]
  ])('director change in person-roles: %s', (_case, legalType, features, isMigrated) => {
    mockNewFeatures.value = features

    const url = routes(legalType).partyChangeUrl.value

    expect(url.startsWith(`http://person-roles/manage-directors/${identifier}?`)).toBe(isMigrated)
  })
})
