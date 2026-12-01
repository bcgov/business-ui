import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { mockRtc } from '../setup'

const identifier = 'BC1234567'
const baseBusiness = {
  foundingDate: '2020-03-15T08:00:00+00:00',
  identifier,
  inLiquidation: false,
  legalName: 'TEST DASHBOARD LTD.',
  legalType: CorpTypeCd.BENEFIT_COMPANY,
  state: EntityState.ACTIVE,
  taxId: '123456789BC0001'
} as BusinessData

const mockGetStateReason = vi.fn()
mockNuxtImport('useBusinessStateReason', () => () => ({ getStateReason: mockGetStateReason }))

const mockColinBusinesses = ref<string[]>([])
mockNuxtImport('useConnectLaunchDarkly', () => () => ({
  getFeatureFlag: (flag: string) => computed(() =>
    flag === LDFlag.BusinessesToManageInColin ? mockColinBusinesses.value : undefined)
}))

type BootstrapResponse = FilingGetByIdResponse<BootstrapFiling>

describe('useDashboardTombstone', () => {
  const loading = ref(false)

  // the bootstrap store needs a component context (useI18n), so the composable runs in one
  const setup = async (business?: Partial<BusinessData>, contact?: ContactPoint, bootstrap?: BootstrapResponse) => {
    await mountSuspended(defineComponent({
      setup() {
        const businessStore = useBusinessStore()
        const bootstrapStore = useBusinessBootstrapStore()
        if (business) {
          businessStore.business = { ...baseBusiness, ...business }
          businessStore.businessContact = contact
        }
        bootstrapStore.bootstrapFiling = bootstrap
        useDashboardTombstone(loading)
        return () => null
      }
    }))
    await flushPromises()
    return useConnectTombstone().tombstone.value
  }

  const sideDetail = (tombstone: ConnectTombstoneState, name: string) =>
    (tombstone.sideDetails as DashboardSideDetail[]).find(detail => detail.name === name)

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    useConnectTombstone().$reset()
    loading.value = false
    mockColinBusinesses.value = []
    mockGetStateReason.mockResolvedValue('')
  })

  it('shows the business name, type and non-firm side details', async () => {
    const tombstone = await setup({}, { email: 'test@example.com', phone: '(250) 555-1234', extension: 12 })

    expect(tombstone.title).toEqual({ as: 'h1', text: 'TEST DASHBOARD LTD.' })
    expect(tombstone.subtitles).toEqual([{ text: 'BC Benefit Company' }])
    expect(tombstone.details).toEqual([])
    expect(tombstone.sideDetails.map(detail => [detail.label, detail.value])).toEqual([
      ['Business Number', '123456789BC0001'],
      ['Incorporation Number', identifier],
      ['Email', 'test@example.com'],
      ['Phone', '(250) 555-1234 Ext: 12']
    ])
  })

  it('shows the registration date and number for a firm', async () => {
    const tombstone = await setup({ legalType: CorpTypeCd.SOLE_PROP, taxId: undefined })

    expect(tombstone.sideDetails.map(detail => [detail.label, detail.value])).toEqual([
      ['Registration Date', 'March 15, 2020'],
      ['Registration Number', identifier],
      ['Business Number', 'Not Available'],
      ['Email', 'Not Available'],
      ['Phone', 'Not Available']
    ])
  })

  it('links the contact details to the business profile page', async () => {
    const tombstone = await setup({})

    expect(sideDetail(tombstone, 'email')?.changeTo).toBe(`${mockRtc.authWebUrl}businessprofile`)
    expect(sideDetail(tombstone, 'phone')?.changeTo).toBe(`${mockRtc.authWebUrl}businessprofile`)
    expect(sideDetail(tombstone, 'business-number')?.changeTo).toBeUndefined()
  })

  it('does not offer the contact change for a business managed in COLIN', async () => {
    mockColinBusinesses.value = [identifier]

    const tombstone = await setup({})

    expect(sideDetail(tombstone, 'email')?.changeTo).toBeUndefined()
    expect(sideDetail(tombstone, 'phone')?.changeTo).toBeUndefined()
  })

  it('shows the historical badge with the state reason', async () => {
    mockGetStateReason.mockResolvedValue('Voluntary Dissolution – January 15, 2026')

    const tombstone = await setup({ state: EntityState.HISTORICAL })

    expect(tombstone.details).toEqual([
      { badge: { label: 'HISTORICAL' } },
      { text: 'Voluntary Dissolution – January 15, 2026' }
    ])
  })

  it('shows the in liquidation badge for an active business', async () => {
    const tombstone = await setup({ inLiquidation: true })

    expect(tombstone.details).toEqual([{ badge: { color: 'warning', label: 'IN LIQUIDATION' } }])
  })

  it('shows the limited restoration badge and expiry', async () => {
    const tombstone = await setup({ restorationExpiryDate: '2027-01-15' })

    expect(tombstone.details).toEqual([{ badge: { label: 'LIMITED RESTORATION' } }])
    expect(tombstone.subtitles).toEqual([{ text: 'BC Benefit Company' }, { text: 'Active until January 15, 2027' }])
  })

  it('ignores the restoration expiry once the business is historical', async () => {
    const tombstone = await setup({ restorationExpiryDate: '2027-01-15', state: EntityState.HISTORICAL })

    expect(tombstone.details).toEqual([{ badge: { label: 'HISTORICAL' } }])
    expect(tombstone.subtitles).toEqual([{ text: 'BC Benefit Company' }])
  })

  it('shows the temp registration filing and name request', async () => {
    const tombstone = await setup(undefined, undefined, {
      filing: {
        business: { identifier: 'T1234567ab', legalType: CorpTypeCd.BENEFIT_COMPANY },
        header: { name: FilingType.INCORPORATION_APPLICATION, status: FilingStatus.COMPLETED },
        incorporationApplication: {
          nameRequest: { legalName: 'TEMP BEN INC.', legalType: CorpTypeCd.BENEFIT_COMPANY, nrNumber: 'NR 1234567' }
        }
      }
    } as BootstrapResponse)

    expect(tombstone.title.text).toBe('TEMP BEN INC.')
    expect(tombstone.subtitles).toEqual([{ text: 'BC Benefit Company Incorporation Application' }])
    expect(tombstone.sideDetails).toEqual([{ label: 'Name Request', name: 'name-request', value: 'NR 1234567' }])
  })

  it('mirrors the loading state', async () => {
    const tombstone = await setup({})
    expect(tombstone.loading).toBe(false)

    loading.value = true
    await flushPromises()

    expect(useConnectTombstone().tombstone.value.loading).toBe(true)
  })
})
