// IMPORTANT: Query definitions are for GET requests only - for all other methods define a mutation in the ./mutate file
// https://pinia-colada.esm.dev/guide/queries.html
import { useQuery } from '@pinia/colada'
import type { UseQueryOptions, DefineQueryOptions } from '@pinia/colada'

type QueryOptions<T> = Omit<UseQueryOptions<T>, 'key' | 'query'> & {
  query?: UseQueryOptions<T>['query']
}

type DefineOptions<TData, TError = Error> = Omit<DefineQueryOptions<TData, TError>, 'key' | 'query'> & {
  query?: DefineQueryOptions<TData, TError>['query']
}

const DEFAULT_STALE_TIME = 60000
// auth's affiliation lags the LEAR commit when a bootstrap filing completes (403; 401 from older LEAR versions)
const BOOTSTRAP_AFFILIATION_RETRY = { retry: 3, retryDelay: 1500, retryStatusCodes: [401, 403] }

export const useBusinessQuery = () => {
  const { $businessApi, $authApi } = useNuxtApp()
  const { keys } = useBusinessQueryKeys()

  function addressesOptions(
    businessId: MaybeRefOrGetter<string>,
    query?: BusinessAddressesQuery,
    options?: DefineOptions<ApiEntityOfficeAddress>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<ApiEntityOfficeAddress>(`businesses/${toValue(businessId)}/addresses`, {
        query
      }),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.addresses(toValue(businessId), query)
    })
  }

  function addresses(
    businessId: MaybeRefOrGetter<string>,
    query?: BusinessAddressesQuery,
    options?: QueryOptions<ApiEntityOfficeAddress>
  ) {
    return useQuery(() => addressesOptions(businessId, query, options as DefineOptions<ApiEntityOfficeAddress>))
  }

  function aliasesOptions(
    businessId: MaybeRefOrGetter<string>,
    options?: DefineOptions<{ aliases: NameTranslation[] }>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<{ aliases: NameTranslation[] }>(`businesses/${toValue(businessId)}/aliases`),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.aliases(toValue(businessId))
    })
  }

  function aliases(
    businessId: MaybeRefOrGetter<string>,
    options?: QueryOptions<{ aliases: NameTranslation[] }>
  ) {
    return useQuery(() => aliasesOptions(businessId, options as DefineOptions<{ aliases: NameTranslation[] }>))
  }

  function authorizedActionsOptions(
    businessId: MaybeRefOrGetter<string>,
    options?: Partial<DefineOptions<{ authorizedPermissions: AuthorizedAction[] }>>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<{ authorizedPermissions: AuthorizedAction[] }>('/permissions'),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.authorizedActions(toValue(businessId))
    })
  }

  function authorizedActions(
    businessId: MaybeRefOrGetter<string>,
    options?: QueryOptions<{ authorizedPermissions: AuthorizedAction[] }>
  ) {
    return useQuery(() => authorizedActionsOptions(
      businessId, options as DefineOptions<{ authorizedPermissions: AuthorizedAction[] }>)
    )
  }

  function businessOptions(
    businessId: MaybeRefOrGetter<string>,
    slim: boolean,
    publicData: boolean,
    options?: DefineOptions<{ business: BusinessData | BusinessDataPublic }>
  ) {
    const addedPath = publicData ? '/public' : ''
    return defineQueryOptions({
      query: () => $businessApi(`businesses/${toValue(businessId)}${addedPath}`, {
        query: slim ? { slim: true } : undefined
      }),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.business(toValue(businessId), slim, publicData)
    })
  }

  function business(
    businessId: MaybeRefOrGetter<string>,
    slim: boolean,
    publicData: boolean,
    options?: QueryOptions<{ business: BusinessData | BusinessDataPublic }>
  ) {
    return useQuery(() => businessOptions(
      businessId, slim, publicData, options as DefineOptions<{ business: BusinessData | BusinessDataPublic }>
    ))
  }

  function businessExtOptions(
    businessId: MaybeRefOrGetter<string>,
    forCorrection: boolean = false,
    filingType?: FilingType,
    options?: DefineOptions<{ amalgamation: Amalgamation }>
  ) {
    const addedPath = filingType ? `/${filingType}` : ''
    return defineQueryOptions({
      query: () => $businessApi(`businesses/${toValue(businessId)}/extended${addedPath}`, {
        query: forCorrection ? { forCorrection: true } : undefined
      }),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.businessExt(toValue(businessId), forCorrection, filingType)
    })
  }

  function businessExt(
    businessId: MaybeRefOrGetter<string>,
    forCorrection: boolean = false,
    filingType?: FilingType,
    options?: QueryOptions<{ amalgamation: Amalgamation }>
  ) {
    return useQuery(() => businessExtOptions(
      businessId, forCorrection, filingType, options as DefineOptions<{ amalgamation: Amalgamation }>
    ))
  }

  function courtOrdersOptions(
    businessId: MaybeRefOrGetter<string>,
    options?: DefineOptions<{ courtOrders: CourtOrderResponse[] }>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<{ courtOrders: CourtOrderResponse[] }>(
        `businesses/${toValue(businessId)}/court-orders`
      ),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.courtOrders(toValue(businessId))
    })
  }

  function courtOrders(
    businessId: MaybeRefOrGetter<string>,
    options?: QueryOptions<{ courtOrders: CourtOrderResponse[] }>
  ) {
    return useQuery(() => courtOrdersOptions(
      businessId, options as DefineOptions<{ courtOrders: CourtOrderResponse[] }>
    ))
  }

  function documentOptions(
    url: string,
    options?: DefineOptions<Blob>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<Blob>('', {
        baseURL: url, responseType: 'blob' as 'json', headers: { Accept: 'application/pdf' }
      }),
      staleTime: 0,
      gcTime: 0, // clear cached response when component unmounts
      ...options,
      key: keys.document(url)
    })
  }

  function document(
    url: string,
    options?: QueryOptions<Blob>
  ) {
    return useQuery(() => documentOptions(url, options as DefineOptions<Blob>))
  }

  function bootstrapFilingOptions(
    tempRegId: MaybeRefOrGetter<string>,
    options?: DefineOptions<FilingGetByIdResponse<BootstrapFiling>>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<FilingGetByIdResponse<BootstrapFiling>>(
        `businesses/${toValue(tempRegId)}/filings`,
        BOOTSTRAP_AFFILIATION_RETRY
      ),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.bootstrapFiling(toValue(tempRegId))
    })
  }

  function bootstrapFiling(
    tempRegId: MaybeRefOrGetter<string>,
    options?: QueryOptions<FilingGetByIdResponse<BootstrapFiling>>
  ) {
    return useQuery(
      () => bootstrapFilingOptions(tempRegId, options as DefineOptions<FilingGetByIdResponse<BootstrapFiling>>)
    )
  }

  function filingOptions<F extends FilingRecord>(
    businessId: MaybeRefOrGetter<string>,
    filingId: MaybeRefOrGetter<string | number>,
    publicData = false,
    options?: DefineOptions<FilingGetByIdResponse<F> | FilingGetByIdPublicResponse>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<FilingGetByIdResponse<F> | FilingGetByIdPublicResponse>(
        `businesses/${toValue(businessId)}/filings/${toValue(filingId)}`,
        { query: publicData ? { public: true } : undefined }
      ),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.filing(toValue(businessId), toValue(filingId), publicData)
    })
  }

  function filing<F extends FilingRecord>(
    businessId: MaybeRefOrGetter<string>,
    filingId: MaybeRefOrGetter<string | number>,
    publicData = false,
    options?: QueryOptions<FilingGetByIdResponse<F> | FilingGetByIdPublicResponse>
  ) {
    return useQuery(() => filingOptions(
      businessId,
      filingId,
      publicData,
      options as DefineOptions<FilingGetByIdResponse<F> | FilingGetByIdPublicResponse>
    ))
  }

  function filingChangesOptions(
    businessId: MaybeRefOrGetter<string>,
    filingId: MaybeRefOrGetter<string | number>,
    options?: DefineOptions<DraftChangesReport>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<DraftChangesReport>(
        `businesses/${toValue(businessId)}/filings/${toValue(filingId)}/changes`
      ),
      staleTime: 0, // the report must reflect the business as it is now
      ...options,
      key: keys.filingChanges(toValue(businessId), toValue(filingId))
    })
  }

  function filingChanges(
    businessId: MaybeRefOrGetter<string>,
    filingId: MaybeRefOrGetter<string | number>,
    options?: QueryOptions<DraftChangesReport>
  ) {
    return useQuery(() => filingChangesOptions(businessId, filingId, options as DefineOptions<DraftChangesReport>))
  }

  function filingCommentsOptions(
    url: string,
    options?: DefineOptions<{ comments: { comment: BusinessComment }[] }>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<{ comments: { comment: BusinessComment }[] }>('', { baseURL: url }),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.filingComments(url)
    })
  }

  function filingComments(
    url: string,
    options?: QueryOptions<{ comments: { comment: BusinessComment }[] }>
  ) {
    return useQuery(() => filingCommentsOptions(
      url, options as DefineOptions<{ comments: { comment: BusinessComment }[] }>
    ))
  }

  function filingDocumentUrlsOptions(
    businessId: MaybeRefOrGetter<string>,
    filingId: MaybeRefOrGetter<string | number>,
    options?: DefineOptions<{ documents: BusinessFilingDocumentUrls }>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<{ documents: BusinessFilingDocumentUrls }>(
        `businesses/${toValue(businessId)}/filings/${toValue(filingId)}/documents`
      ),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.filingDocumentUrls(toValue(businessId), toValue(filingId))
    })
  }

  function filingDocumentUrls(
    businessId: MaybeRefOrGetter<string>,
    filingId: MaybeRefOrGetter<string | number>,
    options?: QueryOptions<{ documents: BusinessFilingDocumentUrls }>
  ) {
    return useQuery(() => filingDocumentUrlsOptions(
      businessId, filingId, options as DefineOptions<{ documents: BusinessFilingDocumentUrls }>)
    )
  }

  function filingValidateSectionOptions(
    businessId: MaybeRefOrGetter<string>,
    payload: FilingValidateSectionRequest,
    options?: DefineOptions<FilingValidateSectionResponse>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<FilingValidateSectionResponse>(
        `businesses/${toValue(businessId)}/filings/validate-section`, {
          method: 'POST',
          body: payload
        }
      ),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.filingValidateSection(toValue(businessId), payload)
    })
  }

  function filingValidateSection(
    businessId: MaybeRefOrGetter<string>,
    payload: FilingValidateSectionRequest,
    options?: QueryOptions<FilingValidateSectionResponse>
  ) {
    return useQuery(() => filingValidateSectionOptions(
      businessId, payload, options as DefineOptions<FilingValidateSectionResponse>)
    )
  }

  function ledgerOptions(
    businessId: MaybeRefOrGetter<string>,
    effectiveDate?: IsoDatePacific,
    options?: DefineOptions<{ filings: BusinessLedgerItem[] }>
  ) {
    const config = { params: effectiveDate ? { effective_date: effectiveDate } : {} }
    return defineQueryOptions({
      query: () => $businessApi<{ filings: BusinessLedgerItem[] }>(`businesses/${toValue(businessId)}/filings`, config),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.ledger(toValue(businessId), effectiveDate ?? '')
    })
  }

  function ledger(
    businessId: MaybeRefOrGetter<string>,
    effectiveDate?: IsoDatePacific,
    options?: QueryOptions<{ filings: BusinessLedgerItem[] }>
  ) {
    return useQuery(
      () => ledgerOptions(businessId, effectiveDate, options as DefineOptions<{ filings: BusinessLedgerItem[] }>)
    )
  }

  function linkedNameRequestOptions(
    nrNumber: MaybeRefOrGetter<string>,
    options?: DefineOptions<NameRequest>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<NameRequest>(`nameRequests/${toValue(nrNumber)}/validate`),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.linkedNameRequest(toValue(nrNumber))
    })
  }

  function linkedNameRequest(
    nrNumber: MaybeRefOrGetter<string>,
    options?: QueryOptions<NameRequest>
  ) {
    return useQuery(() => linkedNameRequestOptions(nrNumber, options as DefineOptions<NameRequest>))
  }

  function partiesOptions(
    businessId: MaybeRefOrGetter<string>,
    query?: BusinessPartiesQuery,
    options?: DefineOptions<{ parties: OrgPerson[] }>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<{ parties: OrgPerson[] }>(`businesses/${toValue(businessId)}/parties`, {
        query
      }),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.parties(toValue(businessId), query)
    })
  }

  function parties(
    businessId: MaybeRefOrGetter<string>,
    query?: BusinessPartiesQuery,
    options?: QueryOptions<{ parties: OrgPerson[] }>
  ) {
    return useQuery(() => partiesOptions(businessId, query, options as DefineOptions<{ parties: OrgPerson[] }>))
  }

  function resolutionsOptions(
    businessId: MaybeRefOrGetter<string>,
    isSpecial = false,
    options?: DefineOptions<{ resolutions: Resolution[] }>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<{ resolutions: Resolution[] }>(`businesses/${toValue(businessId)}/resolutions`, {
        query: isSpecial ? { type: 'SPECIAL' } : undefined
      }),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.resolutions(toValue(businessId), isSpecial)
    })
  }

  function resolutions(
    businessId: MaybeRefOrGetter<string>,
    isSpecial = false,
    options?: QueryOptions<{ resolutions: Resolution[] }>
  ) {
    return useQuery(() => resolutionsOptions(
      businessId,
      isSpecial,
      options as DefineOptions<{ resolutions: Resolution[] }>)
    )
  }

  function reviewOptions<M = unknown>(
    reviewId: MaybeRefOrGetter<string | number>,
    options?: DefineOptions<Review<M>>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<Review<M>>(`admin/reviews/${toValue(reviewId)}`),
      staleTime: 0, // staff decide on the review as it is now
      ...options,
      key: keys.review(toValue(reviewId))
    })
  }

  function review<M = unknown>(
    reviewId: MaybeRefOrGetter<string | number>,
    options?: QueryOptions<Review<M>>
  ) {
    return useQuery(() => reviewOptions(reviewId, options as DefineOptions<Review<M>>))
  }

  function reviewsOptions<M = unknown>(
    query?: ReviewsQuery,
    options?: DefineOptions<ReviewsResponse<M>>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<ReviewsResponse<M>>('admin/reviews', {
        query
      }),
      staleTime: 0, // staff decide on the review as it is now
      ...options,
      key: keys.reviews(query)
    })
  }

  function reviews<M = unknown>(
    query?: ReviewsQuery,
    options?: QueryOptions<ReviewsResponse<M>>
  ) {
    return useQuery(() => reviewsOptions(query, options as DefineOptions<ReviewsResponse<M>>))
  }

  function shareClassOptions(
    businessId: MaybeRefOrGetter<string>,
    classId?: string | number,
    options?: DefineOptions<ShareClassesResponse>
  ) {
    const url = classId
      ? `businesses/${toValue(businessId)}/share-classes/${classId}`
      : `businesses/${toValue(businessId)}/share-classes`
    return defineQueryOptions({
      query: () => $businessApi<ShareClassesResponse>(url),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.shareClasses(toValue(businessId), classId)
    })
  }

  function shareClasses(
    businessId: MaybeRefOrGetter<string>,
    classId?: string | number,
    options?: QueryOptions<ShareClassesResponse>
  ) {
    return useQuery(() => shareClassOptions(businessId, classId, options as DefineOptions<ShareClassesResponse>))
  }

  function tasksOptions(
    businessId: MaybeRefOrGetter<string>,
    options?: DefineOptions<TaskGetResponse>
  ) {
    return defineQueryOptions({
      query: () => $businessApi<TaskGetResponse>(`businesses/${toValue(businessId)}/tasks`),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.tasks(toValue(businessId))
    })
  }

  function tasks(
    businessId: MaybeRefOrGetter<string>,
    options?: QueryOptions<TaskGetResponse>
  ) {
    return useQuery(() => tasksOptions(businessId, options as DefineOptions<TaskGetResponse>))
  }

  // auth api queries
  function authInfoOptions(
    businessId: MaybeRefOrGetter<string>,
    options?: DefineOptions<AuthInformation>
  ) {
    return defineQueryOptions({
      query: () => $authApi<AuthInformation>(`/entities/${toValue(businessId)}`),
      staleTime: DEFAULT_STALE_TIME,
      ...options,
      key: keys.authInfo(toValue(businessId))
    })
  }

  function authInfo(
    businessId: MaybeRefOrGetter<string>,
    options?: QueryOptions<AuthInformation>
  ) {
    return useQuery(() => authInfoOptions(businessId, options as DefineOptions<AuthInformation>))
  }

  return {
    addresses,
    addressesOptions,
    aliases,
    aliasesOptions,
    authorizedActions,
    authorizedActionsOptions,
    business,
    businessOptions,
    businessExt,
    businessExtOptions,
    bootstrapFiling,
    bootstrapFilingOptions,
    courtOrders,
    courtOrdersOptions,
    document,
    documentOptions,
    filing,
    filingOptions,
    filingChanges,
    filingChangesOptions,
    filingComments,
    filingCommentsOptions,
    filingDocumentUrls,
    filingDocumentUrlsOptions,
    filingValidateSection,
    filingValidateSectionOptions,
    ledger,
    ledgerOptions,
    linkedNameRequest,
    linkedNameRequestOptions,
    parties,
    partiesOptions,
    resolutions,
    resolutionsOptions,
    review,
    reviewOptions,
    reviews,
    reviewsOptions,
    shareClasses,
    shareClassOptions,
    tasks,
    tasksOptions,
    // auth api queries
    authInfo,
    authInfoOptions
  }
}
