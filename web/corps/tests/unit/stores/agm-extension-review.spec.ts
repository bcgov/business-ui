import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'

const identifier = 'BC1234567'
const filingId = 987654
const reviewId = 321

const mockGetFiling = vi.fn()
const mockGetReviews = vi.fn()
const mockGetReview = vi.fn()
const mockPostReview = vi.fn()
mockNuxtImport('useBusinessService', () => () => ({
  getFiling: mockGetFiling,
  getReviews: mockGetReviews,
  getReview: mockGetReview,
  postReview: mockPostReview
}))

const mockBusinessInit = vi.fn()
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
    businessFolio: '',
    init: mockBusinessInit
  }
})

const mockSetFilingDefault = vi.fn()
mockNuxtImport('useBusinessTombstone', () => () => ({ setFilingDefault: mockSetFilingDefault }))

const mockOpenInitFilingErrorModal = vi.fn()
mockNuxtImport('useFilingModals', () => () => ({
  openInitFilingErrorModal: mockOpenInitFilingErrorModal,
  openFilingNotAllowedErrorModal: vi.fn()
}))

mockNuxtImport('useConnectAuth', () => () => ({ authUser: { value: { fullName: 'Test Staff User' } } }))
mockNuxtImport('useIsStaff', () => () => ref(true))

/** A submitted AGM extension request as returned by legal-api. */
function getFilingMock(agmExtension: Record<string, unknown> | null = {
  year: '2025',
  isFirstAgm: true,
  extReqForAgmYear: false
}) {
  return {
    filing: {
      header: {
        name: FilingType.AGM_EXTENSION,
        filingId,
        status: FilingStatus.AWAITING_REVIEW,
        submitter: 'C. Lient'
      },
      business: { identifier, legalType: 'BC' },
      ...(agmExtension ? { agmExtension } : {})
    }
  }
}

const eligibleMeta: AgmExtensionReviewMeta = {
  eligibility: {
    eligible: true,
    reasons: [],
    extensionDuration: 6,
    totalApprovedExt: 6,
    expireDateApprovedExt: '2027-01-15'
  },
  warnings: [],
  goodStanding: true
}

const notEligibleMeta: AgmExtensionReviewMeta = {
  eligibility: { eligible: false, reasons: [AgmExtensionDeclineReason.REQUEST_PERIOD_EXPIRED] },
  warnings: [],
  goodStanding: true
}

function getReviewMock(overrides: Partial<AgmExtensionReview> = {}): AgmExtensionReview {
  return {
    id: reviewId,
    nrNumber: null,
    identifier,
    contactEmail: null,
    status: ReviewStatus.AWAITING_REVIEW,
    submissionDate: '2026-12-10T19:54:00+00:00' as ApiDateTimeUtc,
    creationDate: '2026-12-10T19:54:00+00:00' as ApiDateTimeUtc,
    filingId,
    filingType: FilingType.AGM_EXTENSION,
    businessIdentifier: identifier,
    legalName: mockBusiness.legalName,
    results: [],
    meta: eligibleMeta,
    ...overrides
  }
}

const declinedResult: ReviewResult = {
  status: ReviewStatus.REJECTED,
  comments: 'The request arrived too late.',
  reviewer: 'Staff Reviewer',
  submissionDate: null,
  creationDate: '2026-12-11T17:00:00+00:00' as ApiDateTimeUtc
}

describe('useAgmExtensionReviewStore', () => {
  let store: ReturnType<typeof useAgmExtensionReviewStore>

  /** Sets what the API returns: the single review, and the list it is found in. */
  function mockReview(review: AgmExtensionReview, otherReviews: AgmExtensionReview[] = []) {
    mockGetReviews.mockResolvedValue({ reviews: [...otherReviews, review], page: 1, limit: 100, total: 1 })
    mockGetReview.mockResolvedValue(review)
  }

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    mockBusiness.goodStanding = true
    mockSetFilingDefault.mockResolvedValue(undefined)
    mockBusinessInit.mockResolvedValue(undefined)
    mockGetFiling.mockResolvedValue(getFilingMock())
    mockReview(getReviewMock())
    mockPostReview.mockResolvedValue({ message: 'Review saved.' })
    store = useAgmExtensionReviewStore()
  })

  describe('init', () => {
    it('loads the request, its review and the business as it is now', async () => {
      await store.init(identifier, String(filingId))

      expect(mockSetFilingDefault).toHaveBeenCalledWith(identifier, false)
      expect(mockBusinessInit).toHaveBeenCalledWith(identifier, false, false, true, true)
      expect(mockGetFiling).toHaveBeenCalledWith(identifier, String(filingId), false, true)
      expect(mockGetReviews).toHaveBeenCalledWith({
        filingType: FilingType.AGM_EXTENSION,
        identifier,
        sortBy: 'submissionDate',
        sortDesc: true,
        limit: 100
      })
      expect(mockGetReview).toHaveBeenCalledWith(reviewId)
      expect(store.review?.id).toBe(reviewId)
      expect(store.initializing).toBe(false)
      expect(mockOpenInitFilingErrorModal).not.toHaveBeenCalled()
    })

    it('finds the review of this request among the other requests of the business', async () => {
      mockReview(getReviewMock(), [getReviewMock({ id: 111, filingId: 111111 })])

      await store.init(identifier, String(filingId))

      expect(mockGetReview).toHaveBeenCalledWith(reviewId)
    })

    it('shows the answers the client gave', async () => {
      mockGetFiling.mockResolvedValue(getFilingMock({
        year: '2026',
        isFirstAgm: false,
        prevAgmRefDate: '2025-06-01',
        extReqForAgmYear: true,
        expireDateCurrExt: '2026-12-31'
      }))

      await store.init(identifier, String(filingId))

      expect(useAgmExtensionStore().formState).toMatchObject({
        isFirstAgm: false,
        year: '2026',
        prevAgmDate: '2025-06-01',
        isPrevExtension: true,
        prevExpiryDate: '2026-12-31'
      })
    })

    it('starts on Approve when the rules allow the extension', async () => {
      await store.init(identifier, String(filingId))

      expect(store.recommendation).toMatchObject({ approve: true, scenario: AgmExtensionApproveScenario.FIRST })
      expect(store.formState).toEqual({
        decision: ReviewStatus.APPROVED,
        comment: '',
        extensionDate: '2027-01-15'
      })
      expect(store.initialFormState).toEqual(store.formState)
      expect(store.canDecide).toBe(true)
      expect(store.extensionDateRequired).toBe(false)
    })

    it('starts on Decline with the reason written out when the rules do not allow the extension', async () => {
      mockReview(getReviewMock({ meta: notEligibleMeta }))

      await store.init(identifier, String(filingId))

      expect(store.formState).toEqual({
        decision: ReviewStatus.REJECTED,
        comment: 'The extension cannot be granted because the request period for this AGM has expired.',
        extensionDate: ''
      })
      expect(store.extensionDateRequired).toBe(true)
    })

    it('starts on Decline when the business lost good standing after the request was submitted', async () => {
      mockBusiness.goodStanding = false

      await store.init(identifier, String(filingId))

      expect(store.formState).toEqual({
        decision: ReviewStatus.REJECTED,
        comment: 'The extension cannot be granted because the business is not in good standing.',
        extensionDate: '2027-01-15'
      })
      expect(store.extensionDateRequired).toBe(true)
    })

    it('leaves the decision open when the review has no rule result', async () => {
      mockReview(getReviewMock({ meta: undefined }))

      await store.init(identifier, String(filingId))

      expect(store.recommendation).toBeUndefined()
      expect(store.formState).toEqual({ decision: null, comment: '', extensionDate: '' })
      expect(store.extensionDateRequired).toBe(true)
    })

    it('shows the recorded decline on a declined request, which can still be approved', async () => {
      mockReview(getReviewMock({
        status: ReviewStatus.REJECTED,
        results: [
          {
            ...declinedResult,
            comments: 'An older reason.',
            creationDate: '2026-12-10T20:00:00+00:00' as ApiDateTimeUtc
          },
          declinedResult
        ]
      }))

      await store.init(identifier, String(filingId))

      expect(store.formState).toEqual({
        decision: ReviewStatus.REJECTED,
        comment: 'The request arrived too late.',
        extensionDate: '2027-01-15'
      })
      expect(store.canDecide).toBe(true)
      expect(store.extensionDateRequired).toBe(true)
    })

    it('takes no decision on an approved request', async () => {
      mockReview(getReviewMock({
        status: ReviewStatus.APPROVED,
        results: [{ ...declinedResult, status: ReviewStatus.APPROVED, comments: null }]
      }))

      await store.init(identifier, String(filingId))

      expect(store.canDecide).toBe(false)
    })

    it('names the submitter from the review, or from the request when the review has none', async () => {
      await store.init(identifier, String(filingId))
      expect(store.submitter).toBe('C. Lient')

      mockReview(getReviewMock({ submitter: 'Client User' }))
      await store.init(identifier, String(filingId))
      expect(store.submitter).toBe('Client User')
    })

    it('uses the original AGM deadline, or the current extension when there is one', async () => {
      await store.init(identifier, String(filingId))
      // first AGM: 18 months after incorporation
      expect(store.currentDeadline).toBe('2026-07-15')

      mockGetFiling.mockResolvedValue(getFilingMock({
        year: '2025',
        isFirstAgm: true,
        extReqForAgmYear: true,
        expireDateCurrExt: '2027-01-15'
      }))
      await store.init(identifier, String(filingId))
      expect(store.currentDeadline).toBe('2027-01-15')
    })

    it('reports a link without a request as not found, without calling the API', async () => {
      await store.init(identifier)

      expect(mockGetFiling).not.toHaveBeenCalled()
      expect(mockOpenInitFilingErrorModal).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 404 }))
      expect(store.review).toBeUndefined()
      expect(store.canDecide).toBe(false)
      expect(store.initializing).toBe(false)
    })

    it('reports a request that has no review as not found', async () => {
      mockGetReviews.mockResolvedValue({ reviews: [], page: 1, limit: 100, total: 0 })

      await store.init(identifier, String(filingId))

      expect(mockGetReview).not.toHaveBeenCalled()
      expect(mockOpenInitFilingErrorModal).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 404 }))
      expect(store.review).toBeUndefined()
    })

    it('reports a filing that is not an AGM extension request as not found', async () => {
      mockGetFiling.mockResolvedValue(getFilingMock(null))

      await store.init(identifier, String(filingId))

      expect(mockOpenInitFilingErrorModal).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 404 }))
      expect(store.review).toBeUndefined()
    })

    it('reports the refusal when the user has no access to reviews', async () => {
      const forbidden = { response: { status: 403 } }
      mockGetReviews.mockRejectedValue(forbidden)

      await store.init(identifier, String(filingId))

      expect(mockOpenInitFilingErrorModal).toHaveBeenCalledWith(forbidden)
      expect(store.review).toBeUndefined()
      expect(store.initializing).toBe(false)
    })

    it('clears the previous request when it is loaded again', async () => {
      await store.init(identifier, String(filingId))
      expect(store.review).toBeDefined()

      mockGetReviews.mockResolvedValue({ reviews: [], page: 1, limit: 100, total: 0 })
      await store.init(identifier, String(filingId))

      expect(store.review).toBeUndefined()
      expect(store.filing).toBeUndefined()
      expect(store.formState).toEqual({ decision: null, comment: '', extensionDate: '' })
    })
  })

  describe('submit', () => {
    it('approves without a date when staff follow the recommendation', async () => {
      await store.init(identifier, String(filingId))

      await store.submit()

      expect(mockPostReview).toHaveBeenCalledWith(reviewId, { status: ReviewStatus.APPROVED })
    })

    it('approves with the date staff picked when the rules do not allow the extension', async () => {
      mockReview(getReviewMock({ meta: notEligibleMeta }))
      await store.init(identifier, String(filingId))
      store.formState.decision = ReviewStatus.APPROVED
      store.formState.extensionDate = '2026-10-15'

      await store.submit()

      expect(mockPostReview).toHaveBeenCalledWith(reviewId, {
        status: ReviewStatus.APPROVED,
        agmExtensionDate: '2026-10-15'
      })
    })

    it('approves a declined request with the date staff picked', async () => {
      mockReview(getReviewMock({ status: ReviewStatus.REJECTED, results: [declinedResult] }))
      await store.init(identifier, String(filingId))
      store.formState.decision = ReviewStatus.APPROVED
      store.formState.extensionDate = '2027-02-01'

      await store.submit()

      expect(mockPostReview).toHaveBeenCalledWith(reviewId, {
        status: ReviewStatus.APPROVED,
        agmExtensionDate: '2027-02-01'
      })
    })

    it('declines with the reason, and no date', async () => {
      await store.init(identifier, String(filingId))
      store.formState.decision = ReviewStatus.REJECTED
      store.formState.comment = '  The request is incomplete.  '

      await store.submit()

      expect(mockPostReview).toHaveBeenCalledWith(reviewId, {
        status: ReviewStatus.REJECTED,
        comment: 'The request is incomplete.'
      })
    })

    it('passes on the error when the decision is not saved', async () => {
      const notSaved = { response: { status: 400, _data: { message: 'No changes allowed.' } } }
      mockPostReview.mockRejectedValue(notSaved)
      await store.init(identifier, String(filingId))

      await expect(store.submit()).rejects.toBe(notSaved)
    })

    it('does not submit without a loaded review', async () => {
      await expect(store.submit()).rejects.toThrow()
      expect(mockPostReview).not.toHaveBeenCalled()
    })

    it('does not submit without a decision', async () => {
      mockReview(getReviewMock({ meta: undefined }))
      await store.init(identifier, String(filingId))

      await expect(store.submit()).rejects.toThrow()
      expect(mockPostReview).not.toHaveBeenCalled()
    })
  })
})
