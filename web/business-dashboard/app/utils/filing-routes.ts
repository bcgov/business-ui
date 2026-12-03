export type FilingRouteApp = 'edit' | 'filings' | 'personRoles'

export interface FilingRoute {
  app: FilingRouteApp
  path: string
  query?: Record<string, string>
}

/** Where a business's offices are changed. */
export const getAddressChangeRoute = (identifier: string, isFirm: boolean): FilingRoute => isFirm
  ? { app: 'edit', path: `${identifier}/change` }
  : { app: 'filings', path: `${identifier}/standalone-addresses`, query: { filingId: '0' } }

/** Where a business's directors, partners or proprietor are changed. */
export const getPartyChangeRoute = (identifier: string, isFirm: boolean, isMigrated: boolean): FilingRoute => {
  if (isFirm) {
    return { app: 'edit', path: `${identifier}/change` }
  }
  return isMigrated
    ? { app: 'personRoles', path: `manage-directors/${identifier}` }
    : { app: 'filings', path: `${identifier}/standalone-directors`, query: { filingId: '0' } }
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
  url.searchParams.set('businessid', identifier)
  for (const [key, value] of Object.entries(route.query ?? {})) {
    url.searchParams.set(key, value)
  }
  return url.toString()
}
