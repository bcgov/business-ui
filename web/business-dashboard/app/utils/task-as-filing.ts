const BOOTSTRAP_FILING_TYPES = [
  FilingType.AMALGAMATION_APPLICATION,
  FilingType.CONTINUATION_IN,
  FilingType.INCORPORATION_APPLICATION,
  FilingType.REGISTRATION
]

const SUB_TYPE_KEYS: Partial<Record<FilingType, string>> = {
  [FilingType.AMALGAMATION_APPLICATION]: 'type',
  [FilingType.CHANGE_OF_LIQUIDATORS]: 'type',
  [FilingType.CHANGE_OF_RECEIVERS]: 'type',
  [FilingType.DISSOLUTION]: 'dissolutionType',
  [FilingType.RESTORATION]: 'type'
}

const getTaskFiling = (task: TaskItem) => 'filing' in task.task ? task.task.filing : undefined

/** A paid maintenance filing the filer has not processed yet: shown in the history, not the to-do list. */
export const isPendingPaidTask = (task: TaskItem): boolean => {
  const header = getTaskFiling(task)?.header
  return header?.status === FilingStatus.PENDING
    && header.paymentStatusCode === PaymentStatus.COMPLETED
    && !BOOTSTRAP_FILING_TYPES.includes(header.name)
}

export const getTaskFilingSubType = (filing: TaskTodo): FilingSubType | undefined => {
  const key = SUB_TYPE_KEYS[filing.header.name]
  const data = (filing as unknown as Record<string, Record<string, FilingSubType> | undefined>)[filing.header.name]
  return key ? data?.[key] : undefined
}

/** The ledger item for a task's filing (no documents or comments: the filing is not in the ledger yet). */
export const taskAsLedgerItem = (filing: TaskTodo, displayName: string): BusinessLedgerItem => {
  const { header } = filing
  const toGmt = (date?: string) => toDate(date || '')?.toUTCString() || ''
  return {
    availableOnPaperOnly: header.availableOnPaperOnly,
    businessIdentifier: filing.business.identifier || '',
    commentsCount: 0,
    commentsLink: '',
    data: { applicationDate: header.date, legalFilings: [header.name] },
    displayLedger: true,
    displayName,
    documentsLink: '',
    effectiveDate: toGmt(header.effectiveDate),
    filingId: header.filingId,
    filingLink: '',
    filingSubType: getTaskFilingSubType(filing),
    isFutureEffective: !!(header as { isFutureEffective?: boolean }).isFutureEffective,
    name: header.name,
    paymentDate: header.paymentDate ? toGmt(header.paymentDate) : undefined,
    status: header.status,
    submittedDate: toGmt(header.paymentDate || header.date),
    submitter: header.submitter,
    withdrawalPending: false
  }
}
