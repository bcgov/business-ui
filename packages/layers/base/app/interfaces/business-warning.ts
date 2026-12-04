export interface BusinessWarning {
  code: string
  message: string
  warningType: string
  filing?: string
  data?: {
    amalgamatingBusinesses?: Array<{ identifier: string, legalName?: string, name?: string }>
    amalgamationDate?: FormattedDateTimeGmt
    filingId?: number // FUTURE_EFFECTIVE_AMALGAMATION, staff only: the amalgamation application
    nextLiquidationReportMinDate?: FormattedDateTimeGmt
    officeType?: OfficeType // MISSING_REQUIRED_BUSINESS_INFO office codes
    overdueARs?: boolean
    overdueTransition?: boolean
    partyId?: number // MISSING_REQUIRED_BUSINESS_INFO director codes (= parties.id)
    resultingBusinessIdentifier?: string // FUTURE_EFFECTIVE_AMALGAMATION, staff only: the temp registration
    resultingBusinessName?: string // FUTURE_EFFECTIVE_AMALGAMATION: absent for a numbered company
    stage_1_date?: ApiDateTimeUtc // the date the business entered stage 1
    stage_2_date?: ApiDateTimeUtc // the date the business entered stage 2
    targetDissolutionDate?: IsoDatePacific
    targetStage2Date?: IsoDatePacific
    userDelays?: number
  }
}
