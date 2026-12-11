import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { setActivePinia, createPinia } from 'pinia'
import {
  DRAFT_FILING_ID,
  getDraftFilingMock,
  mockInitFiling,
  mockLogBlockedSubmission,
  mockPostFiling,
  mockSaveOrUpdateDraftFiling,
  resetFilingStoreMocks
} from '#test-mocks/filing-store'

mockNuxtImport('useBusinessService', async () => {
  const { makeBusinessServiceMock } = await import('#test-mocks/filing-store')
  return () => ({
    ...makeBusinessServiceMock(),
    getFiling: vi.fn().mockResolvedValue(undefined),
    getAddresses: vi.fn().mockResolvedValue(undefined),
    getCourtOrders: vi.fn().mockResolvedValue([]),
    getBusinessExtended: vi.fn().mockResolvedValue(undefined)
  })
})
mockNuxtImport('useConnectFeeStore', async () => (await import('#test-mocks/filing-store')).makeFeeStoreMock)
mockNuxtImport('useConnectAuth', async () => (await import('#test-mocks/filing-store')).makeConnectAuthMock)
mockNuxtImport('useConnectAccountStore', async () => (await import('#test-mocks/filing-store')).makeAccountStoreMock)
mockNuxtImport('useFiling', async original => (await import('#test-mocks/filing-store')).makeFilingMock(original))
mockNuxtImport('logBlockedSubmission', async () => (await import('#test-mocks/filing-store')).mockLogBlockedSubmission)
mockNuxtImport('useBusinessStore', async (original) => {
  const { makeBusinessStoreMock } = await import('#test-mocks/filing-store')
  return () => ({
    ...makeBusinessStoreMock(original)(),
    businessContact: { email: 'business@example.com', phone: '(250) 555-1234', extension: '' }
  })
})

const identifier = 'BC1234567'

const buildDraft = (overrides: { header?: Record<string, unknown>, body?: Record<string, unknown> } = {}) =>
  getDraftFilingMock<CorrectionDraftState>({
    filingName: FilingType.CORRECTION,
    bodyKey: 'correction',
    header: overrides.header,
    body: {
      correctedFilingId: 111,
      correctedFilingType: FilingType.CHANGE_OF_DIRECTORS,
      correctedFilingDate: '2026-01-01',
      type: CorrectionType.STAFF,
      comment: '',
      ...overrides.body
    }
  })

/** The payload of whichever save / submit path the store took. */
const getSentPayload = () =>
  (mockSaveOrUpdateDraftFiling.mock.calls[0]?.[1]
    ?? mockPostFiling.mock.calls[0]?.[1]
    ?? mockLogBlockedSubmission.mock.calls[0]?.[0])

describe('useCorrectionStore - document delivery completing party email', () => {
  let store: ReturnType<typeof useCorrectionStore>

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    resetFilingStoreMocks()
    mockInitFiling.mockResolvedValue({ draftFiling: buildDraft() })
    mockSaveOrUpdateDraftFiling.mockResolvedValue(buildDraft())
    store = useCorrectionStore()
  })

  it.each([true, false])('sends the completing party email as header.documentOptionalEmail (submit=%s)',
    async (isSubmission) => {
      await store.init(identifier, String(DRAFT_FILING_ID))
      store.formState.documentDelivery!.completingPartyEmail = 'completing.party@example.com'

      await store.submit(isSubmission)

      expect(getSentPayload().filing.header.documentOptionalEmail).toBe('completing.party@example.com')
    })

  it('omits documentOptionalEmail when no completing party email is entered', async () => {
    await store.init(identifier, String(DRAFT_FILING_ID))

    await store.submit(false)

    expect(getSentPayload().filing.header.documentOptionalEmail).toBeUndefined()
  })

  it('hydrates the completing party email from the draft header', async () => {
    mockInitFiling.mockResolvedValue({
      draftFiling: buildDraft({ header: { documentOptionalEmail: 'resumed@example.com' } })
    })

    await store.init(identifier, String(DRAFT_FILING_ID))

    expect(store.formState.documentDelivery!.completingPartyEmail).toBe('resumed@example.com')
  })
})
