import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { DateTime } from 'luxon'
import {
  goToAgmExtensionReview,
  mockAgmExtensionFeatureFlag,
  openAgmExtensionPage,
  setupAgmExtensionPage
} from '../../test-utils'
import { AGMDT } from '~~/tests/mocks'

const identifier = 'BC1234567'

async function setupAndOpenAgmExtensionPage(
  page: Page,
  accountType: 'STAFF' | 'PREMIUM' = 'PREMIUM',
  foundingDate = '2025-01-15T12:00:00+00:00'
) {
  await setupAgmExtensionPage(page, identifier, AGMDT, accountType, {
    businessOverrides: [{ key: 'foundingDate', value: foundingDate }]
  })
  await mockAgmExtensionFeatureFlag(page)
  await openAgmExtensionPage(page, identifier)
}

async function selectFirstAgmWithNoPreviousExtension(page: Page) {
  const request = page.getByTestId('agm-extension-request')
  await request.getByRole('radio', { name: 'Yes' }).first().check()
  await request.getByRole('radio', { name: 'No' }).last().check()
}

function waitForFilingPost(page: Page) {
  return page.waitForRequest(
    req => req.url().includes(`/businesses/${identifier}/filings`) && req.method() === 'POST',
    { timeout: 10000 }
  )
}

test.describe('AGM Extension - Filing submit', () => {
  test('submits a public request even when the eligibility evaluation is false', async ({ page }) => {
    const foundingDate = DateTime.now()
      .setZone('America/Vancouver')
      .minus({ months: 20 })
      .startOf('day')
      .toISODate()
    if (!foundingDate) {
      throw new Error('Unable to create the ineligible AGM fixture date.')
    }
    await setupAndOpenAgmExtensionPage(page, 'PREMIUM', foundingDate)

    await selectFirstAgmWithNoPreviousExtension(page)
    await goToAgmExtensionReview(page)

    await page.getByRole('checkbox', {
      name: /I confirm that the information provided is correct/i
    }).check()

    const submitRequest = waitForFilingPost(page)
    await page.getByRole('button', { name: 'Submit for Review' }).click()
    const body = (await submitRequest).postDataJSON()

    expect(body.filing.agmExtension).toMatchObject({
      year: String(DateTime.fromISO(foundingDate).year),
      isFirstAgm: true,
      extReqForAgmYear: false
    })
    expect(body.filing.header.authorizationReceived).toBe(true)
  })

  test('requires authorization before submitting from the public review', async ({ page }) => {
    await setupAndOpenAgmExtensionPage(page)

    await selectFirstAgmWithNoPreviousExtension(page)
    await goToAgmExtensionReview(page)

    let posted = false
    page.on('request', (req) => {
      if (req.url().includes(`/businesses/${identifier}/filings`) && req.method() === 'POST') {
        posted = true
      }
    })

    const authorization = page.getByRole('checkbox', {
      name: /I confirm that the information provided is correct/i
    })
    await page.getByRole('button', { name: 'Submit for Review' }).click()

    await expect(authorization).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByRole('heading', {
      name: 'Review Annual General Meeting (AGM) Extension Request'
    })).toBeVisible()
    expect(posted).toBe(false)
  })

  test('submits staff requests for review with completing-party authorization', async ({ page }) => {
    await setupAndOpenAgmExtensionPage(page, 'STAFF')

    await selectFirstAgmWithNoPreviousExtension(page)
    await goToAgmExtensionReview(page)

    const completingPartyInput = page.getByRole('textbox', {
      name: 'Legal name of completing party'
    })
    await expect(completingPartyInput).toBeVisible()
    await expect(page.getByRole('button', { name: 'Submit' })).toBeVisible()
    await completingPartyInput.fill('Jane Smith')
    await page.getByRole('checkbox', {
      name: /Jane Smith confirms that the information provided is correct/i
    }).check()

    const submitRequest = waitForFilingPost(page)
    await page.getByRole('button', { name: 'Submit' }).click()
    const body = (await submitRequest).postDataJSON()

    expect(body.filing.agmExtension).toMatchObject({
      isFirstAgm: true,
      extReqForAgmYear: false
    })
    expect(body.filing.header.authorizationReceived).toBe(true)
    expect(body.filing.header.certifiedBy).toBe('Jane Smith')
  })
})

test.describe('AGM Extension - Previous extension expiry date', () => {
  test('rejects an expiry date before the original first AGM deadline', async ({ page }) => {
    await setupAndOpenAgmExtensionPage(page)

    const request = page.getByTestId('agm-extension-request')

    await request.getByRole('radio', { name: 'Yes' }).first().check()
    await request.getByRole('radio', { name: 'Yes' }).last().check()

    const expiryDate = page.getByTestId('previous-extension-expiry-date').locator('input')

    // First AGM deadline: July 15, 2026.
    await expiryDate.fill('July 14, 2026')

    await page.getByRole('button', { name: 'Review and Confirm' }).click()

    await expect(expiryDate).toHaveAttribute('aria-invalid', 'true')
    await expect(request.getByText('Enter an expiry date within the allowed extension period.')).toBeVisible()
  })

  test('rejects an expiry date more than 12 months after the original first AGM deadline', async ({ page }) => {
    await setupAndOpenAgmExtensionPage(page)

    const request = page.getByTestId('agm-extension-request')

    await request.getByRole('radio', { name: 'Yes' }).first().check()
    await request.getByRole('radio', { name: 'Yes' }).last().check()

    const expiryDate = page.getByTestId('previous-extension-expiry-date').locator('input')

    // Maximum expiry date: July 15, 2027.
    await expiryDate.fill('July 16, 2027')

    await page.getByRole('button', { name: 'Review and Confirm' }).click()

    await expect(expiryDate).toHaveAttribute('aria-invalid', 'true')
    await expect(request.getByText('Enter an expiry date within the allowed extension period.')).toBeVisible()
  })

  test('accepts an expiry date on the original first AGM deadline', async ({ page }) => {
    await setupAndOpenAgmExtensionPage(page)

    const request = page.getByTestId('agm-extension-request')

    await request.getByRole('radio', { name: 'Yes' }).first().check()
    await request.getByRole('radio', { name: 'Yes' }).last().check()

    const expiryDate = page.getByTestId('previous-extension-expiry-date').locator('input')

    await expiryDate.fill('July 15, 2026')

    await goToAgmExtensionReview(page)

    await expect(page.getByRole('heading', {
      name: 'Review Annual General Meeting (AGM) Extension Request'
    })).toBeVisible()
  })

  test('does not require an expiry date when there is no previous extension', async ({ page }) => {
    await setupAndOpenAgmExtensionPage(page)

    await selectFirstAgmWithNoPreviousExtension(page)
    await goToAgmExtensionReview(page)

    await expect(page.getByRole('heading', {
      name: 'Review Annual General Meeting (AGM) Extension Request'
    })).toBeVisible()
  })
})
