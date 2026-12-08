import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'
import {
  getBootstrapMock,
  getBusinessAddressesMock,
  getBusinessLedgerMock,
  getBusinessMock,
  getBusinessSettingsMock,
  getCommentsMock,
  getDocumentsMock,
  getLdarklyFlagsMock,
  getNameRequestMock,
  getPartiesMock,
  getPermissionsMock,
  mockApiCallsForSetAccount,
  mockLdarkly
} from '#test-mocks'
import type { BusinessOverride, LedgerMockItem, NameRequestOverride } from '#test-mocks'

export const DEFAULT_IDENTIFIER = 'BC1234567'
export const DEFAULT_BUSINESS_NAME = 'TEST DASHBOARD LTD.'
export const TEMP_IDENTIFIER = 'T1234567ab'

type AccountType = 'PREMIUM' | 'SBC_STAFF' | 'STAFF'

/** LaunchDarkly flag values by flag key, over the mocked defaults. */
export type FlagOverrides = Record<string, unknown>

export interface DashboardSetup {
  accountType?: AccountType
  /** default: registered and records offices */
  addresses?: ApiEntityOfficeAddress
  /** other accounts' requests to manage the business; default: none */
  affiliationRequests?: AffiliationInvitation[]
  /** filings the legal type could file in its state; default: the business's own allowed filings */
  allowable?: ActionFiling[]
  businessOverrides?: BusinessOverride[]
  /** default: the change of address documents */
  documents?: BusinessFilingDocumentUrls
  flags?: FlagOverrides
  identifier?: string
  /** the account has the Competent Authority search product */
  isCompetentAuthority?: boolean
  /** default: empty ledger */
  ledgerItems?: LedgerMockItem[]
  /** false: mocks only, the test navigates itself */
  navigate?: boolean
  /** default: three directors */
  parties?: OrgPerson[]
  /** pay api descriptions by payment status code; default: none */
  payErrors?: Record<string, PayError>
  /** default: the staff permissions */
  permissions?: string[]
  /** default: no tasks */
  tasks?: TaskItem[]
}

export interface TempDashboardSetup {
  accountType?: AccountType
  /** replaces the filing's own data (e.g. offices, parties) */
  filingData?: Record<string, unknown>
  flags?: FlagOverrides
  /** over the filing's header */
  headerOverrides?: Record<string, unknown>
  /** business identifier written into the filing (the filer sets the real one on completion) */
  filingBusinessIdentifier?: string
  /** default: incorporationApplication */
  filingType?: string
  nameRequestOverrides?: NameRequestOverride[]
  navigate?: boolean
  status?: string
  /** adds a notice of withdrawal in this status to the filing */
  withdrawalStatus?: string
}

export const businessUrl = (identifier = DEFAULT_IDENTIFIER) => `**/api/v2/businesses/${identifier}`
export const slimBusinessUrl = (identifier = DEFAULT_IDENTIFIER) => `${businessUrl(identifier)}?slim=true`
export const tempFilingsUrl = `**/api/v2/businesses/${TEMP_IDENTIFIER}/filings`
export const nameRequestUrl = '**/api/v2/nameRequests/**/validate'

export async function navigateToDashboard(page: Page, identifier = DEFAULT_IDENTIFIER) {
  await page.goto(`./en-CA/${identifier}`)
  await expect(page.getByTestId('business-dashboard')).toBeVisible()
}

const KEYCLOAK_FRAME = (script: string) => ({ body: `<script>${script}</script>`, contentType: 'text/html' })

/**
 * Answers the Keycloak adapter's start-up checks, so no test waits on the real login server.
 * - third-party cookies: supported
 * - session: unchanged (not logged in; the playwright runtime flag stands in for the login)
 */
async function mockKeycloak(page: Page) {
  await page.route('**/protocol/openid-connect/3p-cookies/step1.html', async (route) => {
    await route.fulfill(KEYCLOAK_FRAME('parent.postMessage(\'supported\', \'*\')'))
  })
  await page.route('**/protocol/openid-connect/login-status-iframe.html', async (route) => {
    await route.fulfill(KEYCLOAK_FRAME(
      'addEventListener(\'message\', event => event.source.postMessage(\'unchanged\', event.origin))'
    ))
  })
}

async function mockAccount(
  page: Page,
  accountType: AccountType,
  flags: FlagOverrides = {},
  permissions: string[] = getPermissionsMock().authorizedPermissions,
  isCompetentAuthority = false
) {
  await mockKeycloak(page)
  await mockLdarkly(page)
  if (Object.keys(flags).length) {
    const overrides = Object.fromEntries(Object.entries(flags).map(([key, value]) => [key, { value, version: 1 }]))
    // registered after mockLdarkly, so this route wins
    await page.route(/.*clientsdk\.launchdarkly\.com\/sdk\/evalx\/.*\/contexts\/.*/, async (route) => {
      await route.fulfill({ json: { ...getLdarklyFlagsMock(), ...overrides } })
    })
  }
  await mockApiCallsForSetAccount(page, accountType)
  await page.route('**/api/v2/permissions', async (route) => {
    await route.fulfill({ json: { authorizedPermissions: permissions } })
  })
  // in-app redirects re-run the auth middleware, which checks the terms of use
  await page.route('**/users/@me', async (route) => {
    await route.fulfill({ json: { userTerms: { isTermsOfUseAccepted: true } } })
  })
  await page.route('**/orgs/*/products', async (route) => {
    await route.fulfill({
      json: isCompetentAuthority ? [{ code: 'CA_SEARCH', subscriptionStatus: 'ACTIVE' }] : []
    })
  })
}

/** Mocks what an opened ledger item fetches: its document list, each document and its comments. */
async function mockFilingDetails(page: Page, documents: BusinessFilingDocumentUrls) {
  await page.route('**/api/v2/businesses/**/filings/*/documents**', async (route) => {
    if (route.request().url().endsWith('/documents')) {
      await route.fulfill({ json: { documents } })
    } else {
      await route.fulfill({ body: 'document content', contentType: 'application/pdf' })
    }
  })
  await page.route('**/api/v2/businesses/**/filings/*/comments', async (route) => {
    await route.fulfill({ json: getCommentsMock() })
  })
}

const taskHeader = (name: string, overrides: Record<string, unknown>) => ({
  ...getBootstrapMock().filing.header,
  filingId: 9001,
  name: name as FilingType,
  paymentStatusCode: undefined,
  paymentToken: undefined,
  status: 'DRAFT' as FilingStatus,
  ...overrides
}) as unknown as FilingHeaderResponse

/** A task for a filing that was started: a draft unless the header overrides say otherwise. */
export function getFilingTask(
  name: string,
  headerOverrides: Record<string, unknown> = {},
  data: Record<string, unknown> = {},
  enabled = true,
  identifier = DEFAULT_IDENTIFIER
): TaskItem {
  const business = { identifier }
  return { enabled, order: 1, task: { filing: { business, header: taskHeader(name, headerOverrides), [name]: data } } }
}

/** A task for a filing the business has to make. */
export function getNewTask(name: string, headerOverrides: Record<string, unknown> = {}, enabled = true): TaskItem {
  const business = { identifier: DEFAULT_IDENTIFIER }
  const header = taskHeader(name, { filingId: undefined, status: 'NEW', ...headerOverrides })
  return { enabled, order: 1, task: { todo: { business, header } } }
}

/** A task for a filing that is paid but not processed by the filer yet. */
export const getPendingPaidTask = (name: string, filingId = 9001): TaskItem =>
  getFilingTask(name, { filingId, paymentStatusCode: 'COMPLETED', status: 'PENDING' })

/** The staff permissions without the given ones. */
export const withoutPermissions = (...removed: string[]) =>
  getPermissionsMock().authorizedPermissions.filter(permission => !removed.includes(permission))

/** The business override that sets what the business may file now. */
export const allowedActions = (filingTypes: ActionFiling[], extra: Partial<AllowedActions> = {}) => ({
  key: 'allowedActions',
  value: { digitalBusinessCard: false, filing: { filingSubmissionLink: '', filingTypes }, viewAll: false, ...extra }
}) as unknown as BusinessOverride

/** The default parties, all holding the given role (optionally ceased). */
export function getPartiesWithRole(roleType: string, count = 3, cessationDate: string | null = null) {
  const parties = getPartiesMock().parties.slice(0, count)
  for (const party of parties) {
    party.roles = [{ ...party.roles[0], cessationDate, roleType: roleType as RoleType }]
  }
  return parties
}

/** A firm's single business office. */
export function getBusinessOfficeMock(): ApiEntityOfficeAddress {
  return { businessOffice: getBusinessAddressesMock().registeredOffice }
}

/** Mocks the api calls the dashboard makes on load, then opens it. */
export async function setupDashboard(page: Page, setup: DashboardSetup = {}) {
  const {
    accountType = 'PREMIUM',
    addresses = getBusinessAddressesMock(),
    affiliationRequests = [],
    allowable,
    businessOverrides = [],
    documents = (getDocumentsMock() as unknown as { documents: BusinessFilingDocumentUrls }).documents,
    flags,
    identifier = DEFAULT_IDENTIFIER,
    isCompetentAuthority,
    ledgerItems = [],
    navigate = true,
    parties = getPartiesMock().parties,
    payErrors = {},
    permissions,
    tasks = []
  } = setup
  const overrides = [
    { key: 'identifier', value: identifier },
    { key: 'legalName', value: DEFAULT_BUSINESS_NAME },
    ...businessOverrides
  ]

  const business = getBusinessMock(overrides).business as unknown as BusinessData
  const filingTypes = allowable || business.allowedActions?.filing?.filingTypes || []

  await mockAccount(page, accountType, flags, permissions, isCompetentAuthority)
  await page.route('**/affiliationInvitations?*', async (route) => {
    await route.fulfill({ json: { affiliationInvitations: affiliationRequests } })
  })
  await page.route('**/codes/errors/*', async (route) => {
    const payError = payErrors[route.request().url().split('/').pop() || '']
    // the pay api answers a code it does not know with an empty object
    await route.fulfill({ json: payError || {} })
  })
  await page.route('**/api/v2/businesses/allowable/**', async (route) => {
    await route.fulfill({ json: { couldFile: { filing: { filingTypes } } } })
  })
  await page.route(businessUrl(identifier), async (route) => {
    await route.fulfill({ json: getBusinessMock(overrides) })
  })
  // the change poll: same lastModified as the loaded business
  await page.route(slimBusinessUrl(identifier), async (route) => {
    await route.fulfill({ json: getBusinessMock(overrides) })
  })
  await page.route(`**/api/v1/entities/${identifier}`, async (route) => {
    await route.fulfill({ json: getBusinessSettingsMock() })
  })
  await page.route(`${businessUrl(identifier)}/addresses`, async (route) => {
    await route.fulfill({ json: addresses })
  })
  await page.route(`${businessUrl(identifier)}/parties`, async (route) => {
    await route.fulfill({ json: { parties } })
  })
  await page.route(`${businessUrl(identifier)}/filings`, async (route) => {
    await route.fulfill({ json: getBusinessLedgerMock(ledgerItems) })
  })
  // staff comments: none unless a spec mocks them
  await page.route(`${businessUrl(identifier)}/comments`, async (route) => {
    await route.fulfill({ json: { comments: [] } })
  })
  await page.route(`${businessUrl(identifier)}/tasks`, async (route) => {
    await route.fulfill({ json: { tasks } })
  })
  await mockFilingDetails(page, documents)

  if (navigate) {
    await navigateToDashboard(page, identifier)
  }
}

/** The filing behind the temp dashboard, in the given status: an incorporation application unless given a type. */
export function getTempFilingMock(status = 'DRAFT', businessIdentifier = TEMP_IDENTIFIER, filingType?: string) {
  const mock = getBootstrapMock()
  mock.filing.business.identifier = businessIdentifier
  mock.filing.header.status = status as FilingStatus
  if (filingType) {
    const filing = mock.filing as unknown as Record<string, unknown>
    filing[filingType] = filing.incorporationApplication
    delete filing.incorporationApplication
    mock.filing.header.name = filingType as FilingType
  }
  return mock
}

/** Mocks the api calls the temp registration dashboard makes on load, then opens it. */
export async function setupTempDashboard(page: Page, setup: TempDashboardSetup = {}) {
  const {
    accountType = 'PREMIUM',
    filingBusinessIdentifier = TEMP_IDENTIFIER,
    filingData,
    filingType,
    flags,
    headerOverrides = {},
    nameRequestOverrides = [],
    navigate = true,
    status = 'DRAFT',
    withdrawalStatus
  } = setup
  const filing = getTempFilingMock(status, filingBusinessIdentifier, filingType)
  Object.assign(filing.filing.header, headerOverrides)
  if (withdrawalStatus) {
    filing.filing.noticeOfWithdrawal = getFilingTask(
      'noticeOfWithdrawal', { status: withdrawalStatus }, {}, true, TEMP_IDENTIFIER
    ).task
  }
  if (filingData) {
    (filing.filing as unknown as Record<string, unknown>)[filing.filing.header.name] = filingData
  }

  await mockAccount(page, accountType, flags)
  await page.route(tempFilingsUrl, async (route) => {
    await route.fulfill({ json: filing })
  })
  await page.route(nameRequestUrl, async (route) => {
    await route.fulfill({
      json: getNameRequestMock([
        { key: 'legalType', value: filing.filing.business.legalType },
        { key: 'request_action_cd', value: 'NEW' },
        ...nameRequestOverrides
      ])
    })
  })

  if (navigate) {
    await navigateToDashboard(page, TEMP_IDENTIFIER)
  }
}
