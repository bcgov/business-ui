import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'
import {
  getBootstrapMock,
  getBusinessAddressesMock,
  getBusinessLedgerMock,
  getBusinessMock,
  getBusinessSettingsMock,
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

export interface DashboardSetup {
  accountType?: AccountType
  /** default: registered and records offices */
  addresses?: ApiEntityOfficeAddress
  businessOverrides?: BusinessOverride[]
  identifier?: string
  /** default: empty ledger */
  ledgerItems?: LedgerMockItem[]
  /** false: mocks only, the test navigates itself */
  navigate?: boolean
  /** default: three directors */
  parties?: OrgPerson[]
}

export interface TempDashboardSetup {
  accountType?: AccountType
  /** business identifier written into the filing (the filer sets the real one on completion) */
  filingBusinessIdentifier?: string
  nameRequestOverrides?: NameRequestOverride[]
  navigate?: boolean
  status?: string
}

export const businessUrl = (identifier = DEFAULT_IDENTIFIER) => `**/api/v2/businesses/${identifier}`
export const slimBusinessUrl = (identifier = DEFAULT_IDENTIFIER) => `${businessUrl(identifier)}?slim=true`
export const tempFilingsUrl = `**/api/v2/businesses/${TEMP_IDENTIFIER}/filings`
export const nameRequestUrl = '**/api/v2/nameRequests/**/validate'

export async function navigateToDashboard(page: Page, identifier = DEFAULT_IDENTIFIER) {
  await page.goto(`./en-CA/${identifier}`)
  await expect(page.getByTestId('business-dashboard')).toBeVisible()
}

async function mockAccount(page: Page, accountType: AccountType) {
  await mockLdarkly(page)
  await mockApiCallsForSetAccount(page, accountType)
  await page.route('**/api/v2/permissions', async (route) => {
    await route.fulfill({ json: getPermissionsMock() })
  })
  // in-app redirects re-run the auth middleware, which checks the terms of use
  await page.route('**/users/@me', async (route) => {
    await route.fulfill({ json: { userTerms: { isTermsOfUseAccepted: true } } })
  })
}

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
    businessOverrides = [],
    identifier = DEFAULT_IDENTIFIER,
    ledgerItems = [],
    navigate = true,
    parties = getPartiesMock().parties
  } = setup
  const overrides = [
    { key: 'identifier', value: identifier },
    { key: 'legalName', value: DEFAULT_BUSINESS_NAME },
    ...businessOverrides
  ]

  await mockAccount(page, accountType)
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

  if (navigate) {
    await navigateToDashboard(page, identifier)
  }
}

/** The incorporation application behind the temp dashboard, in the given status. */
export function getTempFilingMock(status = 'DRAFT', businessIdentifier = TEMP_IDENTIFIER) {
  const mock = getBootstrapMock()
  mock.filing.business.identifier = businessIdentifier
  mock.filing.header.status = status as FilingStatus
  return mock
}

/** Mocks the api calls the temp registration dashboard makes on load, then opens it. */
export async function setupTempDashboard(page: Page, setup: TempDashboardSetup = {}) {
  const {
    accountType = 'PREMIUM',
    filingBusinessIdentifier = TEMP_IDENTIFIER,
    nameRequestOverrides = [],
    navigate = true,
    status = 'DRAFT'
  } = setup
  const filing = getTempFilingMock(status, filingBusinessIdentifier)

  await mockAccount(page, accountType)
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
