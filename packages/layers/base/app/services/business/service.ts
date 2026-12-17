// IMPORTANT: This service is meant as an abstraction layer to interact with the cache and queries directly
// IMPORTANT: do not define raw GET requests in this file - define the request in the query file
// and abstract here if necessary
import { getCachedOrFetch } from '../helpers'

/**
 * BUSINESS SERVICE
 *
 * This service acts as an abstraction over the useBusinessQuery queries.
 * * USE THIS SERVICE ONLY IF:
 * - You are inside a pinia store and need to "await" data.
 * - You are in a route guard/middleware and need to validate data before entry.
 * - You need to await multiple API calls sequentially (promise.all/setup logic).
 * * DO NOT USE THIS SERVICE IF:
 * - You are inside a Vue Component.
 * - You need to display "isLoading" or "error" states in the UI.
 * - You want automatic background refetching and observer management.
 * * COMPONENT USAGE:
 * Always prefer 'useBusinessQuery()' directly in components.
*/

// Example:

// Incorrect Component setup
//
// const service = useBusinessService()
// const loading = ref(true)
// const business = ref()
// We have to manually manage everything
// onMounted(async () => {
//   try {
//    business.value = await service.getBusiness('123')
//   } catch (e) {
//     ...handle error
//   } finally {
//     loading.value = false
//   }
// })

// Correct Component setup
// const query = useBusinessQuery()
// One line handles loading, data, reactivity, and caching
// const { data: business, isLoading } = query.business('123')

export const useBusinessService = () => {
  const query = useBusinessQuery()
  const { $businessApi } = useNuxtApp()

  /**
   * Fetches business addresses by its business identifier.
   * @param businessId the identifier of the business
   * @param addressQuery the query to add to the request (e.g., { date: '2026-01-01' } for as-of-date addresses)
   * @returns a promise to return the addresses for this business
   */
  async function getAddresses(businessId: string, addressQuery?: BusinessAddressesQuery, force = false) {
    const options = query.addressesOptions(businessId, addressQuery)
    return await getCachedOrFetch<ApiEntityOfficeAddress>(options, force)
  }

  /**
   * Fetches business aliases used as name translations.
   * @param businessId the business identifier
   * @returns a promise to return aliases as name translations
   */
  async function getNameTranslations(businessId: string, force = false): Promise<NameTranslation[]> {
    const options = query.aliasesOptions(businessId)
    return await getCachedOrFetch(options, force).then(res =>
      res.aliases
        .filter(alias => alias.type === 'TRANSLATION')
        .map(({ id, name }) => ({ id, name }))
    )
  }

  /**
   * Fetches a filing by ID and validates that it is a usable draft of the expected type.
   *
   * @param businessId The identifier for the business.
   * @param draftId The ID of the draft filing to load.
   * @param filingName The name of the filing to validate for.
   * @returns A promise that resolves the draft filing response and if the filing is of the expected type.
  */
  async function getAndValidateDraftFiling<F extends FilingRecord>(
    businessId: string,
    draftId: number | string,
    filingName: FilingType,
    force = false
  ): Promise<FilingGetByIdResponse<F>> {
    const options = query.filingOptions<F>(businessId, draftId, false)
    const result = await getCachedOrFetch(options, force)

    const isValid = isValidDraft<F>(filingName, result)
    if (!isValid) {
      throw new Error('invalid-draft-filing')
    }

    return result
  }

  /**
   * Fetches the auth info of the given business.
   * @returns a promise to return the data
   */
  async function getAuthInfo(businessId: string, force = false): Promise<AuthInformation> {
    const options = query.authInfoOptions(businessId)
    return await getCachedOrFetch(options, force)
  }

  /**
   * Fetches authorized actions (aka permissions) from the Legal API.
   * @returns a promise to return authorized actions list
   */
  async function getAuthorizedActions(businessId: string, force = false): Promise<AuthorizedAction[]> {
    const options = query.authorizedActionsOptions(businessId)
    return await getCachedOrFetch<{ authorizedPermissions: AuthorizedAction[] }>(options, force)
      .then(res => res.authorizedPermissions)
  }

  /**
   * Fetches the business info of the current business.
   * @param businessId the identifier of the business
   * @returns a promise to return business data
  */
  function getBusiness(
    businessId: string, slim: boolean, publicData: boolean, force?: boolean): Promise<BusinessData | BusinessDataPublic>
  function getBusiness(
    businessId: string, slim: true, publicData?: boolean, force?: boolean): Promise<BusinessDataPublic>
  function getBusiness(
    businessId: string, slim: boolean, publicData: true, force?: boolean): Promise<BusinessDataPublic>
  function getBusiness(businessId: string, slim?: false, publicData?: false, force?: boolean): Promise<BusinessData>
  async function getBusiness(
    businessId: string,
    slim = false,
    publicData = false,
    force = false
  ): Promise<BusinessDataPublic | BusinessData> {
    const options = query.businessOptions(businessId, slim, publicData)
    return await getCachedOrFetch<{ business: BusinessData | BusinessDataPublic }>(options, force)
      .then(res => res.business)
  }

  async function getBusinessExtended(
    businessId: string,
    // forCorrection: boolean = false,
    // filingType?: FilingType,
    force = false
  ): Promise<BusinessDataExtended> {
    const options = query.businessExtOptions(businessId, true, undefined) // forCorrection, filingType - FUTURE: type properly with TS overloads
    return await getCachedOrFetch<BusinessDataExtended>(options, force)
  }

  /**
   * Fetches a bootstrap filing by its temporary business identifier.
   * @param tempRegId the temporary identifier of the business
   * @returns a promise to return the filing information for this temporary business
   */
  async function getBootstrapFiling(
    tempRegId: string,
    force = false
  ): Promise<FilingGetByIdResponse<BootstrapFiling> | undefined> {
    if (!isTempRegIdentifier(tempRegId)) {
      console.error('Attempting to get bootstrap filing with invalid temp reg id:', tempRegId)
      return
    }
    const options = query.bootstrapFilingOptions(tempRegId)
    return await getCachedOrFetch(options, force)
  }

  /**
   * Fetches all court orders that have been filed against a business.
   * @param businessId the identifier of the business.
   * @returns An array of Court Order objects.
  */
  async function getCourtOrders(
    businessId: string,
    force = false
  ): Promise<CourtOrderResponse[]> {
    const options = query.courtOrdersOptions(businessId)
    return await getCachedOrFetch(options, force).then(res => res.courtOrders)
  }

  /**
   * Fetches documents object.
   * @param url the full URL to fetch the documents
   * @param options the options to fetch the documents
   * @returns the fetch documents object
   */
  async function getDocument(url: string, force = false): Promise<Blob> {
    const options = query.documentOptions(url)
    return await getCachedOrFetch(options, force)
  }

  /**
   * Fetches a filing by its id.
   * @param businessId the identifier of the business
   * @param filingId the id of the filing
   * @param publicData whether to fetch the public (unauthenticated) view of the filing
   * @returns a promise to return the filing
   */
  function getFiling(
    businessId: string, filingId: number | string, publicData: true, force?: boolean
  ): Promise<FilingGetByIdPublicResponse>
  function getFiling<F extends FilingRecord>(
    businessId: string, filingId: number | string, publicData?: false, force?: boolean
  ): Promise<FilingGetByIdResponse<F>>
  function getFiling<F extends FilingRecord>(
    businessId: string, filingId: number | string, publicData: boolean, force?: boolean
  ): Promise<FilingGetByIdResponse<F> | FilingGetByIdPublicResponse>
  async function getFiling<F extends FilingRecord>(
    businessId: string,
    filingId: number | string,
    publicData = false,
    force = false
  ): Promise<FilingGetByIdResponse<F> | FilingGetByIdPublicResponse> {
    const options = query.filingOptions<F>(businessId, filingId, publicData)
    return await getCachedOrFetch(options, force)
  }

  /**
   * Fetches the draft rebase changes report.
   * - what completed since the draft's base, and the draft edits that collide with it
   * - always fresh unless `force` is false
   */
  async function getFilingChanges(
    businessId: string,
    filingId: number | string,
    force = true
  ): Promise<DraftChangesReport> {
    const options = query.filingChangesOptions(businessId, filingId)
    return await getCachedOrFetch(options, force)
  }

  /**
   * Fetches the list of documents grouped by types.
   * @param url the full URL to fetch the comments
   * @returns a promise to return the comments list for the url
   */
  async function getFilingComments(
    url: string,
    force = false
  ): Promise<BusinessComment[]> {
    const options = query.filingCommentsOptions(url)
    const result = await getCachedOrFetch(options, force)
    return result.comments.map(comment => comment.comment).sort((a, b) => a.timestamp.localeCompare(b.timestamp))
  }

  /**
   * Fetches the parties of the current business.
   * @param businessId the identifier of the business
   * @param query the query to add to the request (e.g., { role: 'director' })
   * @returns a promise to return the data
   */
  async function getFilingDocumentUrls(
    businessId: string,
    filingId: string,
    force = false
  ): Promise<BusinessFilingDocumentUrls> {
    const options = query.filingDocumentUrlsOptions(businessId, filingId)
    return await getCachedOrFetch(options, force).then(res => res.documents)
  }

  /**
   * Fetches a business ledger by its business identifier.
   * @param businessId the identifier of the business
   * @returns a promise to return the ledger for this business
   */
  async function getLedger(
    businessId: string,
    effectiveDate?: IsoDatePacific,
    force = false
  ): Promise<BusinessLedgerItem[] | undefined> {
    if (isTempRegIdentifier(businessId)) {
      console.error('Attempting to get business ledger with a temp reg id:', businessId)
      return
    }
    const options = query.ledgerOptions(businessId, effectiveDate)
    return await getCachedOrFetch(options, force).then(res => res.filings)
  }

  /**
   * Fetches a business linked Name Request by its NR number.
   * @param nrNumber the Name Request number
   * @returns a promise to return the Name Request information for this temporary business
   */
  async function getLinkedNameRequest(nrNumber: string, force = false): Promise<NameRequest> {
    const options = query.linkedNameRequestOptions(nrNumber)
    return await getCachedOrFetch(options, force)
  }

  async function getResolutions(
    businessId: string,
    isSpecial = false,
    force = false
  ): Promise<Resolution[]> {
    const options = query.resolutionsOptions(businessId, isSpecial)
    return await getCachedOrFetch<{ resolutions: Resolution[] }>(options, force)
      .then(res => res.resolutions)
  }

  /**
   * Fetches a staff review by its id.
   * - always fresh unless `force` is false
   * @param reviewId the id of the review
   * @returns a promise to return the review, with its previous decisions
   */
  async function getReview<M = unknown>(reviewId: number | string, force = true): Promise<Review<M>> {
    const options = query.reviewOptions<M>(reviewId)
    return await getCachedOrFetch(options, force)
  }

  /**
   * Fetches the staff reviews that match the query.
   * - always fresh unless `force` is false
   * @param reviewsQuery the query to add to the request (e.g., { filingType: 'agmExtension' })
   * @returns a promise to return the matching page of reviews
   */
  async function getReviews<M = unknown>(reviewsQuery?: ReviewsQuery, force = true): Promise<ReviewsResponse<M>> {
    const options = query.reviewsOptions<M>(reviewsQuery)
    return await getCachedOrFetch(options, force)
  }

  /**
   * Fetches business share classes.
   * @param businessId the business identifier (aka entity inc no)
   * @param classId the specific share class to fetch
   * @returns A promise that resolves the business share classes.
  */
  async function getShareClasses(businessId: string, classId?: undefined, force?: boolean): Promise<ShareClass[]>
  async function getShareClasses(businessId: string, classId: string | number, force?: boolean): Promise<ShareClass>
  async function getShareClasses(
    businessId: string, classId?: string | number, force = false
  ): Promise<ShareClass | ShareClass[]> {
    const options = query.shareClassOptions(businessId, classId)
    return await getCachedOrFetch(options, force)
      .then(res => classId
        ? (res as { shareClass: ShareClass }).shareClass
        : (res as { shareClasses: ShareClass[] }).shareClasses
      )
  }

  /**
   * Fetches business tasks list.
   * @param businessId the business identifier (aka entity inc no)
   * @returns A promise that resolves the business tasks.
  */
  async function getTasks(businessId: string, force = false): Promise<TaskItem[]> {
    const options = query.tasksOptions(businessId)
    return await getCachedOrFetch(options, force).then(res => res.tasks)
  }

  /**
   * Fetches the parties of the current business.
   * @param businessId the identifier of the business
   * @param partyQuery the query to add to the request (e.g., { role: 'director' })
   * @returns a promise to return the data
   */
  async function getParties(
    businessId: string,
    partyQuery?: BusinessPartiesQuery,
    force = false
  ): Promise<OrgPerson[]> {
    const options = query.partiesOptions(businessId, partyQuery)
    return await getCachedOrFetch(options, force).then(res => res.parties)
  }

  /**
   * Deletes a document in the DRS via the business API client endpoint
   * @param fileKey - The document key in DRS to be deleted
   * @param throwOnError - Set to true to throw request errors, defaults to false
   * @returns void
   */
  function deleteDocument(fileKey?: string, throwOnError = false) {
    if (!fileKey) {
      return
    }
    return $businessApi(`documents/client/${fileKey}`, { method: 'DELETE' })
      .catch((e) => {
        if (throwOnError) {
          throw e
        }
      })
  }

  /**
   * Submits a document to the Legal API which will be uploaded to the DRS.
   * @param identifier The business identifier.
   * @param file The file to upload
   * @param filingType The filing this document is associated with eg courtOrder
   * @param entityType The business entity type
   * @param documentType The document type eg court_order
   * @param filingId The filing ID this document is associated with, optional
   * @returns A promise that resolves the response from the DRS
  */
  async function postDocument(
    file: File,
    options: {
      filingType: FilingType
      entityType: CorpTypeCd
      documentType: DocumentTypeClient
      identifier?: string
      filingId?: string | number
      signal?: AbortSignal
    }
  ): Promise<DocumentUploadResponse> {
    const {
      documentType,
      filingType,
      entityType,
      identifier = '',
      filingId,
      signal
    } = options

    return $businessApi(`documents/client/${filingType}/${entityType}/${documentType}`,
      {
        method: 'POST',
        body: file,
        query: {
          filename: file.name,
          businessIdentifier: identifier,
          filingId: (filingId && Number(filingId)) || undefined
        },
        signal
      }
    )
  }

  /**
   * Submits a new filing to the Legal API.
   * This function is generic and will return a typed response
   * @param identifier The business identifier object.
   * @param body The data payload for the filing creation.
   * @returns A promise that resolves to the full API response, including the filing payload.
  */
  async function postFiling<F extends FilingRecord>(
    identifier: string,
    body: FilingSubmissionBody<F>,
    headers?: HeadersInit
  ): Promise<FilingPostResponse<F>> {
    return $businessApi(`businesses/${identifier}/filings`,
      {
        method: 'POST',
        body,
        headers: headers ? headers : {}
      }
    )
  }

  /**
   * Records a staff decision on a review.
   * @param reviewId the id of the review
   * @param body the decision, with the comment and any filing specific values that go with it
   * @returns a promise that resolves the API response
   */
  async function postReview(reviewId: number | string, body: ReviewDecisionBody): Promise<{ message: string }> {
    return $businessApi(`admin/reviews/${reviewId}`, { method: 'POST', body })
  }

  /**
    * Creates a new filing (POST) or updates an existing one (PUT).
    * This function handles both draft saves and final submissions based on the `isSubmission` flag.
    *
    * @param identifier The business identifier object.
    * @param body The data payload for the filing creation.
    * @param isSubmission - If false, the filing is saved as draft. If true, it is submitted as final.
    * @param filingId - The filing Id to submit the PUT request against. Will submit a POST request if undefined.
    * @param opts.baseTransactionId - Rebase watermark (PUT only): advanced, or 409 if a filing completed since.
    *
    * @returns A promise that resolves the API response.
  */
  // will return Promise<FilingPutResponse<F> if filingId is provided
  async function saveOrUpdateDraftFiling<F extends FilingRecord>(
    identifier: string,
    body: FilingSubmissionBody<F>,
    isSubmission: boolean,
    filingId: string | number,
    opts?: { baseTransactionId?: number, headers?: HeadersInit }
  ): Promise<FilingPutResponse<F>>
  // will return Promise<FilingPostResponse<F> if no filingId is provided
  async function saveOrUpdateDraftFiling<F extends FilingRecord>(
    identifier: string,
    body: FilingSubmissionBody<F>,
    isSubmission: boolean,
    filingId?: undefined,
    opts?: { baseTransactionId?: number, headers?: HeadersInit }
  ): Promise<FilingPostResponse<F>>
  // main function
  async function saveOrUpdateDraftFiling<F extends FilingRecord>(
    identifier: string,
    body: FilingSubmissionBody<F>,
    isSubmission = false,
    filingId?: string | number,
    opts?: { baseTransactionId?: number, headers?: HeadersInit }
  ): Promise<FilingPutResponse<F> | FilingPostResponse<F>> {
    const url = filingId
      ? `businesses/${identifier}/filings/${filingId}`
      : `businesses/${identifier}/filings`
    const method = filingId ? 'PUT' : 'POST'
    const queryParams = {
      ...(isSubmission ? {} : { draft: true }),
      ...(filingId && opts?.baseTransactionId !== undefined ? { baseTransactionId: opts.baseTransactionId } : {})
    }
    const query = Object.keys(queryParams).length ? queryParams : undefined
    const headers = opts?.headers ?? {}

    return $businessApi(url,
      {
        method,
        body,
        query,
        headers
      }
    )
  }

  /**
   * Delete a business filing by id
   * @param businessId the identifier of the business
   * @param filingId the id of the filing
   * @returns a promise to delete the filing
   */
  async function deleteFiling(businessId: string, filingId: number): Promise<unknown> {
    return $businessApi(`businesses/${businessId}/filings/${filingId}`, { method: 'DELETE' })
  }

  /**
   * Validate a specific section of filing data.
   *
   * @param businessId The identifier of the business (e.g., BC1234567).
   * @param payload The section validation payload containing filing type, section, and data.
   * @param force Whether to bypass any cached results and force a fresh fetch.
   * @returns A promise resolving to the section validation result and errors.
   */
  async function validateFilingSection(
    businessId: string,
    payload: FilingValidateSectionRequest,
    force = false
  ): Promise<FilingValidateSectionResponse> {
    const options = query.filingValidateSectionOptions(businessId, payload)
    return await getCachedOrFetch(options, force)
  }

  return {
    // GETs
    getAddresses,
    getNameTranslations,
    getAndValidateDraftFiling,
    getAuthInfo,
    getAuthorizedActions,
    getBusiness,
    getBusinessExtended,
    getBootstrapFiling,
    getCourtOrders,
    getDocument,
    getFiling,
    getFilingChanges,
    getFilingComments,
    getFilingDocumentUrls,
    getLedger,
    getLinkedNameRequest,
    getResolutions,
    getReview,
    getReviews,
    getShareClasses,
    getTasks,
    getParties,
    // ...rest
    deleteDocument,
    postDocument,
    postFiling,
    postReview,
    saveOrUpdateDraftFiling,
    deleteFiling,
    validateFilingSection
  }
}
