export type FilingRouteApp = 'brd' | 'corps' | 'create' | 'edit' | 'filings' | 'personRoles'

export interface FilingRoute {
  app: FilingRouteApp
  path: string
  query?: Record<string, string>
}

export interface FilingRouteContext {
  /** id of the draft or related filing the route points at */
  filingId?: number | string
  identifier: string
  isFirm?: boolean
  /** the filing has moved to its new app */
  isMigrated?: boolean
  subType?: string
}

// the filings app starts a new filing from id 0
const NEW_FILING = { filingId: '0' }

type RouteBuilder = (ctx: FilingRouteContext) => FilingRoute

const filingsRoute = (page: string): RouteBuilder => ({ identifier }) =>
  ({ app: 'filings', path: `${identifier}/${page}`, query: NEW_FILING })
const editRoute = (page: string): RouteBuilder => ({ identifier }) => ({ app: 'edit', path: `${identifier}/${page}` })
const restorationEditRoute = (page: string): RouteBuilder => ({ filingId, identifier }) =>
  ({ app: 'edit', path: `${identifier}/${page}`, query: { 'restoration-id': String(filingId) } })
const consentedOutRoute = (page: string, consentParam: string): RouteBuilder => ({ filingId, identifier }) =>
  ({ app: 'filings', path: `${identifier}/${page}`, query: { ...NEW_FILING, [consentParam]: String(filingId) } })

/** Where each filing the dashboard starts lives. */
export const FILING_ROUTES = {
  agmExtension: ctx => ctx.isMigrated
    ? { app: 'corps', path: `agm-extension/${ctx.identifier}` }
    : filingsRoute('agm-extension')(ctx),
  agmLocationChange: ctx => ctx.isMigrated
    ? { app: 'corps', path: `agm-location-change/${ctx.identifier}` }
    : filingsRoute('agm-location-chg')(ctx),
  alteration: editRoute('alteration'),
  amalgamation: ({ identifier }) => ({ app: 'filings', path: `${identifier}/amalgamation-selection` }),
  amalgamationOut: consentedOutRoute('amalgamation-out', 'consentAmalgamationOutFilingId'),
  consentAmalgamationOut: filingsRoute('consent-amalgamation-out'),
  consentContinuationOut: filingsRoute('consent-continuation-out'),
  continuationOut: consentedOutRoute('continuation-out', 'consentContinuationOutFilingId'),
  // filingId: the correction draft
  correction: ({ filingId, identifier, isMigrated }) => isMigrated
    ? { app: 'corps', path: `correction/${identifier}/${filingId}` }
    : { app: 'edit', path: `${identifier}/correction/`, query: { 'correction-id': String(filingId) } },
  // migrated: filingId is the court order draft
  courtOrder: ctx => ctx.isMigrated
    ? { app: 'corps', path: `court-order/${ctx.identifier}/${ctx.filingId}` }
    : filingsRoute('court-order')(ctx),
  delayDissolution: ({ identifier }) => ({ app: 'corps', path: `dissolution/${identifier}/delay` }),
  digitalCredentials: ({ identifier }) => ({ app: 'filings', path: `${identifier}/digital-credentials/` }),
  firmChange: editRoute('change'),
  limitedRestorationExtension: restorationEditRoute('limitedRestorationExtension'),
  limitedRestorationToFull: restorationEditRoute('limitedRestorationToFull'),
  manageLiquidators: ({ identifier, subType }) =>
    ({ app: 'personRoles', path: `manage-liquidators/${identifier}/${subType}` }),
  manageReceivers: ({ identifier, subType }) =>
    ({ app: 'personRoles', path: `manage-receivers/${identifier}/${subType}` }),
  // filingId: the filing to withdraw
  noticeOfWithdrawal: ({ filingId, identifier }) => ({
    app: 'filings',
    path: `${identifier}/notice-of-withdrawal/`,
    query: { filingToBeWithdrawn: String(filingId), ...NEW_FILING }
  }),
  recordConversion: editRoute('conversion'),
  restoration: ({ identifier }) => ({ app: 'create', path: 'restoration-business-name', query: { id: identifier } }),
  specialResolution: editRoute('special-resolution'),
  viewAccess: ({ identifier }) => ({ app: 'brd', path: `business/${identifier}/viewAccess` }),
  voluntaryDissolution: ({ identifier, isFirm }) => ({
    app: 'create',
    path: isFirm ? 'define-dissolution' : 'dissolution-define-dissolution',
    query: { id: identifier }
  })
} satisfies Record<string, RouteBuilder>

export type FilingRouteName = keyof typeof FILING_ROUTES

/** Where a business's offices are changed. */
export const getAddressChangeRoute = (identifier: string, isFirm: boolean): FilingRoute => isFirm
  ? FILING_ROUTES.firmChange({ identifier })
  : filingsRoute('standalone-addresses')({ identifier })

/** Where a business's directors, partners or proprietor are changed. */
export const getPartyChangeRoute = (identifier: string, isFirm: boolean, isMigrated: boolean): FilingRoute => {
  if (isFirm) {
    return FILING_ROUTES.firmChange({ identifier })
  }
  return isMigrated
    ? { app: 'personRoles', path: `manage-directors/${identifier}` }
    : filingsRoute('standalone-directors')({ identifier })
}

/** The route's url in its app, with the account and business ids the filing apps expect. */
export const toFilingUrl = (
  route: FilingRoute,
  baseUrl: string,
  identifier: string,
  accountId?: number | string
): string => {
  const url = new URL(route.path, baseUrl)
  if (accountId) {
    url.searchParams.set('accountid', String(accountId))
  }
  // none for a temp registration
  if (identifier) {
    url.searchParams.set('businessid', identifier)
  }
  for (const [key, value] of Object.entries(route.query ?? {})) {
    url.searchParams.set(key, value)
  }
  return url.toString()
}
