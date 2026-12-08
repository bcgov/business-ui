export interface ObligationsWording {
  /** keys of the group's `changes` */
  changes: string[]
  group: 'corp' | 'firm'
}

const CORP: ObligationsWording = {
  changes: ['annualReports', 'directors', 'addresses'],
  group: 'corp'
}

const FIRM: ObligationsWording = {
  changes: ['businessName', 'businessAddress', 'partyDetails', 'membership', 'natureOfBusiness', 'dissolution'],
  group: 'firm'
}

const WORDING: Partial<Record<CorpTypeCd, ObligationsWording>> = {
  [CorpTypeCd.BC_CCC]: CORP,
  [CorpTypeCd.BC_COMPANY]: CORP,
  [CorpTypeCd.BC_ULC_COMPANY]: CORP,
  [CorpTypeCd.BEN_CONTINUE_IN]: CORP,
  [CorpTypeCd.BENEFIT_COMPANY]: CORP,
  [CorpTypeCd.CCC_CONTINUE_IN]: CORP,
  [CorpTypeCd.CONTINUE_IN]: CORP,
  [CorpTypeCd.ULC_CONTINUE_IN]: CORP,
  [CorpTypeCd.PARTNERSHIP]: FIRM,
  [CorpTypeCd.SOLE_PROP]: FIRM
}

const APPLICATIONS = [
  FilingType.AMALGAMATION_APPLICATION,
  FilingType.CONTINUATION_IN,
  FilingType.INCORPORATION_APPLICATION,
  FilingType.REGISTRATION
]

/** The `todo.obligations` wording for the legal type; none for the types without an obligations notice. */
export const getObligationsWording = (legalType?: string): ObligationsWording | undefined =>
  WORDING[legalType as CorpTypeCd]

/** The history holds nothing but the filing that created the business. */
export const hasOnlyApplicationFiling = (filings: Array<Pick<BusinessLedgerItem, 'name'>>): boolean =>
  filings.length === 1 && APPLICATIONS.includes(filings[0]!.name)
