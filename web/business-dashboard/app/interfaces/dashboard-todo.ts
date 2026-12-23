export type TodoAction = 'cancelPayment' | 'delete' | 'file' | 'refresh' | 'resume' | 'resumePayment'

export type TodoContent = 'reviewImportedData'

export type TodoExpansion = 'affiliation'
  | 'changeRequested'
  | 'conversion'
  | 'correction'
  | 'nameRequest'
  | 'onlineBanking'
  | 'paid'
  | 'paymentIncomplete'
  | 'paymentPending'
  | 'paymentUnsuccessful'

export interface TodoButton {
  action: TodoAction
  disabled?: boolean
  label: string
}

export interface PayError {
  detail: string
  title: string
  type: string
}

export interface AffiliationInvitation {
  additionalMessage?: string
  fromOrg: { id: number, name: string }
  id: number
  status: string
  type: string
}

/** A row of the To Do list: a draft or unpaid filing, a filing the business must make, or an access request. */
export interface DashboardTodo {
  affiliation?: { additionalMessage: string, fromOrgName: string, id: number }
  arFilingYear?: number
  button?: TodoButton
  /** must be ticked before the button works */
  checkbox?: { disabled: boolean, label: string, textPath: string }
  comment?: string
  content?: TodoContent
  correctedFilingSubType?: FilingSubType
  correctedFilingType?: FilingType
  /** why the to-do cannot be started yet */
  description?: string
  /** the filing's name, for the texts that mention it */
  displayName: string
  dueDate?: string
  enabled: boolean
  expansion?: TodoExpansion
  filingId?: number
  /** red top border and details button */
  hasError: boolean
  key: string
  latestReviewComment?: string
  /** the year of a liquidation report to file */
  liquidationReportYear?: number
  /** the one item of the button's drop-down */
  menu?: TodoButton
  name?: FilingType
  nameRequest?: NameRequest
  /** name request state, under the status line */
  nameRequestLine?: string
  payError?: PayError
  paymentToken?: string
  /** clock icon before the status line */
  statusIcon?: boolean
  /** the status line, divided */
  statusParts: string[]
  /** first status part in the warning colour */
  statusWarning?: boolean
  /** "Submitted by ... on ..." after the status parts */
  submission?: { date?: Date, submitter: string }
  subType?: FilingSubType
  title: string
  titleIcon?: boolean
  warnings?: string[]
}
