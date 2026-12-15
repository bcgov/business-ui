import { ref } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'

const identifier = 'BC1234567'
const draftFilingId = 987654
const fullName = 'Test User'

const mockInitFiling = vi.fn()
const mockSaveOrSubmitFiling = vi.fn()
const mockOpenFilingNotAllowedErrorModal = vi.fn()
const enabledFeatures = ref('migrated-agm-extension')
const mockGetFeatureFlag = vi.fn()

mockNuxtImport('useFiling', original => () => {
  const orig = typeof original === 'function' ? original() : {}
  return {
    ...orig,
    initFiling: mockInitFiling,
    saveOrSubmitFiling: mockSaveOrSubmitFiling
  }
})

const mockBusinessFolio = ref('')
const mockBusiness = {
  identifier,
  legalName: 'Test AGM Company Inc.',
  legalType: 'BC',
  foundingDate: '2025-01-15T12:00:00+00:00',
  goodStanding: true
}
mockNuxtImport('useBusinessStore', original => () => {
  const orig = typeof original === 'function' ? original() : {}
  return {
    ...orig,
    business: mockBusiness,
    businessIdentifier: identifier,
    get businessFolio() {
      return mockBusinessFolio.value
    }
  }
})

mockNuxtImport('useConnectAuth', () => () => ({ authUser: { value: { fullName } } }))

const mockIsStaff = ref(false)
mockNuxtImport('useIsStaff', () => () => mockIsStaff)

mockNuxtImport('useConnectLaunchDarkly', () => () => ({
  getFeatureFlag: mockGetFeatureFlag
}))

mockNuxtImport('useFilingModals', () => () => ({
  openFilingNotAllowedErrorModal: mockOpenFilingNotAllowedErrorModal
}))

function getDraftMock(agmExtension: Record<string, unknown>, folioNumber = '') {
  return {
    filing: {
      header: {
        name: FilingType.AGM_EXTENSION,
        filingId: draftFilingId,
        status: FilingStatus.DRAFT,
        folioNumber
      },
      business: { identifier, legalType: 'BC' },
      agmExtension
    },
    filedByStaff: true
  } as unknown as AgmExtensionDraftState
}

describe('useAgmExtensionStore', () => {
  let store: ReturnType<typeof useAgmExtensionStore>

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    mockBusiness.foundingDate = '2025-01-15T12:00:00+00:00'
    mockBusinessFolio.value = ''
    mockIsStaff.value = false
    enabledFeatures.value = 'migrated-agm-extension'
    mockGetFeatureFlag.mockImplementation(() => Promise.resolve(enabledFeatures.value))
    mockOpenFilingNotAllowedErrorModal.mockResolvedValue(undefined)
    mockInitFiling.mockResolvedValue({ draftFiling: undefined })
    mockSaveOrSubmitFiling.mockResolvedValue(undefined)
    store = useAgmExtensionStore()
  })

  it('initializes with empty AGM-extension answers and authorization defaults', () => {
    expect(store.formState).toMatchObject({
      isFirstAgm: null,
      year: '',
      prevAgmDate: '',
      isPrevExtension: null,
      prevExpiryDate: '',
      authorization: { isAuthorized: false, completingParty: '' }
    })
  })

  describe('init(businessId)', () => {
    it('initializes the filing when the migrated AGM Extension feature is enabled', async () => {
      await store.init(identifier)

      expect(mockGetFeatureFlag).toHaveBeenCalledWith(
        LDFlag.EnableNewFeature,
        '',
        'await'
      )
      expect(mockInitFiling).toHaveBeenCalledWith(
        identifier,
        FilingType.AGM_EXTENSION,
        { draftId: undefined }
      )
      expect(mockOpenFilingNotAllowedErrorModal).not.toHaveBeenCalled()
    })

    it('shows the not allowed modal and skips initialization when the feature is disabled', async () => {
      enabledFeatures.value = ''

      await store.init(identifier)

      expect(mockOpenFilingNotAllowedErrorModal).toHaveBeenCalledOnce()
      expect(mockInitFiling).not.toHaveBeenCalled()
      expect(store.initializing).toBe(false)
    })

    it('stays disabled when only other migrated features are enabled', async () => {
      enabledFeatures.value = 'migrated-annual-report, migrated-other-feature'

      await store.init(identifier)

      expect(mockOpenFilingNotAllowedErrorModal).toHaveBeenCalledOnce()
      expect(mockInitFiling).not.toHaveBeenCalled()
    })

    it('allows initialization when the AGM feature is included alongside other features', async () => {
      enabledFeatures.value = 'migrated-annual-report, migrated-agm-extension'

      await store.init(identifier)

      expect(mockInitFiling).toHaveBeenCalledOnce()
      expect(mockOpenFilingNotAllowedErrorModal).not.toHaveBeenCalled()
    })

    it('waits for the feature flag before initializing the filing', async () => {
      let resolveFeatureFlag!: (value: string) => void

      mockGetFeatureFlag.mockReturnValue(
        new Promise<string>((resolve) => {
          resolveFeatureFlag = resolve
        })
      )

      const initPromise = store.init(identifier)

      expect(mockGetFeatureFlag).toHaveBeenCalledWith(
        LDFlag.EnableNewFeature,
        '',
        'await'
      )
      expect(mockInitFiling).not.toHaveBeenCalled()
      expect(mockOpenFilingNotAllowedErrorModal).not.toHaveBeenCalled()

      resolveFeatureFlag('migrated-agm-extension')
      await initPromise

      expect(mockInitFiling).toHaveBeenCalledOnce()
      expect(mockOpenFilingNotAllowedErrorModal).not.toHaveBeenCalled()
    })
  })

  describe('original AGM deadline', () => {
    it('calculates the first AGM deadline as 18 months after incorporation', () => {
      store.formState.isFirstAgm = true

      expect(store.originalDeadline).toBe('2026-07-15')
    })

    it('sets the next AGM deadline to 15 months after the previous AGM if earlier than December 31', () => {
      Object.assign(store.formState, {
        isFirstAgm: false,
        year: '2026',
        prevAgmDate: '2025-01-15'
      })

      expect(store.originalDeadline).toBe('2026-04-15')
    })

    it('uses December 31 when it is earlier than 15 months after the previous AGM', () => {
      Object.assign(store.formState, {
        isFirstAgm: false,
        year: '2025',
        prevAgmDate: '2025-01-15'
      })

      expect(store.originalDeadline).toBe('2025-12-31')
    })

    it('does not calculate a subsequent AGM deadline without a valid previous AGM date', () => {
      Object.assign(store.formState, {
        isFirstAgm: false,
        year: '2025',
        prevAgmDate: ''
      })

      expect(store.originalDeadline).toBeUndefined()
    })

    it('does not calculate a deadline when the first-AGM selection has not been made', () => {
      store.formState.isFirstAgm = null

      expect(store.originalDeadline).toBeUndefined()
    })
  })

  describe('previous extension expiry date range', () => {
    it('uses the original AGM deadline as the minimum expiry date', () => {
      store.formState.isFirstAgm = true

      expect(store.prevExpiryDateMin).toBe('2026-07-15')
    })

    it('allows an expiry date up to 12 months after the original AGM deadline', () => {
      store.formState.isFirstAgm = true

      expect(store.prevExpiryDateMax).toBe('2027-07-15')
    })

    it('updates the expiry date range when the subsequent AGM year changes', () => {
      Object.assign(store.formState, {
        isFirstAgm: false,
        year: '2025',
        prevAgmDate: '2025-01-15'
      })

      expect(store.prevExpiryDateMin).toBe('2025-12-31')
      expect(store.prevExpiryDateMax).toBe('2026-12-31')

      store.formState.year = '2026'

      expect(store.prevExpiryDateMin).toBe('2026-04-15')
      expect(store.prevExpiryDateMax).toBe('2027-04-15')
    })

    it('updates the expiry date range when the previous AGM date changes', () => {
      Object.assign(store.formState, {
        isFirstAgm: false,
        year: '2026',
        prevAgmDate: '2025-01-15'
      })

      expect(store.prevExpiryDateMin).toBe('2026-04-15')
      expect(store.prevExpiryDateMax).toBe('2027-04-15')

      store.formState.prevAgmDate = '2025-06-01'

      expect(store.prevExpiryDateMin).toBe('2026-09-01')
      expect(store.prevExpiryDateMax).toBe('2027-09-01')
    })
  })

  it('hydrates current draft field names', async () => {
    mockInitFiling.mockResolvedValue({
      draftFiling: getDraftMock({
        isFirstAgm: false,
        year: '2025',
        prevAgmRefDate: '2025-02-01T08:00:00+00:00',
        extReqForAgmYear: true,
        expireDateCurrExt: '2026-05-01T08:00:00+00:00'
      }, 'SAVED-FOLIO')
    })

    await store.init(identifier, String(draftFilingId))

    expect(store.formState).toMatchObject({
      isFirstAgm: false,
      year: '2025',
      prevAgmDate: '2025-02-01',
      isPrevExtension: true,
      prevExpiryDate: '2026-05-01',
      folio: { folioNumber: 'SAVED-FOLIO' }
    })
    expect(store.initialFormState).toEqual(store.formState)
  })

  it('uses the business folio for a new filing when no draft folio exists', async () => {
    mockBusinessFolio.value = 'BUSINESS-FOLIO'

    await store.init(identifier)

    expect(store.formState.folio).toEqual({ folioNumber: 'BUSINESS-FOLIO' })
  })

  it('submits only the declared AGM extension request fields for a first AGM', async () => {
    await store.init(identifier)

    Object.assign(store.formState, {
      isFirstAgm: true,
      isPrevExtension: false,
      authorization: { isAuthorized: true, completingParty: '' }
    })

    await store.submit(true)

    const payload = mockSaveOrSubmitFiling.mock.calls[0]?.[1]

    expect(payload.filing.agmExtension).toEqual({
      year: '2025',
      isFirstAgm: true,
      extReqForAgmYear: false
    })

    expect(payload.filing.header).toMatchObject({
      name: FilingType.AGM_EXTENSION,
      authorizationReceived: true
    })
  })

  it('submits only the declared AGM extension request fields for a subsequent AGM', async () => {
    await store.init(identifier)

    Object.assign(store.formState, {
      isFirstAgm: false,
      year: '2026',
      prevAgmDate: '2025-01-15',
      isPrevExtension: true,
      prevExpiryDate: '2026-05-01'
    })

    await store.submit(true)

    const payload = mockSaveOrSubmitFiling.mock.calls[0]?.[1]

    expect(payload.filing.agmExtension).toEqual({
      year: '2026',
      isFirstAgm: false,
      extReqForAgmYear: true,
      prevAgmRefDate: '2025-01-15',
      expireDateCurrExt: '2026-05-01'
    })
  })

  it('submits an AGM extension request when the maximum cumulative extension has already been reached', async () => {
    await store.init(identifier)

    Object.assign(store.formState, {
      isFirstAgm: true,
      isPrevExtension: true,
      prevExpiryDate: '2027-07-15',
      authorization: { isAuthorized: true, completingParty: '' }
    })

    await store.submit(true)

    expect(mockSaveOrSubmitFiling).toHaveBeenCalled()

    expect(mockSaveOrSubmitFiling.mock.calls[0]?.[1].filing.agmExtension).toEqual({
      year: '2025',
      isFirstAgm: true,
      extReqForAgmYear: true,
      expireDateCurrExt: '2027-07-15'
    })
  })

  it('submits an AGM extension request when the current AGM deadline has expired', async () => {
    await store.init(identifier)

    Object.assign(store.formState, {
      isFirstAgm: false,
      year: '2020',
      prevAgmDate: '2019-01-01',
      isPrevExtension: false,
      authorization: { isAuthorized: true, completingParty: '' }
    })

    await store.submit(true)

    expect(mockSaveOrSubmitFiling).toHaveBeenCalled()

    expect(mockSaveOrSubmitFiling.mock.calls[0]?.[1].filing.agmExtension).toEqual({
      year: '2020',
      isFirstAgm: false,
      extReqForAgmYear: false,
      prevAgmRefDate: '2019-01-01'
    })
  })

  it('uses the completing party as certifiedBy for staff submissions', async () => {
    mockIsStaff.value = true
    await store.init(identifier)
    store.currentDate = '2026-03-05'
    Object.assign(store.formState, {
      isFirstAgm: true,
      isPrevExtension: false,
      authorization: { isAuthorized: true, completingParty: '  Jane Smith  ' }
    })

    await store.submit(true)

    expect(mockSaveOrSubmitFiling.mock.calls[0]?.[1].filing.header.certifiedBy).toBe('Jane Smith')
  })

  it('updates the resumed draft without posting a new filing', async () => {
    mockInitFiling.mockResolvedValue({
      draftFiling: getDraftMock({
        isFirstAgm: true,
        year: '2025',
        extReqForAgmYear: false
      })
    })
    await store.init(identifier, String(draftFilingId))

    await store.submit(false)

    expect(mockSaveOrSubmitFiling).toHaveBeenCalledWith(
      identifier,
      expect.any(Object),
      { isSubmission: false, draftId: draftFilingId }
    )
    expect(mockSaveOrSubmitFiling.mock.calls[0]?.[1].filing.header.authorizationReceived).toBeUndefined()
  })
})
