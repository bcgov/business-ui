export const ONLINE_BANKING = 'ONLINE_BANKING'

export interface TodoContext extends TodoTextContext {
  /** undefined: a temp registration */
  business?: BusinessData
  can: (action: DashboardAction) => boolean
  isAuthorized: (action: AuthorizedAction) => boolean
  isAuthorizedForFiling: (type: FilingType) => boolean
  /** an AGM Extension is waiting on staff: no annual report can be filed until it is decided */
  isAgmExtensionInReview: boolean
  isBaseCompany: boolean
  /** court order drafts are resumed in the corps app */
  isCourtOrderMigrated: boolean
  isManagedInColin: boolean
  /** the temp registration's name request */
  nameRequest?: NameRequest
  /** pay api descriptions by payment status code */
  payErrors: Record<string, PayError | undefined>
}

type FilingData = Record<string, unknown> | undefined

interface FilingState {
  data: FilingData
  header: TodoHeader
  isOnlineBanking: boolean
  isPayCompleted: boolean
  name: FilingType
  payError?: PayError
  status: FilingStatus
  subType?: FilingSubType
}

const NAME_REQUEST_FILINGS = [
  FilingType.AMALGAMATION_APPLICATION,
  FilingType.CHANGE_OF_REGISTRATION,
  FilingType.CONTINUATION_IN,
  FilingType.INCORPORATION_APPLICATION,
  FilingType.REGISTRATION
]

// only users who may file these get a button
const STAFF_FILINGS = [
  FilingType.AMALGAMATION_OUT,
  FilingType.CHANGE_OF_LIQUIDATORS,
  FilingType.CHANGE_OF_RECEIVERS,
  FilingType.CONTINUATION_OUT,
  FilingType.CONVERSION,
  FilingType.CORRECTION,
  FilingType.COURT_ORDER,
  FilingType.NOTICE_OF_WITHDRAWAL,
  FilingType.RESTORATION
]

// drafts with a page to resume them in; any other draft can only be deleted
const RESUMABLE_DRAFTS = [
  FilingType.AGM_EXTENSION,
  FilingType.AGM_LOCATION_CHANGE,
  FilingType.ALTERATION,
  FilingType.AMALGAMATION_APPLICATION,
  FilingType.AMALGAMATION_OUT,
  FilingType.ANNUAL_REPORT,
  FilingType.CHANGE_OF_ADDRESS,
  FilingType.CHANGE_OF_DIRECTORS,
  FilingType.CHANGE_OF_LIQUIDATORS,
  FilingType.CHANGE_OF_OFFICERS,
  FilingType.CHANGE_OF_RECEIVERS,
  FilingType.CHANGE_OF_REGISTRATION,
  FilingType.CONSENT_AMALGAMATION_OUT,
  FilingType.CONSENT_CONTINUATION_OUT,
  FilingType.CONTINUATION_IN,
  FilingType.CONTINUATION_OUT,
  FilingType.CONVERSION,
  FilingType.CORRECTION,
  FilingType.COURT_ORDER,
  FilingType.DISSOLUTION,
  FilingType.INCORPORATION_APPLICATION,
  FilingType.REGISTRATION,
  FilingType.RESTORATION,
  FilingType.REVIEW_IMPORTED_DATA,
  FilingType.SPECIAL_RESOLUTION,
  FilingType.TRANSITION
]

const EMPTY_FILING_SECTIONS: Partial<Record<FilingType, string[]>> = {
  [FilingType.AMALGAMATION_APPLICATION]: ['amalgamatingBusinesses', 'shareStructure'],
  [FilingType.CONTINUATION_IN]: ['authorization', 'foreignJurisdiction', 'shareStructure'],
  [FilingType.INCORPORATION_APPLICATION]: ['shareClasses'],
  [FilingType.REGISTRATION]: ['shareClasses']
}

const EMPTY_FILING_LABELS: Partial<Record<FilingType, string>> = {
  [FilingType.AMALGAMATION_APPLICATION]: 'todo.button.amalgamationApplication',
  [FilingType.CONTINUATION_IN]: 'todo.button.continuationIn',
  [FilingType.REGISTRATION]: 'todo.button.registration'
}

const DELETE_LABELS: Partial<Record<FilingType, string>> = {
  [FilingType.ALTERATION]: 'todo.button.deleteAlteration',
  [FilingType.SPECIAL_RESOLUTION]: 'todo.button.deleteSpecialResolution'
}

const getTaskFilingData = (filing: TaskTodo): FilingData =>
  (filing as unknown as Record<string, FilingData>)[filing.header.name]

const warningMessages = (business?: BusinessData) => (business?.warnings || []).map(warning => warning.message)

const missingInfoWarnings = (ctx: TodoContext) =>
  getMissingInfoCategories(ctx.business?.warnings).map(category => ctx.t(`todo.reviewImportedData.${category}`))

/** A temp registration's draft nobody has filled in yet. */
const isEmptyFiling = (state: FilingState, ctx: TodoContext): boolean => {
  const sections = EMPTY_FILING_SECTIONS[state.name]
  if (ctx.business || !sections) {
    return false
  }
  return ![...sections, 'contactPoint', 'offices', 'parties'].some(section => state.data?.[section])
}

// ---- new filings the business must make ----

interface NewTodoInput {
  ctx: TodoContext
  header: TodoHeader
  task: TaskItem
  /** every task of the business */
  tasks: TaskItem[]
  todo: DashboardTodo
}

const fileButton = (labelKey: string, disabled: boolean, { ctx, header, todo }: NewTodoInput) => {
  if ((header.status || FilingStatus.NEW) === FilingStatus.NEW) {
    todo.button = { action: 'file', disabled, label: ctx.t(labelKey) }
  }
}

/** Year of the closest earlier annual report still to file. */
const getPreviousArYear = (year: number, tasks: TaskItem[]): number | undefined => {
  const years = tasks
    .map(item => (item.task as Partial<TodoTask>).todo?.header as TodoHeader | undefined)
    .filter(header => header?.name === FilingType.ANNUAL_REPORT)
    .map(header => header?.ARFilingYear || 0)
    .filter(earlier => earlier && earlier < year)
  return years.length ? Math.max(...years) : undefined
}

function addAnnualReport(input: NewTodoInput) {
  const { ctx, header, task, tasks, todo } = input
  const enabled = task.enabled && !ctx.isManagedInColin
  todo.enabled = enabled
  todo.arFilingYear = header.ARFilingYear
  if (enabled && !ctx.isBaseCompany) {
    todo.statusParts = [ctx.t('todo.annualReport.subtitle')]
  }
  // a company sees when each report is due, and why a later one has to wait
  if (ctx.isBaseCompany && (header.status || FilingStatus.NEW) === FilingStatus.NEW) {
    todo.dueDate = header.arDueDate ? toReadableDate(header.arDueDate) : undefined
    const previousYear = task.enabled ? undefined : getPreviousArYear(header.ARFilingYear || 0, tasks)
    if (previousYear) {
      todo.description = ctx.t('todo.annualReport.availableAfter', { year: previousYear })
    } else if (!task.enabled && ctx.isAgmExtensionInReview) {
      todo.description = ctx.t('todo.annualReport.availableAfterAgmExtension')
    }
  }
  fileButton('todo.button.fileAnnualReport', !enabled || !ctx.can('annualReport'), input)
}

/** Liquidation reports can be filed in any order, so every year's report is enabled. */
function addLiquidationReport(input: NewTodoInput) {
  const { ctx, header, task, todo } = input
  const enabled = task.enabled && !ctx.isManagedInColin
  todo.enabled = enabled
  todo.subType = FilingSubType.LIQUIDATION_REPORT
  todo.liquidationReportYear = header.liquidationReportYear
  todo.displayName = ctx.filingName(FilingType.CHANGE_OF_LIQUIDATORS, FilingSubType.LIQUIDATION_REPORT)
  todo.title = ctx.t('todo.title.liquidationReport', { year: header.liquidationReportYear })
  todo.dueDate = header.lrDueDate ? toReadableDate(header.lrDueDate) : undefined
  fileButton('todo.button.fileLiquidationReport', !enabled || !ctx.can('liquidationReport'), input)
}

function addConversion(input: NewTodoInput) {
  input.todo.warnings = warningMessages(input.ctx.business)
  input.todo.expansion = 'conversion'
  fileButton('todo.button.fileConversion', !input.task.enabled, input)
}

function addReviewImportedData(input: NewTodoInput) {
  const { ctx, task, todo } = input
  todo.titleIcon = true
  todo.content = 'reviewImportedData'
  todo.warnings = missingInfoWarnings(ctx)
  fileButton('todo.button.reviewImportedData', !task.enabled || !ctx.can('reviewImportedData'), input)
}

function addTransition(input: NewTodoInput) {
  const { ctx, task, todo } = input
  const canFile = ctx.can('transition')
  if (task.enabled) {
    todo.checkbox = { disabled: !canFile, label: ctx.t('todo.transition.checkbox'), textPath: 'todo.transition.text' }
  }
  fileButton('todo.button.beginApplication', !task.enabled || !canFile, input)
}

const NEW_TODOS: Partial<Record<FilingType, { add: (input: NewTodoInput) => void, authAction: AuthorizedAction }>> = {
  [FilingType.ANNUAL_REPORT]: { add: addAnnualReport, authAction: AuthorizedAction.ANNUAL_REPORT_FILING },
  [FilingType.CHANGE_OF_LIQUIDATORS]: { add: addLiquidationReport, authAction: AuthorizedAction.STAFF_FILINGS },
  [FilingType.CONVERSION]: { add: addConversion, authAction: AuthorizedAction.FIRM_CONVERSION_FILING },
  [FilingType.REVIEW_IMPORTED_DATA]: {
    add: addReviewImportedData,
    authAction: AuthorizedAction.REVIEW_IMPORTED_DATA_FILING
  },
  [FilingType.TRANSITION]: { add: addTransition, authAction: AuthorizedAction.TRANSITION_FILING }
}

/** A filing the business has to make: shown only to users who may file it. */
function buildNewTodo(task: TaskItem, ctx: TodoContext, tasks: TaskItem[]): DashboardTodo | undefined {
  const { header } = (task.task as TodoTask).todo
  const rule = header ? NEW_TODOS[header.name] : undefined
  if (!rule || !ctx.isAuthorized(rule.authAction)) {
    return undefined
  }
  const name = ctx.filingName(header.name, undefined, (header as TodoHeader).ARFilingYear)
  const todo: DashboardTodo = {
    displayName: name,
    enabled: task.enabled,
    hasError: false,
    key: `todo-${header.name}-${task.order}`,
    name: header.name,
    statusParts: [],
    title: getTodoTitle({ ctx, header, isAlteringToBen: false, name })
  }
  rule.add({ ctx, header, task, tasks, todo })
  return todo
}

// ---- filings started and not finished ----

const draftStatus = (state: FilingState, ctx: TodoContext): string => {
  if (state.payError) {
    return ctx.t('todo.status.paymentIncomplete')
  }
  return NAME_REQUEST_FILINGS.includes(state.name) && ctx.nameRequest
    ? getNrApprovedText(ctx.nameRequest.expirationDate, ctx.t)
    : ctx.t('todo.status.draft')
}

const pendingPayment = (state: FilingState, ctx: TodoContext): string => {
  if (state.isOnlineBanking) {
    return ctx.t('todo.status.pendingOnlineBanking')
  }
  return ctx.t(state.isPayCompleted ? 'todo.status.paymentCompleted' : 'todo.status.paymentIncomplete')
}

/** What the filing is waiting on, under its title. */
function addStatus(todo: DashboardTodo, state: FilingState, ctx: TodoContext) {
  const pending = ctx.t('todo.status.pending')
  const submission = { date: toDate(state.header.date || ''), submitter: state.header.submitter }
  const nameRequestLine = ctx.nameRequest ? [getNrApprovedText(ctx.nameRequest.expirationDate, ctx.t)] : []

  switch (state.status) {
    case FilingStatus.DRAFT:
      todo.statusParts = [draftStatus(state, ctx)]
      if (state.name === FilingType.REVIEW_IMPORTED_DATA) {
        todo.titleIcon = true
        todo.content = 'reviewImportedData'
      }
      break
    case FilingStatus.PENDING:
    case FilingStatus.PENDING_CORRECTION:
      if ([FilingType.ALTERATION, FilingType.CORRECTION].includes(state.name)) {
        todo.statusParts = [pending]
      } else {
        todo.statusIcon = true
        todo.statusParts = [pending, pendingPayment(state, ctx)]
      }
      break
    case FilingStatus.ERROR:
      todo.statusParts = [pending, ctx.t('todo.status.paymentIncomplete')]
      break
    case FilingStatus.PAID:
      todo.statusParts = [pending, ctx.t('todo.status.paid')]
      break
    case FilingStatus.CHANGE_REQUESTED:
      Object.assign(todo, { statusParts: [ctx.t('todo.status.changeRequested')], statusWarning: true, submission })
      todo.nameRequestLine = nameRequestLine[0]
      break
    case FilingStatus.APPROVED:
      if (state.name === FilingType.CONTINUATION_IN) {
        Object.assign(todo, { statusParts: [ctx.t('todo.status.continuationApproved')], submission })
        todo.nameRequestLine = nameRequestLine[0]
      }
      break
  }
}

/** A draft that can only be deleted: it has no page to resume it in. */
const isDeleteOnly = (state: FilingState, ctx: TodoContext): boolean => {
  if (!RESUMABLE_DRAFTS.includes(state.name)) {
    return true
  }
  switch (state.name) {
    case FilingType.COURT_ORDER:
      return !ctx.isCourtOrderMigrated
    case FilingType.DISSOLUTION:
      return state.subType === FilingSubType.DISSOLUTION_ADMINISTRATIVE
    case FilingType.SPECIAL_RESOLUTION:
      return !!ctx.business && !ctx.business.goodStanding
    default:
      return false
  }
}

const resumeLabel = (state: FilingState, ctx: TodoContext): string => {
  if (!isEmptyFiling(state, ctx)) {
    return ctx.t('todo.button.resume')
  }
  if (state.name === FilingType.INCORPORATION_APPLICATION) {
    return ctx.t(`todo.button.${ctx.nameRequest ? 'incorporationApplicationWithNr' : 'incorporationApplication'}`)
  }
  return ctx.t(EMPTY_FILING_LABELS[state.name] || 'todo.button.resume')
}

const deleteLabel = (todo: DashboardTodo, state: FilingState, ctx: TodoContext): string => {
  if (!ctx.business) {
    return ctx.t('todo.button.deleteNamed', { name: todo.displayName })
  }
  if (state.subType === FilingSubType.DISSOLUTION_VOLUNTARY) {
    return ctx.t('todo.button.deleteNamed', { name: ctx.t(`todo.dissolution.${ctx.isFirm ? 'firm' : state.subType}`) })
  }
  return ctx.t(DELETE_LABELS[state.name] || 'todo.button.deleteDraft')
}

function addDraftButton(todo: DashboardTodo, state: FilingState, ctx: TodoContext) {
  if (isDeleteOnly(state, ctx)) {
    todo.button = { action: 'delete', label: ctx.t('todo.button.deleteDraft') }
    return
  }
  todo.button = { action: 'resume', disabled: !todo.enabled, label: resumeLabel(state, ctx) }
  todo.menu = { action: 'delete', label: deleteLabel(todo, state, ctx) }
}

function addButton(todo: DashboardTodo, state: FilingState, ctx: TodoContext) {
  const disabled = !todo.enabled
  if (STAFF_FILINGS.includes(state.name) && !ctx.isAuthorizedForFiling(state.name)) {
    return
  }
  // a withdrawal that is submitted or has a payment started is left alone
  const isWithdrawal = state.name === FilingType.NOTICE_OF_WITHDRAWAL
  if (isWithdrawal && (state.status === FilingStatus.PENDING || state.header.paymentToken)) {
    return
  }

  switch (state.status) {
    case FilingStatus.DRAFT:
      addDraftButton(todo, state, ctx)
      break
    case FilingStatus.PENDING:
      if (state.isPayCompleted) {
        todo.button = { action: 'refresh', disabled, label: ctx.t('label.refresh') }
        break
      }
      todo.button = {
        action: 'resumePayment',
        disabled,
        label: ctx.t(state.isOnlineBanking ? 'todo.button.changePaymentType' : 'todo.button.resumePayment')
      }
      todo.menu = { action: 'cancelPayment', label: ctx.t('todo.button.cancelPayment') }
      break
    case FilingStatus.ERROR:
      todo.button = { action: 'resumePayment', disabled, label: ctx.t('todo.button.retryPayment') }
      break
    case FilingStatus.CHANGE_REQUESTED:
      todo.button = { action: 'resume', disabled, label: ctx.t('todo.button.makeChanges') }
      break
    case FilingStatus.APPROVED:
      todo.button = { action: 'resume', disabled, label: ctx.t('todo.button.resume') }
      break
  }
}

/** The details about a submitted filing's payment. */
const getPaymentExpansion = ({ isOnlineBanking, isPayCompleted, status }: FilingState): TodoExpansion | undefined => {
  if (status === FilingStatus.PENDING && !isPayCompleted) {
    return isOnlineBanking ? 'onlineBanking' : 'paymentPending'
  }
  if (status === FilingStatus.ERROR) {
    return 'paymentUnsuccessful'
  }
  return status === FilingStatus.PAID || isPayCompleted ? 'paid' : undefined
}

/** The details panel the row opens, if any. */
const getExpansion = (state: FilingState, ctx: TodoContext): TodoExpansion | undefined => {
  const { name, status } = state
  const isDraft = status === FilingStatus.DRAFT
  if (isDraft && state.payError) {
    return 'paymentIncomplete'
  }
  if (name === FilingType.CONVERSION) {
    return 'conversion'
  }
  if (name === FilingType.CORRECTION) {
    return isDraft ? 'correction' : undefined
  }
  if ((isDraft || status === FilingStatus.APPROVED) && ctx.nameRequest) {
    return 'nameRequest'
  }
  return status === FilingStatus.CHANGE_REQUESTED ? 'changeRequested' : getPaymentExpansion(state)
}

const isAlterationToBen = (state: FilingState, ctx: TodoContext): boolean => {
  const alteredType = (state.data?.business as { legalType?: string } | undefined)?.legalType
  return state.name === FilingType.ALTERATION
    && ctx.business?.legalType !== CorpTypeCd.BENEFIT_COMPANY
    && alteredType === CorpTypeCd.BENEFIT_COMPANY
}

function buildFilingTodo(task: TaskItem, ctx: TodoContext): DashboardTodo {
  const { filing } = task.task as FilingTask
  const header = filing.header as TodoHeader
  const state: FilingState = {
    data: getTaskFilingData(filing),
    header,
    isOnlineBanking: (header.paymentMethod as string | undefined) === ONLINE_BANKING,
    isPayCompleted: header.paymentStatusCode === PaymentStatus.COMPLETED,
    name: header.name,
    payError: ctx.payErrors[header.paymentStatusCode],
    status: header.status,
    subType: getTaskFilingSubType(filing)
  }
  const name = ctx.filingName(header.name, state.subType, header.ARFilingYear, header.status)
  const isDraft = state.status === FilingStatus.DRAFT
  // a temp registration is titled by what it is
  const title = ctx.business
    ? getTodoTitle({ ctx, header, isAlteringToBen: isAlterationToBen(state, ctx), name, subType: state.subType })
    : name

  const todo: DashboardTodo = {
    arFilingYear: header.ARFilingYear,
    comment: state.data?.comment as string | undefined,
    correctedFilingSubType: header.correctedFilingSubType,
    correctedFilingType: header.correctedFilingType,
    displayName: name || title,
    enabled: task.enabled,
    expansion: getExpansion(state, ctx),
    filingId: header.filingId,
    hasError: (isDraft && !!state.payError) || [FilingStatus.ERROR, FilingStatus.PAID].includes(state.status),
    key: `filing-${header.filingId}`,
    latestReviewComment: header.latestReviewComment,
    name: header.name,
    nameRequest: ctx.nameRequest,
    payError: state.payError,
    paymentToken: header.paymentToken,
    statusParts: [],
    subType: state.subType,
    title
  }
  if (state.name === FilingType.CONVERSION) {
    todo.warnings = warningMessages(ctx.business)
  }
  if (state.name === FilingType.REVIEW_IMPORTED_DATA) {
    todo.warnings = missingInfoWarnings(ctx)
  }
  addStatus(todo, state, ctx)
  addButton(todo, state, ctx)
  return todo
}

/** Pay error descriptions are only looked up for codes that are not a normal payment status. */
export const getPayErrorCodes = (tasks: TaskItem[]): string[] => {
  const statuses = new Set<string>(Object.values(PaymentStatus))
  const codes = tasks
    .map(task => 'filing' in task.task ? task.task.filing.header?.paymentStatusCode as string | undefined : undefined)
    .filter((code): code is string => !!code && !statuses.has(code))
  return [...new Set(codes)].sort()
}

/** A pay error description with something to show. */
export const isPayError = (error?: Partial<PayError>): error is PayError => !!(error?.title || error?.detail)

/** Whether the To Do list has the Review Imported Data to-do: a started filing, or a new one the user may file. */
export const hasReviewImportedDataTodo = (
  tasks: TaskItem[],
  isAuthorized: (action: AuthorizedAction) => boolean
): boolean => tasks.some(task => 'filing' in task.task
  ? task.task.filing.header.name === FilingType.REVIEW_IMPORTED_DATA && !isPendingPaidTask(task)
  : task.task.todo.header?.name === FilingType.REVIEW_IMPORTED_DATA
    && isAuthorized(AuthorizedAction.REVIEW_IMPORTED_DATA_FILING)
)

/** The notice of withdrawal started on a filed temp registration, until it is filed: a draft, or waiting on payment. */
export const getUnfiledWithdrawal = (bootstrapFiling?: { noticeOfWithdrawal?: unknown }): TaskTodo | undefined => {
  const withdrawal = (bootstrapFiling?.noticeOfWithdrawal as FilingTask | undefined)?.filing
  const status = withdrawal?.header.status
  return status === FilingStatus.DRAFT || status === FilingStatus.PENDING ? withdrawal : undefined
}

/**
 * The To Do rows for the tasks, in task order.
 * - paid filings waiting on the filer: left out (the history lists them)
 * - new filings the user may not file: left out
 */
export const buildTodos = (tasks: TaskItem[], ctx: TodoContext): DashboardTodo[] =>
  [...tasks]
    .sort((a, b) => a.order - b.order)
    .filter(task => !isPendingPaidTask(task))
    .map(task => 'filing' in task.task ? buildFilingTodo(task, ctx) : buildNewTodo(task, ctx, tasks))
    .filter((todo): todo is DashboardTodo => !!todo)

export const buildAffiliationTodo = (invitation: AffiliationInvitation, t: Translate): DashboardTodo => ({
  affiliation: {
    additionalMessage: invitation.additionalMessage || '',
    fromOrgName: invitation.fromOrg.name,
    id: invitation.id
  },
  displayName: '',
  enabled: true,
  expansion: 'affiliation',
  hasError: false,
  key: `affiliation-${invitation.id}`,
  statusParts: [t('todo.affiliation.from', { name: invitation.fromOrg.name })],
  title: t('todo.title.affiliation')
})
