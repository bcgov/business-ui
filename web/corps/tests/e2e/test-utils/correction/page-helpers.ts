import type { Page } from '@playwright/test'
import type { BusinessOverride } from '#test-mocks'
import { goToReviewAndConfirm, mockDraftChangesNotFound } from '../common'
import {
  mockCommonApiCallsForFiling,
  getBusinessAddressesMock,
  getPartiesMock,
  getShareClassesMock
} from '#test-mocks'

/** Mock correction draft response returned by GET /businesses/:id/filings/:filingId */
export function getCorrectionDraftMock(
  overrides: { type?: 'CLIENT' | 'STAFF', correctedFilingType?: string } = {}
) {
  return {
    filing: {
      business: {
        foundingDate: '2021-02-24T00:20:57.707325+00:00',
        identifier: 'BC1234567',
        legalName: 'MCELROY ENTERPRISES LTD. - QA_IMPORT_TEST',
        legalType: 'BEN'
      },
      correction: {
        comment: '',
        correctedFilingDate: '2024-02-23', // after the mock directors were appointed
        correctedFilingId: 111554,
        correctedFilingType: overrides.correctedFilingType ?? 'incorporationApplication',
        type: overrides.type ?? 'STAFF'
      },
      header: {
        affectedFilings: [],
        availableOnPaperOnly: false,
        certifiedBy: '',
        colinIds: [],
        comments: [],
        date: '2026-03-05T18:41:08.429796+00:00',
        deletionLocked: false,
        effectiveDate: '2026-03-05T18:41:08.429863+00:00',
        filingId: 999001,
        inColinOnly: false,
        isCorrected: false,
        isCorrectionPending: false,
        name: 'correction',
        status: 'DRAFT',
        submitter: 'TestFirst TestLast'
      }
    }
  }
}

/**
 * Mock all API calls required for a correction page and navigate to it.
 *
 * Route registration order matters in Playwright — later routes take precedence.
 * We register common routes first, then override with correction-specific routes.
 */
export async function setupCorrectionPage(
  page: Page,
  identifier: string,
  filingId: string,
  feesJSON: object,
  accountType: 'STAFF' | 'PREMIUM',
  correctionType: 'CLIENT' | 'STAFF' = 'STAFF',
  options: {
    /** business fields to override, e.g. [{ key: 'inDissolution', value: false }] */
    businessOverrides?: BusinessOverride[]
    /** role type for each mocked party (defaults to 3 directors) */
    partyRoleTypes?: string[]
    /** the original filing being corrected (defaults to a 404) */
    correctedFiling?: { filingType: string, data?: object }
  } = {}
) {
  const partyRoleTypes = options.partyRoleTypes ?? ['Director', 'Director', 'Director']
  // 1. Register common API calls first (business, parties, addresses, fees, share classes)
  await mockCommonApiCallsForFiling(
    page,
    identifier,
    getPartiesMock(partyRoleTypes.map((value, index) => ({ index, key: 'roleType', value }))),
    feesJSON,
    getBusinessAddressesMock(),
    accountType,
    getShareClassesMock(),
    options.businessOverrides
  )

  // 2. Override the draft filing endpoint — the specific filingId route takes precedence
  //    over the generic /filings route from mockCommonApiCallsForFiling
  const draftMock = getCorrectionDraftMock({
    type: correctionType,
    correctedFilingType: options.correctedFiling?.filingType
  })
  await page.route(`**/api/v2/businesses/${identifier}/filings/${filingId}`, async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ json: draftMock })
    } else {
      // PUT for saving/updating the draft
      await route.fulfill({ status: 200, json: draftMock })
    }
  })
  await mockDraftChangesNotFound(page, identifier, filingId)

  // 3. Mock receivers and liquidators with empty lists
  //    These specific role= query params override the generic parties** route
  await page.route(`**/api/v2/businesses/${identifier}/parties?role=receiver`, async (route) => {
    await route.fulfill({ json: { parties: [] } })
  })
  await page.route(`**/api/v2/businesses/${identifier}/parties?role=liquidator`, async (route) => {
    await route.fulfill({ json: { parties: [] } })
  })

  // 4. Mock correction-store-specific endpoints not covered by mockCommonApiCallsForFiling.
  //    Without these, the store's init makes real API calls in CI that hang before their
  //    .catch() fallbacks fire, keeping store.initializing=true past the 15s assertion timeout.
  await page.route(`**/api/v2/businesses/${identifier}/aliases`, async (route) => {
    await route.fulfill({ json: { aliases: [] } })
  })
  await page.route(`**/api/v2/businesses/${identifier}/court-orders`, async (route) => {
    await route.fulfill({ json: { courtOrders: [] } })
  })
  await page.route(`**/api/v2/businesses/${identifier}/extended**`, async (route) => {
    await route.fulfill({ status: 404 })
  })
  await page.route(`**/api/v2/businesses/${identifier}/resolutions`, async (route) => {
    await route.fulfill({ json: { resolutions: [] } })
  })
  // The draft mock's correctedFilingId is 111554 — mock it so the store's getFiling call
  // doesn't escape to the real API. The store wraps this in try/catch so a 404 is fine.
  await page.route(`**/api/v2/businesses/${identifier}/filings/111554`, async (route) => {
    const corrected = options.correctedFiling
    if (corrected) {
      await route.fulfill({
        json: {
          filing: {
            header: { name: corrected.filingType, filingId: 111554 },
            [corrected.filingType]: corrected.data ?? {}
          }
        }
      })
    } else {
      await route.fulfill({ status: 404 })
    }
  })
}

export async function navigateToCorrectionPage(page: Page, identifier: string, filingId: string) {
  await Promise.all([
    page.waitForResponse('*/**/businesses/**/*'),
    page.goto(`./en-CA/correction/${identifier}/${filingId}`)
  ])
}

export async function goToCorrectionReviewStep(page: Page) {
  await goToReviewAndConfirm(page, page.getByTestId('review-section'))
}
