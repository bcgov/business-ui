// NB: Only testing options definitions here - query definitions are simply returning the options wrapped by useQuery
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { mockAuthApi, mockBusinessApi } from '../../setup'

const mockKeys = {
  addresses: vi.fn(),
  authInfo: vi.fn(),
  authorizedActions: vi.fn(),
  business: vi.fn(),
  businessExt: vi.fn(),
  bootstrapFiling: vi.fn(),
  courtOrders: vi.fn(),
  document: vi.fn(),
  filing: vi.fn(),
  filingChanges: vi.fn(),
  filingComments: vi.fn(),
  filingDocumentUrls: vi.fn(),
  filingValidateSection: vi.fn(),
  ledger: vi.fn(),
  linkedNameRequest: vi.fn(),
  parties: vi.fn(),
  review: vi.fn(),
  reviews: vi.fn(),
  shareClasses: vi.fn(),
  tasks: vi.fn()
}

mockNuxtImport('useBusinessQueryKeys', () => {
  return () => ({
    keys: mockKeys,
    base: ['business', 'ACC123']
  })
})

describe('useBusinessQuery', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const businessId = 'BC123'
  const DEFAULT_STALE_TIME = 60000

  it('addressesOptions should have correct config', () => {
    const { addressesOptions } = useBusinessQuery()

    const options = addressesOptions(businessId)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`businesses/${businessId}/addresses`, { query: undefined })
    expect(mockKeys.addresses).toHaveBeenCalledWith(businessId, undefined)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const withQuery = addressesOptions(businessId, { date: '2026-01-01' })
    withQuery.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(
      `businesses/${businessId}/addresses`,
      { query: { date: '2026-01-01' } }
    )
    expect(mockKeys.addresses).toHaveBeenCalledWith(businessId, { date: '2026-01-01' })

    const custom = addressesOptions(businessId, undefined, {
      enabled: false,
      staleTime: 30000
    })
    expect(custom.enabled).toBe(false)
    expect(custom.staleTime).toBe(30000)
  })

  it('authorizedActionsOptions should have correct config', () => {
    const { authorizedActionsOptions } = useBusinessQuery()

    const options = authorizedActionsOptions(businessId)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith('/permissions')
    expect(mockKeys.authorizedActions).toHaveBeenCalledWith(businessId)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = authorizedActionsOptions(businessId, { enabled: false })
    expect(custom.enabled).toBe(false)
  })

  it('businessOptions should have correct config', () => {
    const { businessOptions } = useBusinessQuery()

    // slim only fetch
    const slim = businessOptions(businessId, true, false)
    slim.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(
      `businesses/${businessId}`, { query: { slim: true } })
    expect(mockKeys.business).toHaveBeenCalledWith(businessId, true, false)
    expect(slim.staleTime).toBe(DEFAULT_STALE_TIME)

    // public only fetch
    const publicData = businessOptions(businessId, false, true)
    publicData.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(
      `businesses/${businessId}/public`, { query: undefined })
    expect(mockKeys.business).toHaveBeenCalledWith(businessId, false, true)
    expect(publicData.staleTime).toBe(DEFAULT_STALE_TIME)

    // slim and public fetch
    const slimPublic = businessOptions(businessId, true, true)
    slimPublic.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(
      `businesses/${businessId}/public`, { query: { slim: true } })
    expect(mockKeys.business).toHaveBeenCalledWith(businessId, true, true)
    expect(publicData.staleTime).toBe(DEFAULT_STALE_TIME)

    // full fetch
    const full = businessOptions(businessId, false, false)
    full.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`businesses/${businessId}`, { query: undefined })
    expect(mockKeys.business).toHaveBeenCalledWith(businessId, false, false)
    expect(full.staleTime).toBe(DEFAULT_STALE_TIME)

    // custom options
    const custom = businessOptions(businessId, false, false, {
      enabled: false,
      staleTime: 500
    })
    expect(custom.enabled).toBe(false)
    expect(custom.staleTime).toBe(500)
    expect(mockKeys.business).toHaveBeenLastCalledWith(businessId, false, false)
  })

  it('businessExtOptions should have correct config', () => {
    const { businessExtOptions } = useBusinessQuery()

    // basic
    const basic = businessExtOptions(businessId)
    basic.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(
      `businesses/${businessId}/extended`, { query: undefined })
    expect(mockKeys.businessExt).toHaveBeenCalledWith(businessId, false, undefined)
    expect(basic.staleTime).toBe(DEFAULT_STALE_TIME)

    // forCorrection
    const forCorrection = businessExtOptions(businessId, true)
    forCorrection.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(
      `businesses/${businessId}/extended`, { query: { forCorrection: true } })
    expect(mockKeys.businessExt).toHaveBeenCalledWith(businessId, true, undefined)
    expect(forCorrection.staleTime).toBe(DEFAULT_STALE_TIME)

    // forCorrection with filing type
    const forCorrectionAndFiling = businessExtOptions(businessId, true, FilingType.CHANGE_OF_DIRECTORS)
    forCorrectionAndFiling.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(
      `businesses/${businessId}/extended/${FilingType.CHANGE_OF_DIRECTORS}`, { query: { forCorrection: true } })
    expect(mockKeys.businessExt).toHaveBeenCalledWith(businessId, true, FilingType.CHANGE_OF_DIRECTORS)
    expect(forCorrectionAndFiling.staleTime).toBe(DEFAULT_STALE_TIME)

    // custom options
    const custom = businessExtOptions(businessId, false, undefined, {
      enabled: false,
      staleTime: 500
    })
    expect(custom.enabled).toBe(false)
    expect(custom.staleTime).toBe(500)
    expect(mockKeys.businessExt).toHaveBeenLastCalledWith(businessId, false, undefined)
  })

  it('courtOrdersOptions should have correct config', () => {
    const { courtOrdersOptions } = useBusinessQuery()

    const options = courtOrdersOptions(businessId)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`businesses/${businessId}/court-orders`)
    expect(mockKeys.courtOrders).toHaveBeenCalledWith(businessId)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = courtOrdersOptions(businessId, {
      enabled: false,
      staleTime: 30000
    })
    expect(custom.enabled).toBe(false)
    expect(custom.staleTime).toBe(30000)
  })

  it('documentOptions should have correct config', () => {
    const { documentOptions } = useBusinessQuery()
    const url = 'https://api.example.com/download'

    const options = documentOptions(url)

    expect(options.staleTime).toBe(0)
    expect(options.gcTime).toBe(0)

    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith('', {
      baseURL: url,
      responseType: 'blob' as 'json',
      headers: { Accept: 'application/pdf' }
    })

    expect(mockKeys.document).toHaveBeenCalledWith(url)

    const custom = documentOptions(url, { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
  })

  it('bootstrapFilingOptions should have correct config', () => {
    const { bootstrapFilingOptions } = useBusinessQuery()
    const tempId = 'T1234567'

    const options = bootstrapFilingOptions(tempId)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(
      `businesses/${tempId}/filings`,
      { retry: 3, retryDelay: 1500, retryStatusCodes: [401, 403] }
    )
    expect(mockKeys.bootstrapFiling).toHaveBeenCalledWith(tempId)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = bootstrapFilingOptions('123', { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
    expect(mockKeys.bootstrapFiling).toHaveBeenCalledWith('123')
  })

  it('filingOptions should have correct config', () => {
    const { filingOptions } = useBusinessQuery()
    const filingId = 123

    const options = filingOptions(businessId, filingId)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(
      `businesses/${businessId}/filings/${filingId}`,
      { query: undefined }
    )
    expect(mockKeys.filing).toHaveBeenCalledWith(businessId, filingId, false)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = filingOptions(businessId, '12345', false, { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
    expect(mockKeys.filing).toHaveBeenCalledWith(businessId, '12345', false)

    const publicOptions = filingOptions(businessId, filingId, true)
    publicOptions.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(
      `businesses/${businessId}/filings/${filingId}`,
      { query: { public: true } }
    )
    expect(mockKeys.filing).toHaveBeenCalledWith(businessId, filingId, true)
  })

  it('filingChangesOptions should always be fresh', () => {
    const { filingChangesOptions } = useBusinessQuery()

    const options = filingChangesOptions(businessId, 55)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`businesses/${businessId}/filings/55/changes`)
    expect(mockKeys.filingChanges).toHaveBeenCalledWith(businessId, 55)
    expect(options.staleTime).toBe(0)
  })

  it('filingCommentsOptions should have correct config', () => {
    const { filingCommentsOptions } = useBusinessQuery()
    const externalUrl = 'https://api.legal.gov/comments/v1'

    const options = filingCommentsOptions(externalUrl)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith('', { baseURL: externalUrl })
    expect(mockKeys.filingComments).toHaveBeenCalledWith(externalUrl)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = filingCommentsOptions(externalUrl, { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
    expect(mockKeys.filingComments).toHaveBeenCalledWith(externalUrl)
  })

  it('filingDocumentUrlsOptions should have correct config', () => {
    const { filingDocumentUrlsOptions } = useBusinessQuery()
    const filingId = '999'

    const options = filingDocumentUrlsOptions(businessId, filingId)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`businesses/${businessId}/filings/${filingId}/documents`)
    expect(mockKeys.filingDocumentUrls).toHaveBeenCalledWith(businessId, filingId)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = filingDocumentUrlsOptions(businessId, '12345', { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
    expect(mockKeys.filingDocumentUrls).toHaveBeenCalledWith(businessId, '12345')
  })

  it('filingValidateSectionOptions should have correct config', () => {
    const { filingValidateSectionOptions } = useBusinessQuery()
    const validatePayload = {
      filingType: FilingType.CORRECTION,
      section: 'nameRequest',
      data: { legalName: 'Test Name LTD' },
      filingSubType: FilingSubType.AMEND_RECEIVER
    }

    const options = filingValidateSectionOptions(businessId, validatePayload)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`businesses/${businessId}/filings/validate-section`, {
      body: validatePayload,
      method: 'POST'
    })
    expect(mockKeys.filingValidateSection).toHaveBeenCalledWith(businessId, validatePayload)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = filingValidateSectionOptions(businessId, validatePayload, { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
    expect(mockKeys.filingValidateSection).toHaveBeenCalledWith(businessId, validatePayload)
  })

  it('ledgerOptions should have correct config', () => {
    const { ledgerOptions } = useBusinessQuery()
    const date = '2026-01-13'

    const options = ledgerOptions(businessId, date)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`businesses/${businessId}/filings`, {
      params: { effective_date: date }
    })
    expect(mockKeys.ledger).toHaveBeenCalledWith(businessId, date)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const noDate = ledgerOptions(businessId)
    noDate.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`businesses/${businessId}/filings`, {
      params: {}
    })
    expect(mockKeys.ledger).toHaveBeenCalledWith(businessId, '')
    expect(noDate.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = ledgerOptions(businessId, '12345', { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
    expect(mockKeys.ledger).toHaveBeenCalledWith(businessId, '12345')
  })

  it('linkedNameRequestOptions should have correct config', () => {
    const { linkedNameRequestOptions } = useBusinessQuery()
    const nrNumber = 'NR1234567'

    const options = linkedNameRequestOptions(nrNumber)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`nameRequests/${nrNumber}/validate`)
    expect(mockKeys.linkedNameRequest).toHaveBeenCalledWith(nrNumber)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = linkedNameRequestOptions('12345', { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
    expect(mockKeys.linkedNameRequest).toHaveBeenCalledWith('12345')
  })

  it('partiesOptions should have correct config', () => {
    const { partiesOptions } = useBusinessQuery()
    const query = { role: RoleType.DIRECTOR, all: true }

    const options = partiesOptions(businessId, query)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`businesses/${businessId}/parties`, {
      query: query
    })
    expect(mockKeys.parties).toHaveBeenCalledWith(businessId, query)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const noQuery = partiesOptions(businessId)
    noQuery.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`businesses/${businessId}/parties`, {
      query: undefined
    })
    expect(mockKeys.parties).toHaveBeenCalledWith(businessId, undefined)
    expect(noQuery.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = partiesOptions(businessId, undefined, { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
    expect(mockKeys.parties).toHaveBeenCalledWith(businessId, undefined)
  })

  it('reviewOptions should always be fresh', () => {
    const { reviewOptions } = useBusinessQuery()

    const options = reviewOptions(12)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith('admin/reviews/12')
    expect(mockKeys.review).toHaveBeenCalledWith(12)
    expect(options.staleTime).toBe(0)

    const custom = reviewOptions(12, { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
  })

  it('reviewsOptions should always be fresh', () => {
    const { reviewsOptions } = useBusinessQuery()
    const query = { filingType: FilingType.AGM_EXTENSION, identifier: businessId }

    const options = reviewsOptions(query)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith('admin/reviews', {
      query: query
    })
    expect(mockKeys.reviews).toHaveBeenCalledWith(query)
    expect(options.staleTime).toBe(0)

    const noQuery = reviewsOptions()
    noQuery.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith('admin/reviews', {
      query: undefined
    })
    expect(mockKeys.reviews).toHaveBeenCalledWith(undefined)

    const custom = reviewsOptions(undefined, { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
  })

  it('shareClassOptions should have correct config', () => {
    const { shareClassOptions } = useBusinessQuery()

    const options = shareClassOptions(businessId)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`businesses/${businessId}/share-classes`)
    expect(mockKeys.shareClasses).toHaveBeenCalledWith(businessId, undefined)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = shareClassOptions(businessId, 123, { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
    expect(mockKeys.shareClasses).toHaveBeenCalledWith(businessId, 123)
  })

  it('tasksOptions should have correct config', () => {
    const { tasksOptions } = useBusinessQuery()

    const options = tasksOptions(businessId)
    options.query({} as any)
    expect(mockBusinessApi).toHaveBeenCalledWith(`businesses/${businessId}/tasks`)
    expect(mockKeys.tasks).toHaveBeenCalledWith(businessId)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = tasksOptions(businessId, { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
    expect(mockKeys.tasks).toHaveBeenCalledWith(businessId)
  })

  it('authInfoOptions should route to the Auth API and use the correct path', () => {
    const { authInfoOptions } = useBusinessQuery()

    const options = authInfoOptions(businessId)
    options.query({} as any)
    expect(mockAuthApi).toHaveBeenCalledWith(`/entities/${businessId}`)
    expect(mockBusinessApi).not.toHaveBeenCalled()
    expect(mockKeys.authInfo).toHaveBeenCalledWith(businessId)
    expect(options.staleTime).toBe(DEFAULT_STALE_TIME)

    const custom = authInfoOptions(businessId, { staleTime: 5000 })
    expect(custom.staleTime).toBe(5000)
    expect(mockKeys.authInfo).toHaveBeenCalledWith(businessId)
  })
})
