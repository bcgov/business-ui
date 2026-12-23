export interface TodoRouteContext {
  /** the business identifier; empty for a temp registration */
  identifier: string
  /** a correction of the filing type is made in the corps app */
  isCorrectionMigrated: (filingType?: FilingType, filingSubType?: FilingSubType) => boolean
  /** whether the list flag lists the business's legal type */
  isLegalTypeListed: (flag: LDFlag) => boolean
  /** filings that have moved to their new app for this business */
  migrated: Record<'agmLocationChange' | 'agmExtension' | 'annualReport' | 'courtOrder' | 'directorChange', boolean>
  tempIdentifier: string
}

type Todo = Pick<
  DashboardTodo,
  'arFilingYear' | 'correctedFilingSubType' | 'correctedFilingType' | 'filingId' | 'liquidationReportYear' | 'name'
  | 'subType'
>
type TodoRouteBuilder = (todo: Todo, ctx: TodoRouteContext) => FilingRoute | undefined

const draftId = (todo: Todo) => String(todo.filingId)

/** A draft the filings app resumes by its filing id. */
const filingsDraft = (page: string): TodoRouteBuilder => (todo, { identifier }) =>
  ({ app: 'filings', path: `${identifier}/${page}`, query: { filingId: draftId(todo) } })

/** A draft the edit app resumes by its own id parameter. */
const editDraft = (page: string, idParam: string): TodoRouteBuilder => (todo, { identifier }) =>
  ({ app: 'edit', path: `${identifier}/${page}/`, query: { [idParam]: draftId(todo) } })

/** A temp registration the create app resumes by its temp identifier. */
const createDraft = (page: string): TodoRouteBuilder => (_todo, { tempIdentifier }) =>
  ({ app: 'create', path: page, query: { id: tempIdentifier } })

const corpsDraft = (page: string): TodoRouteBuilder => (todo, { identifier }) =>
  ({ app: 'corps', path: `${page}/${identifier}`, query: { draft: draftId(todo) } })

const personRolesDraft = (page: string): TodoRouteBuilder => (todo, { identifier }) =>
  ({ app: 'personRoles', path: `${page}/${identifier}/${todo.subType}`, query: { draft: draftId(todo) } })

/** Shown only for the legal types the flag lists. */
const whenListed = (flag: LDFlag, builder: TodoRouteBuilder): TodoRouteBuilder => (todo, ctx) =>
  ctx.isLegalTypeListed(flag) ? builder(todo, ctx) : undefined

const annualReportRoute: TodoRouteBuilder = (todo, { identifier }) => ({
  app: 'filings',
  path: `${identifier}/annual-report`,
  query: { arFilingYear: String(todo.arFilingYear), filingId: todo.filingId ? draftId(todo) : '0' }
})

const restorationRoute: TodoRouteBuilder = (todo, { identifier }) => {
  const filingId = todo.filingId
  if (todo.subType === FilingSubType.LIMITED_RESTORATION_EXTENSION) {
    return FILING_ROUTES.limitedRestorationExtension({ filingId, identifier })
  }
  return todo.subType === FilingSubType.LIMITED_RESTORATION_TO_FULL
    ? FILING_ROUTES.limitedRestorationToFull({ filingId, identifier })
    : FILING_ROUTES.restoration({ identifier })
}

/** Where a started filing is resumed. */
const RESUME_ROUTES: Partial<Record<FilingType, TodoRouteBuilder>> = {
  [FilingType.AGM_EXTENSION]: (todo, ctx) => ctx.migrated.agmExtension
    ? corpsDraft('agm-extension')(todo, ctx)
    : filingsDraft('agm-extension')(todo, ctx),
  [FilingType.AGM_LOCATION_CHANGE]: (todo, ctx) => ctx.migrated.agmLocationChange
    ? corpsDraft('agm-location-change')(todo, ctx)
    : filingsDraft('agm-location-chg')(todo, ctx),
  [FilingType.ALTERATION]: editDraft('alteration', 'alteration-id'),
  [FilingType.AMALGAMATION_APPLICATION]: createDraft(''),
  [FilingType.AMALGAMATION_OUT]: whenListed(LDFlag.SupportedAmalgamationOutEntities, filingsDraft('amalgamation-out')),
  [FilingType.ANNUAL_REPORT]: annualReportRoute,
  [FilingType.CHANGE_OF_ADDRESS]: filingsDraft('standalone-addresses'),
  [FilingType.CHANGE_OF_DIRECTORS]: (todo, ctx) => ctx.migrated.directorChange
    ? { app: 'personRoles', path: `manage-directors/${ctx.identifier}/`, query: { draft: draftId(todo) } }
    : filingsDraft('standalone-directors')(todo, ctx),
  [FilingType.CHANGE_OF_LIQUIDATORS]: personRolesDraft('manage-liquidators'),
  [FilingType.CHANGE_OF_OFFICERS]: (todo, { identifier }) =>
    ({ app: 'personRoles', path: `officer-change/${identifier}/`, query: { draft: draftId(todo) } }),
  [FilingType.CHANGE_OF_RECEIVERS]: personRolesDraft('manage-receivers'),
  [FilingType.CHANGE_OF_REGISTRATION]: editDraft('change', 'change-id'),
  [FilingType.CONSENT_AMALGAMATION_OUT]: whenListed(
    LDFlag.SupportedConsentAmalgamationOutEntities,
    filingsDraft('consent-amalgamation-out')
  ),
  [FilingType.CONSENT_CONTINUATION_OUT]: filingsDraft('consent-continuation-out'),
  [FilingType.CONTINUATION_IN]: createDraft('continuation-in-business-home'),
  [FilingType.CONTINUATION_OUT]: filingsDraft('continuation-out'),
  [FilingType.CONVERSION]: editDraft('conversion', 'conversion-id'),
  // correcting a correction: where the correction itself is filed decides
  [FilingType.CORRECTION]: (todo, { identifier, isCorrectionMigrated }) => FILING_ROUTES.correction({
    filingId: todo.filingId,
    identifier,
    isMigrated: isCorrectionMigrated(todo.correctedFilingType, todo.correctedFilingSubType)
  }),
  // court order drafts only exist in the corps app
  [FilingType.COURT_ORDER]: (todo, { identifier, migrated }) => migrated.courtOrder
    ? FILING_ROUTES.courtOrder({ filingId: todo.filingId, identifier, isMigrated: true })
    : undefined,
  [FilingType.DISSOLUTION]: (_todo, { identifier }) =>
    ({ app: 'create', path: 'define-dissolution', query: { id: identifier } }),
  [FilingType.INCORPORATION_APPLICATION]: createDraft('incorporation-define-company'),
  [FilingType.REGISTRATION]: createDraft('define-registration'),
  [FilingType.RESTORATION]: restorationRoute,
  [FilingType.REVIEW_IMPORTED_DATA]: corpsDraft('review-imported-data'),
  [FilingType.SPECIAL_RESOLUTION]: editDraft('special-resolution', 'special-resolution-id'),
  [FilingType.TRANSITION]: corpsDraft('transition')
}

/** Where a filing the business has to make is started. */
const FILE_ROUTES: Partial<Record<FilingType, TodoRouteBuilder>> = {
  // the corps app always files the next annual report due: no filing id or year
  [FilingType.ANNUAL_REPORT]: (todo, ctx) => ctx.migrated.annualReport
    ? { app: 'corps', path: `annual-report/${ctx.identifier}` }
    : annualReportRoute(todo, ctx),
  // liquidation reports can be filed in any order, so the report's year is passed
  [FilingType.CHANGE_OF_LIQUIDATORS]: (todo, { identifier }) => ({
    app: 'personRoles',
    path: `manage-liquidators/${identifier}/${FilingSubType.LIQUIDATION_REPORT}`,
    ...(todo.liquidationReportYear && { query: { year: String(todo.liquidationReportYear) } })
  }),
  [FilingType.CONVERSION]: (_todo, { identifier }) => FILING_ROUTES.recordConversion({ identifier }),
  [FilingType.REVIEW_IMPORTED_DATA]: (_todo, { identifier }) =>
    ({ app: 'corps', path: `review-imported-data/${identifier}` }),
  [FilingType.TRANSITION]: (_todo, { identifier }) => ({ app: 'corps', path: `transition/${identifier}` })
}

/** The page a to-do's File / Resume button opens; undefined when there is none for it. */
export const getTodoRoute = (
  action: 'file' | 'resume',
  todo: Todo,
  ctx: TodoRouteContext
): FilingRoute | undefined => {
  const routes = action === 'file' ? FILE_ROUTES : RESUME_ROUTES
  return todo.name ? routes[todo.name]?.(todo, ctx) : undefined
}
