import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

const business = {
  foundingDate: '2020-03-15T08:00:00+00:00',
  identifier: 'BC1234567',
  legalName: 'TEST LTD.',
  legalType: CorpTypeCd.BC_COMPANY,
  state: EntityState.ACTIVE
} as BusinessData

const mockGoToFiling = vi.fn()
const mockMigrated = ref<string[]>([])
mockNuxtImport('useFilingRoutes', () => () => ({
  goToFiling: mockGoToFiling,
  isMigrated: (feature: string) => mockMigrated.value.includes(feature)
}))

const mockColin = ref(false)
const mockVisible = ref<string[]>([])
mockNuxtImport('useDashboardActions', () => () => ({
  can: () => true,
  isManagedInColin: computed(() => mockColin.value),
  isVisible: (action: string) => mockVisible.value.includes(action)
}))

const mockCreateDraftFiling = vi.fn()
mockNuxtImport('useDashboardService', () => () => ({ createDraftFiling: mockCreateDraftFiling }))

const mockErrorModalOpen = vi.fn()
mockNuxtImport('useModal', () => () => ({ errorModal: { open: mockErrorModalOpen } }))

describe('useStaffFilings', () => {
  const setup = (overrides: Partial<BusinessData> = {}, permissions = [AuthorizedAction.STAFF_FILINGS]) => {
    useBusinessStore().business = { ...business, ...overrides }
    useBusinessPermissionsStore().authorizedActions = permissions
    return useStaffFilings()
  }

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    mockColin.value = false
    mockMigrated.value = []
    mockVisible.value = ['courtOrder', 'registrarsNotation']
    mockCreateDraftFiling.mockResolvedValue(999001)
  })

  describe('menu', () => {
    it('items plus the two groups for a staff user on a base company', () => {
      expect(setup().menu.value.map(entry => entry.id))
        .toEqual(['registrarsNotation', 'courtOrder', 'receiverFilings', 'liquidatorFilings'])
    })

    it('no groups for a firm or without STAFF_FILINGS', () => {
      expect(setup({ legalType: CorpTypeCd.SOLE_PROP }).menu.value.map(entry => entry.id))
        .toEqual(['registrarsNotation', 'courtOrder'])
      expect(setup({}, []).menu.value.map(entry => entry.id)).toEqual(['registrarsNotation', 'courtOrder'])
    })

    it('empty when the business is managed in COLIN', () => {
      mockColin.value = true

      expect(setup().menu.value).toEqual([])
    })

    it('AGM extension once its feature is migrated', () => {
      mockVisible.value = ['courtOrder', 'staffAgmExtension']
      const { menu } = setup()

      expect(menu.value.map(entry => entry.id)).toEqual(['courtOrder', 'receiverFilings', 'liquidatorFilings'])

      mockMigrated.value = ['migrated-agm-extension']

      expect(menu.value.map(entry => entry.id))
        .toEqual(['courtOrder', 'staffAgmExtension', 'receiverFilings', 'liquidatorFilings'])
    })
  })

  it('AGM extension opens the corps page', async () => {
    await setup().run('staffAgmExtension')

    expect(mockGoToFiling).toHaveBeenCalledWith('agmExtension', { isMigrated: true })
  })

  describe('court order', () => {
    it('legacy filings app when the feature is not migrated', async () => {
      await setup().run('courtOrder')

      expect(mockCreateDraftFiling).not.toHaveBeenCalled()
      expect(mockGoToFiling).toHaveBeenCalledWith('courtOrder')
    })

    it('legacy filings app for a non-base company even when migrated', async () => {
      mockMigrated.value = ['migrated-court-order']

      await setup({ legalType: CorpTypeCd.COOP }).run('courtOrder')

      expect(mockCreateDraftFiling).not.toHaveBeenCalled()
      expect(mockGoToFiling).toHaveBeenCalledWith('courtOrder')
    })

    it('base company, migrated: creates a draft and opens it in corps', async () => {
      mockMigrated.value = ['migrated-court-order']

      await setup().run('courtOrder')

      expect(mockCreateDraftFiling).toHaveBeenCalledWith(
        expect.objectContaining({ identifier: 'BC1234567' }), FilingType.COURT_ORDER, {}
      )
      expect(mockGoToFiling).toHaveBeenCalledWith('courtOrder', { filingId: 999001, isMigrated: true })
    })

    it('a failed draft shows the error modal and goes nowhere', async () => {
      mockMigrated.value = ['migrated-court-order']
      const error = new Error('oops')
      mockCreateDraftFiling.mockRejectedValue(error)
      vi.spyOn(console, 'error').mockImplementation(() => {})

      await setup().run('courtOrder')

      expect(mockGoToFiling).not.toHaveBeenCalled()
      expect(mockErrorModalOpen).toHaveBeenCalledWith({ error, i18nPrefix: 'modal.staffFiling.draftError' })
    })
  })

  it.each([
    ['restoration', null, 'restoration'],
    ['limitedRestorationExtension', FilingSubType.LIMITED_RESTORATION_EXTENSION, 'limitedRestorationExtension'],
    ['limitedRestorationToFull', FilingSubType.LIMITED_RESTORATION_TO_FULL, 'limitedRestorationToFull']
  ] as Array<[StaffFilingAction, FilingSubType | null, string]>)(
    '%s: a restoration draft of that type, then its route',
    async (action, type, route) => {
      await setup().run(action)

      expect(mockCreateDraftFiling).toHaveBeenCalledWith(expect.anything(), FilingType.RESTORATION, { type })
      expect(mockGoToFiling).toHaveBeenCalledWith(route, { filingId: 999001 })
    }
  )

  it('receiver and liquidator items open person-roles with their sub-type', async () => {
    const { run } = setup()

    await run('ceaseReceiver')
    await run('liquidationReport')

    expect(mockGoToFiling).toHaveBeenNthCalledWith(1, 'manageReceivers', { subType: FilingSubType.CEASE_RECEIVER })
    expect(mockGoToFiling)
      .toHaveBeenNthCalledWith(2, 'manageLiquidators', { subType: FilingSubType.LIQUIDATION_REPORT })
  })

  it.each([
    ['registrarsNotation', FilingType.REGISTRARS_NOTATION],
    ['registrarsOrder', FilingType.REGISTRARS_ORDER],
    ['administrativeDissolution', FilingType.DISSOLUTION],
    ['putBackOn', FilingType.PUT_BACK_ON],
    ['freezeUnfreeze', FilingType.ADMIN_FREEZE]
  ] as Array<[StaffFilingAction, FilingType]>)('%s opens its modal', async (action, filingType) => {
    const { openFormType, run } = setup()

    await run(action)
    await flushPromises()

    expect(openFormType.value).toBe(filingType)
    expect(mockGoToFiling).not.toHaveBeenCalled()
  })
})
