/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { mockBusinessApi } from '../../setup'

const mockQuery = {
  addressesOptions: vi.fn(),
  authorizedActionsOptions: vi.fn(),
  businessOptions: vi.fn(),
  businessExtOptions: vi.fn(),
  bootstrapFilingOptions: vi.fn(),
  courtOrdersOptions: vi.fn(),
  documentOptions: vi.fn(),
  filingOptions: vi.fn(),
  filingChangesOptions: vi.fn(),
  filingCommentsOptions: vi.fn(),
  filingDocumentUrlsOptions: vi.fn(),
  filingValidateSectionOptions: vi.fn(),
  ledgerOptions: vi.fn(),
  linkedNameRequestOptions: vi.fn(),
  partiesOptions: vi.fn(),
  reviewOptions: vi.fn(),
  reviewsOptions: vi.fn(),
  shareClassOptions: vi.fn(),
  tasksOptions: vi.fn(),
  authInfoOptions: vi.fn()
}
mockNuxtImport('useBusinessQuery', () => () => mockQuery)

const { mockGetCachedOrFetch, mockIsValidDraft } = vi.hoisted(() => ({
  mockGetCachedOrFetch: vi.fn(),
  mockIsValidDraft: vi.fn()
}))
vi.mock('~/services/helpers', () => ({
  getCachedOrFetch: mockGetCachedOrFetch
}))
mockNuxtImport('isValidDraft', () => mockIsValidDraft)

mockNuxtImport('useConnectAccountStore', () => () => ({ currentAccount: { id: 123456 } }))

describe('useBusinessService', () => {
  let service: ReturnType<typeof useBusinessService>
  const businessId = 'BC1234567'

  beforeEach(() => {
    vi.clearAllMocks()
    service = useBusinessService()
  })

  it('getAddresses should fetch options and call the cache helper', async () => {
    const mockData = { street: '123 Main' }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const result = await service.getAddresses(businessId, undefined, true)
    const opts = mockQuery.addressesOptions
    expect(opts).toHaveBeenCalledWith(businessId, undefined)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), true)
    expect(result).toEqual(mockData)
  })

  it('getAndValidateDraftFiling should throw if validation fails', async () => {
    mockGetCachedOrFetch.mockResolvedValue({ some: 'data' })
    mockIsValidDraft.mockReturnValue(false)

    await expect(service.getAndValidateDraftFiling(businessId, 123, 'annualReport' as any))
      .rejects.toThrow('invalid-draft-filing')
  })

  it('getAuthInfo should fetch options and call the cache helper', async () => {
    const mockData = { authStuff: 'test' }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const result = await service.getAuthInfo(businessId, true)
    const opts = mockQuery.authInfoOptions
    expect(opts).toHaveBeenCalledWith(businessId)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), true)
    expect(result).toEqual(mockData)
  })

  it('getAuthorizedActions should fetch options and call the cache helper', async () => {
    const mockData = { authorizedPermissions: ['action1', 'action2', 'actions3'] }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const result = await service.getAuthorizedActions(businessId, true)
    const opts = mockQuery.authorizedActionsOptions
    expect(opts).toHaveBeenCalledWith(businessId)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), true)
    expect(result).toEqual(mockData.authorizedPermissions)
  })

  it('getBusiness should fetch options and call the cache helper', async () => {
    const mockData = { business: { name: 'ACME Corp' } }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const result = await service.getBusiness(businessId, false)

    const opts = mockQuery.businessOptions
    expect(opts).toHaveBeenCalledWith(businessId, false, false)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), false)
    expect(result).toEqual(mockData.business)
  })

  // FUTURE - properly type getBusinessExtended with TS overloads
  it.skip('getBusinessExtended should fetch options and call the cache helper', async () => {
    // const mockData = { amalgamation: { someData: true } }
    // mockGetCachedOrFetch.mockResolvedValue(mockData)

    // const result = await service.getBusinessExtended(businessId, true, FilingType.ALTERATION)

    // const opts = mockQuery.businessExtOptions
    // expect(opts).toHaveBeenCalledWith(businessId, true, FilingType.ALTERATION)
    // expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), false)
    // expect(result).toEqual(mockData.amalgamation)
  })

  it('getBootstrapFiling should fetch options and call the cache helper', async () => {
    // returns undefined for a non-temp id
    const realIdentifierResult = await service.getBootstrapFiling('BC1234567')
    expect(realIdentifierResult).toBeUndefined()
    expect(mockGetCachedOrFetch).not.toHaveBeenCalled()

    const mockData = { business: { name: 'Temp Corp' } }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const tempId = 'T123456789'
    const tempIdResult = await service.getBootstrapFiling(tempId)

    const opts = mockQuery.bootstrapFilingOptions
    expect(opts).toHaveBeenCalledWith(tempId)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), false)
    expect(tempIdResult).toEqual(mockData)
  })

  it('getCourtOrders should fetch options and call the cache helper', async () => {
    const mockData = { courtOrders: [] }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const result = await service.getCourtOrders(businessId, false)

    const opts = mockQuery.courtOrdersOptions
    expect(opts).toHaveBeenCalledWith(businessId)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), false)
    expect(result).toEqual(mockData.courtOrders)
  })

  it('getDocument should fetch options and call the cache helper', async () => {
    const mockData = { id: 'some-document' }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const url = 'some-url'

    const result = await service.getDocument(url, true)
    const opts = mockQuery.documentOptions
    expect(opts).toHaveBeenCalledWith(url)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), true)
    expect(result).toEqual(mockData)
  })

  it('getFiling should fetch options and call the cache helper', async () => {
    const mockData = { filing: { data: 'test' } }
    mockGetCachedOrFetch.mockResolvedValue(mockData)
    const filingId = 123

    const result = await service.getFiling(businessId, filingId, false, true)
    const opts = mockQuery.filingOptions
    expect(opts).toHaveBeenCalledWith(businessId, filingId, false)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), true)
    expect(result).toEqual(mockData)
  })

  it('getFiling should pass publicData through to the query options', async () => {
    const mockData = { filing: { header: { name: 'dissolution' } } }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const result = await service.getFiling(businessId, 123, true)
    expect(mockQuery.filingOptions).toHaveBeenCalledWith(businessId, 123, true)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(mockQuery.filingOptions(), false)
    expect(result).toEqual(mockData)
  })

  it('getFilingChanges should fetch fresh by default', async () => {
    const mockData = { upToDate: true, conflicts: [] }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const result = await service.getFilingChanges(businessId, 55)
    const opts = mockQuery.filingChangesOptions
    expect(opts).toHaveBeenCalledWith(businessId, 55)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), true)
    expect(result).toEqual(mockData)

    await service.getFilingChanges(businessId, 55, false)
    expect(mockGetCachedOrFetch).toHaveBeenLastCalledWith(opts(), false)
  })

  it('getFilingComments should fetch options and call the cache helper', async () => {
    const mockData = {
      comments: [
        {
          comment: {
            timestamp: '2026-01-02T10:00:00Z',
            comment: 'This is the second comment',
            submitterDisplayName: 'User B'
          } as BusinessComment
        },
        {
          comment: {
            timestamp: '2026-01-01T10:00:00Z',
            comment: 'This is the first comment',
            submitterDisplayName: 'User A'
          } as BusinessComment
        }
      ]
    }
    mockGetCachedOrFetch.mockResolvedValue(mockData)
    const url = 'http://url'

    const result = await service.getFilingComments(url, true) as any
    const opts = mockQuery.filingCommentsOptions
    expect(opts).toHaveBeenCalledWith(url)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), true)
    expect(result).toHaveLength(2)

    expect(result[0].timestamp).toBe('2026-01-01T10:00:00Z')
    expect(result[0].submitterDisplayName).toBe('User A')
    expect(result[0].comment).toBe('This is the first comment')
    expect(result[0]).not.toHaveProperty('comment.comment')
  })

  it('getFilingDocumentUrls should fetch options and call the cache helper', async () => {
    const mockData = { documents: ['doc1', 'doc2', 'doc3'] }
    mockGetCachedOrFetch.mockResolvedValue(mockData)
    const filingId = '123'

    const result = await service.getFilingDocumentUrls(businessId, filingId)
    const opts = mockQuery.filingDocumentUrlsOptions
    expect(opts).toHaveBeenCalledWith(businessId, filingId)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), false)
    expect(result).toEqual(mockData.documents)
  })

  it('getLedger should fetch options and call the cache helper', async () => {
    const mockData = { filings: ['item1', 'item2', 'item3'] }
    mockGetCachedOrFetch.mockResolvedValue(mockData)
    const date = 'test-date'

    const result = await service.getLedger(businessId, date)
    const opts = mockQuery.ledgerOptions
    expect(opts).toHaveBeenCalledWith(businessId, date)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), false)
    expect(result).toEqual(mockData.filings)
  })

  it('getLinkedNameRequest should fetch options and call the cache helper', async () => {
    const mockData = { nr: 'some-date' }
    mockGetCachedOrFetch.mockResolvedValue(mockData)
    const nrNum = 'nr123'

    const result = await service.getLinkedNameRequest(nrNum)
    const opts = mockQuery.linkedNameRequestOptions
    expect(opts).toHaveBeenCalledWith(nrNum)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), false)
    expect(result).toEqual(mockData)
  })

  it('getShareClasses should fetch options and call the cache helper', async () => {
    const mockData = { shareClasses: ['item1', 'item2', 'item3'] }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const result = await service.getShareClasses(businessId)
    const opts = mockQuery.shareClassOptions
    expect(opts).toHaveBeenCalledWith(businessId, undefined)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), false)
    expect(result).toEqual(mockData.shareClasses)
  })

  it('getTasks should fetch options and call the cache helper', async () => {
    const mockData = { tasks: ['task1', 'task2', 'task3'] }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const result = await service.getTasks(businessId, true)
    const opts = mockQuery.tasksOptions
    expect(opts).toHaveBeenCalledWith(businessId)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), true)
    expect(result).toEqual(mockData.tasks)
  })

  it('getParties should fetch options and call the cache helper', async () => {
    const mockData = { parties: ['party1', 'party2', 'party3'] }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const query = { role: RoleType.DIRECTOR }
    const result = await service.getParties(businessId, query, true)
    const opts = mockQuery.partiesOptions
    expect(opts).toHaveBeenCalledWith(businessId, query)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), true)
    expect(result).toEqual(mockData.parties)
  })

  it('getReview should fetch fresh by default', async () => {
    const mockData = { id: 12, status: ReviewStatus.AWAITING_REVIEW, results: [] }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const result = await service.getReview(12)
    const opts = mockQuery.reviewOptions
    expect(opts).toHaveBeenCalledWith(12)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), true)
    expect(result).toEqual(mockData)

    await service.getReview(12, false)
    expect(mockGetCachedOrFetch).toHaveBeenLastCalledWith(opts(), false)
  })

  it('getReviews should fetch fresh by default', async () => {
    const mockData = { reviews: [{ id: 12 }], page: 1, limit: 10, total: 1 }
    mockGetCachedOrFetch.mockResolvedValue(mockData)

    const query = { filingType: FilingType.AGM_EXTENSION, identifier: businessId }
    const result = await service.getReviews(query)
    const opts = mockQuery.reviewsOptions
    expect(opts).toHaveBeenCalledWith(query)
    expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), true)
    expect(result).toEqual(mockData)

    await service.getReviews(query, false)
    expect(mockGetCachedOrFetch).toHaveBeenLastCalledWith(opts(), false)
  })

  it('deleteDocument should call the correct endpoint with DELETE', async () => {
    const mockFileKey = 'CORP-DS0100001003'
    const mockResponse = { success: true }

    mockBusinessApi.mockResolvedValue(mockResponse)

    const result = await service.deleteDocument(mockFileKey)

    expect(mockBusinessApi).toHaveBeenCalledOnce()

    const callArgs = mockBusinessApi.mock.calls[0]!
    const calledUrl = callArgs[0]
    const calledOptions = callArgs[1]

    expect(calledUrl).toBe(`documents/client/${mockFileKey}`)
    expect(calledOptions.method).toBe('DELETE')
    expect(result).toEqual(mockResponse)
  })

  it('postDocument should call the correct endpoint with POST and FormData payload', async () => {
    const mockFile = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const mockResponse = { documentServiceId: 'DS1234567890' }

    mockBusinessApi.mockResolvedValue(mockResponse)

    const result = await service.postDocument(
      mockFile,
      {
        identifier: businessId,
        filingType: FilingType.CORRECTION,
        entityType: CorpTypeCd.BC_COMPANY,
        documentType: DocumentTypeClient.COURT_ORDER
      }
    )

    expect(mockBusinessApi).toHaveBeenCalledOnce()

    const callArgs = mockBusinessApi.mock.calls[0]!
    const calledUrl = callArgs[0]
    const calledOptions = callArgs[1]
    expect(calledUrl).toBe(`documents/client/${FilingType.CORRECTION}/BC/court_order`)
    expect(calledOptions.method).toBe('POST')
    expect(calledOptions.query).toEqual({
      businessIdentifier: 'BC1234567',
      filename: 'test.pdf',
      filingId: undefined
    })

    expect(calledOptions.body).toBeDefined()
    expect(result).toEqual(mockResponse)
  })

  describe('postFiling', () => {
    it('should call the correct endpoint with POST and a fully constructed body', async () => {
      const business = {
        identifier: 'BC123', foundingDate: '2022-01-01', legalName: 'Test Inc', legalType: 'BC'
      } as BusinessData
      const payload = {
        filing: {
          header: {
            name: FilingType.CHANGE_OF_OFFICERS,
            certifiedBy: 'Test User',
            accountId: useConnectAccountStore().currentAccount.id,
            date: getToday()
          },
          business: {
            identifier: business.identifier,
            foundingDate: business.foundingDate,
            legalName: business.legalName,
            legalType: business.legalType
          },
          changeOfOfficers: { relationships: [{ entity: { givenName: 'Test' } }] }
        }
      }

      mockBusinessApi.mockResolvedValue({ filing: { header: { name: 'changeOfOfficers' } } })

      await service.postFiling(business.identifier, payload)

      expect(mockBusinessApi).toHaveBeenCalledOnce()
      expect(mockBusinessApi).toHaveBeenCalledWith(
        `businesses/${business.identifier}/filings`,
        expect.objectContaining({
          method: 'POST'
        })
      )

      const sentBody = mockBusinessApi.mock.calls[0][1].body
      expect(sentBody.filing.header.name).toBe('changeOfOfficers')
      expect(sentBody.filing.business.identifier).toBe('BC123')
      expect(sentBody.filing.changeOfOfficers).toEqual({ relationships: [{ entity: { givenName: 'Test' } }] })
    })
  })

  describe('postReview', () => {
    it('should call the correct endpoint with POST and the decision', async () => {
      const body = { status: ReviewStatus.REJECTED, comment: 'The request period has expired.' }
      mockBusinessApi.mockResolvedValue({ message: 'Review saved.' })

      const result = await service.postReview(12, body)

      expect(mockBusinessApi).toHaveBeenCalledOnce()
      expect(mockBusinessApi).toHaveBeenCalledWith('admin/reviews/12', { method: 'POST', body })
      expect(result).toEqual({ message: 'Review saved.' })
    })
  })

  describe('saveOrUpdateDraftFiling', () => {
    const business = {
      identifier: 'BC123', foundingDate: '2022-01-01', legalName: 'Test Inc', legalType: 'BC'
    } as BusinessData

    const payload = {
      filing: {
        header: {
          name: FilingType.CHANGE_OF_OFFICERS,
          certifiedBy: 'Test User',
          accountId: useConnectAccountStore().currentAccount.id,
          date: getToday()
        },
        business: {
          identifier: business.identifier,
          foundingDate: business.foundingDate,
          legalName: business.legalName,
          legalType: business.legalType
        },
        changeOfOfficers: { relationships: [{ entity: { givenName: 'Test' } }] }
      }
    }

    it('should make a POST request to create a new draft', async () => {
      mockBusinessApi.mockResolvedValue({ filing: {} })

      await service.saveOrUpdateDraftFiling(business.identifier, payload, false)

      expect(mockBusinessApi).toHaveBeenCalledWith(
        `businesses/${business.identifier}/filings`,
        expect.objectContaining({
          method: 'POST',
          query: { draft: true },
          body: expect.any(Object)
        })
      )
    })

    it('should make a PUT request to update an existing draft', async () => {
      const filingId = 999
      mockBusinessApi.mockResolvedValue({ filing: {} })

      await service.saveOrUpdateDraftFiling(business.identifier, payload, false, filingId)

      expect(mockBusinessApi).toHaveBeenCalledWith(
        `businesses/${business.identifier}/filings/${filingId}`,
        expect.objectContaining({
          method: 'PUT',
          query: { draft: true },
          body: expect.any(Object)
        })
      )
    })

    it('should add the base transaction id to a PUT only', async () => {
      const filingId = 999
      mockBusinessApi.mockResolvedValue({ filing: {} })

      await service.saveOrUpdateDraftFiling(business.identifier, payload, false, filingId, { baseTransactionId: 12 })
      expect(mockBusinessApi).toHaveBeenLastCalledWith(
        `businesses/${business.identifier}/filings/${filingId}`,
        expect.objectContaining({ method: 'PUT', query: { draft: true, baseTransactionId: 12 } })
      )

      await service.saveOrUpdateDraftFiling(business.identifier, payload, true, filingId, { baseTransactionId: 12 })
      expect(mockBusinessApi).toHaveBeenLastCalledWith(
        `businesses/${business.identifier}/filings/${filingId}`,
        expect.objectContaining({ method: 'PUT', query: { baseTransactionId: 12 } })
      )

      await service.saveOrUpdateDraftFiling(business.identifier, payload, false, undefined, { baseTransactionId: 12 })
      expect(mockBusinessApi).toHaveBeenLastCalledWith(
        `businesses/${business.identifier}/filings`,
        expect.objectContaining({ method: 'POST', query: { draft: true } })
      )
    })

    it('should pass custom headers through', async () => {
      mockBusinessApi.mockResolvedValue({ filing: {} })

      await service.saveOrUpdateDraftFiling(business.identifier, payload, false, 999, { headers: { 'x-test': '1' } })

      expect(mockBusinessApi).toHaveBeenLastCalledWith(
        `businesses/${business.identifier}/filings/999`,
        expect.objectContaining({ headers: { 'x-test': '1' } })
      )
    })

    it('should submit a final filing (not a draft) when isSubmission is true', async () => {
      mockBusinessApi.mockResolvedValue({ filing: {} })

      await service.saveOrUpdateDraftFiling(business.identifier, payload, true)

      expect(mockBusinessApi).toHaveBeenCalledWith(
        `businesses/${business.identifier}/filings`,
        expect.objectContaining({
          method: 'POST',
          query: undefined, // The draft query param should be undefined
          body: expect.any(Object)
        })
      )
    })

    it('should build the filing body correctly', async () => {
      mockBusinessApi.mockResolvedValue({ filing: {} })

      await service.saveOrUpdateDraftFiling(business.identifier, payload, false)

      const sentBody = mockBusinessApi.mock.calls[0][1].body
      expect(sentBody.filing.header.name).toBe('changeOfOfficers')
      expect(sentBody.filing.business.identifier).toBe('BC123')
    })
  })

  describe('deleteFilingById', () => {
    it('should call the correct endpoint with the DELETE method', async () => {
      const businessId = 'BC123'
      const filingId = 999
      mockBusinessApi.mockResolvedValue({ success: true })

      await service.deleteFiling(businessId, filingId)

      expect(mockBusinessApi).toHaveBeenCalledOnce()
      expect(mockBusinessApi).toHaveBeenCalledWith(
        `businesses/${businessId}/filings/${filingId}`,
        { method: 'DELETE' }
      )
    })
  })

  describe('validateFilingSection', () => {
    it('should call the correct endpoint with the POST method', async () => {
      const businessId = 'BC123'
      const validatePayload = {
        filingType: FilingType.CORRECTION,
        section: 'nameRequest',
        data: { legalName: 'Test Name LTD' },
        filingSubType: FilingSubType.AMEND_RECEIVER
      }

      await service.validateFilingSection(businessId, validatePayload)
      const opts = mockQuery.filingValidateSectionOptions

      expect(opts).toHaveBeenCalledWith(businessId, validatePayload)
      expect(mockGetCachedOrFetch).toHaveBeenCalledWith(opts(), false)
    })
  })
})
