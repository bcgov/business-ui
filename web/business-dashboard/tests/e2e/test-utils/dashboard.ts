import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'
import {
  getBootstrapMock,
  getBusinessMock,
  getBusinessSettingsMock,
  getNameRequestMock,
  getPermissionsMock,
  mockApiCallsForSetAccount,
  mockLdarkly
} from '#test-mocks'
import type { BusinessOverride, NameRequestOverride } from '#test-mocks'

export const DEFAULT_IDENTIFIER = 'BC1234567'
export const DEFAULT_BUSINESS_NAME = 'TEST DASHBOARD LTD.'
export const TEMP_IDENTIFIER = 'T1234567ab'

type AccountType = 'PREMIUM' | 'SBC_STAFF' | 'STAFF'

export interface DashboardSetup {
  accountType?: AccountType
  businessOverrides?: BusinessOverride[]
  identifier?: string
  /** false: mocks only, the test navigates itself */
  navigate?: boolean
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

/** Mocks the api calls the dashboard makes on load, then opens it. */
export async function setupDashboard(page: Page, setup: DashboardSetup = {}) {
  const { accountType = 'PREMIUM', businessOverrides = [], identifier = DEFAULT_IDENTIFIER, navigate = true } = setup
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
