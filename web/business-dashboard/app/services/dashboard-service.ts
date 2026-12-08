interface CommentResponse { comment: BusinessComment }

/** Dashboard-only calls, on the layer's business api client. */
export const useDashboardService = () => {
  const { $authApi, $businessApi, $payApi } = useNuxtApp()

  /** The filings a business of the legal type could file in the state (whatever its own restrictions). */
  const getCouldFile = async (legalType: string, state: string): Promise<ActionFiling[]> => {
    const response = await $businessApi<{ couldFile: { filing: { filingTypes: ActionFiling[] } } }>(
      `businesses/allowable/${legalType}/${state}`
    )
    return response.couldFile?.filing?.filingTypes || []
  }

  const getArReminder = async (businessId: string): Promise<boolean> =>
    (await $businessApi<{ arReminder: boolean }>(`businesses/${businessId}/ar-reminder`)).arReminder

  const putArReminder = (businessId: string, arReminder: boolean) =>
    $businessApi(`businesses/${businessId}/ar-reminder`, { body: { arReminder }, method: 'PUT' })

  const getBusinessComments = async (businessId: string): Promise<BusinessComment[]> => {
    const response = await $businessApi<{ comments: CommentResponse[] }>(`businesses/${businessId}/comments`)
    return sortNewestFirst(response.comments.map(item => item.comment))
  }

  const postBusinessComment = (businessId: string, comment: string) =>
    $businessApi<CommentResponse>(`businesses/${businessId}/comments`, {
      body: { comment: { businessId, comment } },
      method: 'POST'
    })

  const postFilingComment = (businessId: string, filingId: number, comment: string) =>
    $businessApi<CommentResponse>(`businesses/${businessId}/filings/${filingId}/comments`, {
      body: { comment: { comment, filingId } },
      method: 'POST'
    })

  /** Saves a draft of the filing type and returns its id. */
  const createDraftFiling = async (
    business: BusinessData,
    filingType: FilingType,
    data: Record<string, unknown> = {}
  ): Promise<number> => {
    // startDate: firms only
    const firm = business as BusinessData & { startDate?: string }
    const { foundingDate, identifier, legalName, legalType, startDate } = firm
    const response = await $businessApi<{ filing: { header: { filingId: number } } }>(
      `businesses/${identifier}/filings`,
      {
        body: {
          filing: {
            business: { foundingDate, identifier, legalName, legalType, startDate },
            header: { date: getToday(), name: filingType },
            [filingType]: data
          }
        },
        method: 'POST',
        query: { draft: true }
      }
    )
    const filingId = Number(response.filing?.header?.filingId)
    if (Number.isNaN(filingId)) {
      throw new Error(`No filing id returned for the ${filingType} draft`)
    }
    return filingId
  }

  /** Cancels the filing's payment: the filing goes back to a draft. */
  const cancelPayment = (businessId: string, filingId: number) =>
    $businessApi(`businesses/${businessId}/filings/${filingId}`, { method: 'PATCH' })

  /** The pay api's description of each payment status code; codes it answers with `{}` (unknown) are left out. */
  const getPayErrors = async (codes: string[]): Promise<Record<string, PayError>> => {
    const errors = await Promise.all(codes.map(code =>
      $payApi<Partial<PayError>>(`/codes/errors/${code}`).catch(() => undefined)
    ))
    return Object.fromEntries(codes.flatMap((code, i) => isPayError(errors[i]) ? [[code, errors[i]]] : []))
  }

  /** The number that identifies the account's online banking payments. */
  const getCfsAccountNumber = async (accountId: number | string): Promise<string | undefined> =>
    (await $payApi<{ cfsAccount?: { cfsAccountNumber?: string } }>(`/accounts/${accountId}`))
      .cfsAccount?.cfsAccountNumber

  /** Other accounts' pending requests to manage the business. */
  const getAffiliationRequests = async (
    businessId: string,
    accountId: number | string
  ): Promise<AffiliationInvitation[]> => {
    const response = await $authApi<{ affiliationInvitations?: AffiliationInvitation[] }>(
      '/affiliationInvitations',
      { query: { businessIdentifier: businessId, statuses: 'PENDING', toOrgId: accountId } }
    )
    return (response.affiliationInvitations || [])
      .filter(invitation => invitation.type === 'REQUEST' && invitation.status === 'PENDING')
  }

  const answerAffiliationRequest = (invitationId: number, isAuthorized: boolean) =>
    $authApi<AffiliationInvitation>(
      `/affiliationInvitations/${invitationId}/authorization/${isAuthorized ? 'accept' : 'refuse'}`,
      { method: 'PATCH' }
    )

  /** Whether the account has an active Competent Authority search product. */
  const getIsCompetentAuthority = async (accountId: number | string): Promise<boolean> => {
    const products = await $authApi<Array<{ code: string, subscriptionStatus: string }>>(
      `/orgs/${accountId}/products`
    )
    return products.some(product => product.code === 'CA_SEARCH' && product.subscriptionStatus === 'ACTIVE')
  }

  return {
    answerAffiliationRequest,
    cancelPayment,
    createDraftFiling,
    getAffiliationRequests,
    getCfsAccountNumber,
    getIsCompetentAuthority,
    getPayErrors,
    getArReminder,
    getBusinessComments,
    getCouldFile,
    postBusinessComment,
    postFilingComment,
    putArReminder
  }
}
