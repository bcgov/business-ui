import { expect, type Page } from '@playwright/test'
import {
  getBusinessLedgerMock,
  getLdarklyFlagsMock,
  mockCommonApiCallsForFiling
} from '#test-mocks'
import type { BusinessOverride } from '#test-mocks'
import { FilingType } from '#business/app/enums/filing-type'
import { LDFlag } from '#business/app/enums/ld-flag'
import { AGMDT } from '~~/tests/mocks'
import { goToReviewAndConfirm, mockDraftChangesNotFound } from '../common'

async function mockAgmExtensionLedger(page: Page, identifier: string) {
  await page.route(`**/businesses/${identifier}/filings`, async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ json: getBusinessLedgerMock([]) })
    } else {
      await route.fallback()
    }
  })
}

/**
 * Mock the migrated AGM Extension LaunchDarkly feature flag.
 */
export async function mockAgmExtensionFeatureFlag(
  page: Page,
  enabled = true
) {
  await page.route(
    /.*clientsdk\.launchdarkly\.com\/sdk\/evalx\/.*\/contexts\/.*/,
    async (route) => {
      await route.fulfill({
        json: getLdarklyFlagsMock(
          enabled
            ? [{ flag: LDFlag.EnableNewFeature, value: 'migrated-agm-extension' }]
            : []
        )
      })
    }
  )
}

const defaultHeader = {
  accountId: 1234,
  affectedFilings: [],
  availableOnPaperOnly: false,
  certifiedBy: '',
  colinIds: [],
  comments: [],
  date: '2026-03-05T18:41:08.429796+00:00',
  deletionLocked: false,
  effectiveDate: '2026-03-05T18:41:08.429863+00:00',
  filingId: 999003,
  inColinOnly: false,
  isCorrected: false,
  isCorrectionPending: false,
  name: FilingType.AGM_EXTENSION,
  status: 'DRAFT',
  submitter: 'TestFirst TestLast'
}

export interface AgmExtensionDraftOverrides {
  agmExtension?: object
  header?: object
  business?: object
  filedByStaff?: boolean
}

export function getAgmExtensionDraftMock(overrides: AgmExtensionDraftOverrides = {}) {
  return {
    filing: {
      business: {
        foundingDate: '2025-01-15T12:00:00+00:00',
        identifier: 'BC1234567',
        legalName: 'MCELROY ENTERPRISES LTD. - QA_IMPORT_TEST',
        legalType: 'BC',
        ...(overrides.business ?? {})
      },
      agmExtension: overrides.agmExtension ?? {},
      header: { ...defaultHeader, ...(overrides.header ?? {}) }
    },
    filedByStaff: overrides.filedByStaff ?? true
  }
}

export async function setupAgmExtensionPage(
  page: Page,
  identifier: string,
  feesJSON: object,
  accountType: 'STAFF' | 'PREMIUM' = 'PREMIUM',
  options: {
    businessOverrides?: BusinessOverride[]
  } = {}
) {
  await mockCommonApiCallsForFiling(
    page,
    identifier,
    undefined,
    feesJSON,
    undefined,
    accountType,
    undefined,
    [
      { key: 'foundingDate', value: '2025-01-15T12:00:00+00:00' },
      ...(options.businessOverrides ?? [])
    ]
  )
  await mockAgmExtensionLedger(page, identifier)
}

export async function setupAgmExtensionPageWithDraft(
  page: Page,
  identifier: string,
  draftId: string,
  feesJSON: object,
  accountType: 'STAFF' | 'PREMIUM' = 'PREMIUM',
  draftOverrides: AgmExtensionDraftOverrides = {}
) {
  await mockCommonApiCallsForFiling(
    page,
    identifier,
    undefined,
    feesJSON,
    undefined,
    accountType,
    undefined,
    [{ key: 'foundingDate', value: '2025-01-15T12:00:00+00:00' }]
  )
  await mockAgmExtensionLedger(page, identifier)

  const draftMock = getAgmExtensionDraftMock(draftOverrides)
  await page.route(`**/api/v2/businesses/${identifier}/filings/${draftId}`, async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ json: draftMock })
    } else {
      await route.fulfill({ status: 200, json: draftMock })
    }
  })
  await mockDraftChangesNotFound(page, identifier, draftId)
}

export async function goToAgmExtensionReview(page: Page) {
  await goToReviewAndConfirm(
    page,
    page.getByRole('heading', {
      name: 'Review Annual General Meeting (AGM) Extension Request'
    })
  )
}

export async function navigateToAgmExtensionPage(
  page: Page,
  identifier: string,
  draftId?: string
) {
  const url = draftId
    ? `./en-CA/agm-extension/${identifier}?draft=${draftId}`
    : `./en-CA/agm-extension/${identifier}`

  await page.goto(url)
}

export async function openAgmExtensionPage(
  page: Page,
  identifier: string,
  draftId?: string
) {
  await navigateToAgmExtensionPage(page, identifier, draftId)
  await page.waitForLoadState('networkidle')
  await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15000 })
}

/** Mocks the API calls and the feature flag, then opens a new AGM extension filing page. */
export async function setupAndOpenAgmExtensionPage(
  page: Page,
  options: {
    identifier?: string
    accountType?: 'STAFF' | 'PREMIUM'
    foundingDate?: string
  } = {}
) {
  const { identifier = 'BC1234567', accountType = 'PREMIUM', foundingDate } = options

  await setupAgmExtensionPage(
    page,
    identifier,
    AGMDT,
    accountType,
    foundingDate ? { businessOverrides: [{ key: 'foundingDate', value: foundingDate }] } : {}
  )
  await mockAgmExtensionFeatureFlag(page)
  await openAgmExtensionPage(page, identifier)
}
