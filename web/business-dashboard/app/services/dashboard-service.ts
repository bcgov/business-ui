interface CommentResponse { comment: BusinessComment }

/** Dashboard-only calls, on the layer's business api client. */
export const useDashboardService = () => {
  const { $businessApi } = useNuxtApp()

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

  return {
    createDraftFiling,
    getArReminder,
    getBusinessComments,
    getCouldFile,
    postBusinessComment,
    postFilingComment,
    putArReminder
  }
}
