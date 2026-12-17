// https://github.com/bcgov/business-schemas/blob/main/src/registry_schemas/schemas/agm_extension.json
export interface AgmExtensionPayload extends FilingPayloadData {
  year: string
  isFirstAgm: boolean | null
  extReqForAgmYear: boolean | null
  prevAgmRefDate?: string | null
  expireDateCurrExt?: string | null
}

export interface AgmExtensionFiling {
  agmExtension: AgmExtensionPayload
}

export type AgmExtensionDraftState = FilingGetByIdResponse<AgmExtensionFiling>

/** What the extension rules gave for the request when it was submitted. */
export interface AgmExtensionEligibility {
  eligible: boolean
  reasons: AgmExtensionDeclineReason[]
  extensionDuration?: number
  totalApprovedExt?: number
  expireDateApprovedExt?: string
}

/** The `meta` of an AGM Extension staff review. */
export interface AgmExtensionReviewMeta {
  eligibility: AgmExtensionEligibility
  warnings: Array<{ error: string, path?: string }>
  goodStanding: boolean
}

export type AgmExtensionReview = Review<AgmExtensionReviewMeta>

/** What the review page suggests staff do with the request. */
export interface AgmExtensionRecommendation {
  approve: boolean
  scenario?: AgmExtensionApproveScenario
  // the date the rules extend the AGM to, when they grant an extension
  extensionDate?: string
  declineReasons: AgmExtensionDeclineReason[]
}
