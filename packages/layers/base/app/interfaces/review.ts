/** A decision that staff recorded on a review. */
export interface ReviewResult {
  status: ReviewStatus
  comments: string | null
  reviewer: string
  submissionDate: ApiDateTimeUtc | null
  creationDate: ApiDateTimeUtc
}

/** A filing that is held for a staff decision (eg, continuation in, AGM extension). */
export interface Review<M = unknown> {
  id: number
  nrNumber: string | null
  identifier: string | null
  contactEmail: string | null
  status: ReviewStatus
  submissionDate: ApiDateTimeUtc
  creationDate: ApiDateTimeUtc
  filingId: number
  filingType: FilingType | null
  businessIdentifier: string | null
  legalName: string | null
  results: ReviewResult[]
  /** What the API worked out about the filing when it was submitted - differs per filing type. */
  meta?: M
  /** Only returned when fetching a single review. */
  filingLink?: string
  /** Only returned when fetching a single review. */
  submitter?: string
}

export interface ReviewsQuery {
  filingType?: FilingType
  identifier?: string
  legalName?: string
  status?: ReviewStatus[]
  startDate?: IsoDatePacific
  endDate?: IsoDatePacific
  nrNumber?: string
  contactEmail?: string
  sortBy?: 'nrNumber' | 'contactEmail' | 'submissionDate' | 'status' | 'identifier'
  sortDesc?: boolean
  page?: number
  limit?: number
}

export interface ReviewsResponse<M = unknown> {
  reviews: Review<M>[]
  page: number
  limit: number
  total: number
}

export interface ReviewDecisionBody {
  status: ReviewStatus
  comment?: string
  /** AGM Extension only: the date staff grant the extension to, when they don't follow the recommendation. */
  agmExtensionDate?: IsoDatePacific
}
