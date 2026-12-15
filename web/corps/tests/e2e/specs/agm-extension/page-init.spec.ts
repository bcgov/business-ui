import { test, expect } from '@playwright/test'
import { DateTime } from 'luxon'
import {
  goToAgmExtensionReview,
  mockAgmExtensionFeatureFlag,
  navigateToAgmExtensionPage,
  openAgmExtensionPage,
  setupAgmExtensionPage,
  setupAgmExtensionPageWithDraft
} from '../../test-utils'
import { AGMDT } from '~~/tests/mocks'

const identifier = 'BC1234567'
const draftId = '999003'

async function setupAndOpenAgmExtensionPage(
  page: Parameters<typeof setupAgmExtensionPage>[0]
) {
  await setupAgmExtensionPage(page, identifier, AGMDT)
  await mockAgmExtensionFeatureFlag(page)
  await openAgmExtensionPage(page, identifier)
}

test.describe('AGM Extension - Page init', () => {
  test('shows the request fields and hides conditional fields on initial load', async ({ page }) => {
    await setupAndOpenAgmExtensionPage(page)

    await expect(page.getByTestId('connect-header-wrapper')).toBeVisible()
    await expect(page.getByTestId('connect-breadcrumb-wrapper'))
      .toContainText('AGM Extension Request')
    await expect(page.getByTestId('connect-tombstone-wrapper'))
      .toContainText('MCELROY ENTERPRISES LTD. - QA_IMPORT_TEST')
    await expect(page.getByRole('heading', {
      name: 'Annual General Meeting (AGM) Extension Request',
      exact: true
    })).toBeVisible()
    await expect(page.getByTestId('fee-widget')).toContainText('Request AGM Extension')
    await expect(page.getByTestId('fee-widget')).toContainText('No Fee')
    await expect(page.getByTestId('connect-button-control')).toBeVisible()
    await expect(page.getByTestId('connect-main-footer')).toBeVisible()

    const request = page.getByTestId('agm-extension-request')
    await expect(request.getByText('Is this the first AGM?')).toBeVisible()
    await expect(request.getByText('Has an extension been requested for this AGM year already?')).toBeVisible()
    await expect(page.getByRole('combobox', { name: 'Annual General Meeting Year' })).not.toBeVisible()
    await expect(page.getByTestId('previous-agm-date')).not.toBeVisible()
    await expect(page.getByTestId('previous-extension-expiry-date')).not.toBeVisible()
    await expect(page.getByRole('button', { name: 'Review and Confirm' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible()
  })

  test('shows the access-denied modal when the feature flag is disabled', async ({ page }) => {
    await setupAgmExtensionPage(page, identifier, AGMDT)
    await mockAgmExtensionFeatureFlag(page, false)
    await navigateToAgmExtensionPage(page, identifier, undefined, false)

    await expect(page.getByRole('heading', { name: 'Page not available', exact: true })).toBeVisible()
  })

  test('reveals later-AGM fields only after selecting No and clears prior validation', async ({ page }) => {
    await setupAndOpenAgmExtensionPage(page)

    await page.getByRole('button', { name: 'Review and Confirm' }).click()
    await expect(page.getByText('Select whether this is the first AGM.')).toBeVisible()
    await expect(page.getByText('Select whether an extension has already been requested.')).toBeVisible()
    await expect(page.getByRole('heading', {
      name: 'Annual General Meeting (AGM) Extension Request',
      exact: true
    })).toBeVisible()

    const request = page.getByTestId('agm-extension-request')
    await request.getByRole('radio', { name: 'No - Specify AGM year below' }).check()

    await expect(page.getByRole('combobox', { name: 'Annual General Meeting Year' })).toBeVisible()
    await expect(page.getByTestId('previous-agm-date')).toBeVisible()
    await expect(page.getByText('Enter a valid four-digit AGM year.')).not.toBeVisible()
    await expect(page.getByText('Enter a valid date between the incorporation date and today.')).not.toBeVisible()

    await page.getByRole('button', { name: 'Review and Confirm' }).click()
    await expect(page.getByText('Enter a valid four-digit AGM year.')).toBeVisible()
    await expect(page.getByText('Enter a valid date between the incorporation date and today.')).toBeVisible()
  })

  test('shows later-AGM fields automatically when the first-AGM question is no longer applicable', async ({ page }) => {
    const foundingDate = DateTime.now()
      .setZone('America/Vancouver')
      .minus({ years: 5 })
      .toISODate()
    if (!foundingDate) {
      throw new Error('Unable to create the established-business fixture date.')
    }

    await setupAgmExtensionPage(page, identifier, AGMDT, 'PREMIUM', {
      businessOverrides: [{ key: 'foundingDate', value: foundingDate }]
    })
    await mockAgmExtensionFeatureFlag(page)
    await openAgmExtensionPage(page, identifier)

    const request = page.getByTestId('agm-extension-request')
    await expect(request.getByText('Is this the first AGM?')).not.toBeVisible()
    await expect(page.getByRole('combobox', { name: 'Annual General Meeting Year' })).toBeVisible()
    await expect(page.getByTestId('previous-agm-date')).toBeVisible()
  })

  test('keeps the expiry picker between aligned Yes and No options', async ({ page }) => {
    await setupAndOpenAgmExtensionPage(page)

    const request = page.getByTestId('agm-extension-request')
    const radios = request.getByRole('radio')
    await radios.nth(0).check()
    await radios.nth(2).check()

    const expiryPicker = page.getByTestId('previous-extension-expiry-date')
    await expect(expiryPicker).toBeVisible()

    const yesBox = await radios.nth(2).boundingBox()
    const expiryBox = await expiryPicker.boundingBox()
    const noBox = await radios.nth(3).boundingBox()
    expect(yesBox).not.toBeNull()
    expect(expiryBox).not.toBeNull()
    expect(noBox).not.toBeNull()
    expect(yesBox!.y).toBeLessThan(expiryBox!.y)
    expect(expiryBox!.y).toBeLessThan(noBox!.y)
    expect(Math.abs(yesBox!.x - noBox!.x)).toBeLessThan(2)
    await expect(radios.nth(2)).toBeChecked()
    await expect(radios.nth(3)).toBeVisible()
  })

  test('shows a public review with selected details, folio and authorization', async ({ page }) => {
    await setupAndOpenAgmExtensionPage(page)

    const request = page.getByTestId('agm-extension-request')
    await request.getByRole('radio', { name: 'Yes' }).first().check()
    await request.getByRole('radio', { name: 'No' }).last().check()
    await goToAgmExtensionReview(page)

    const detail = page.getByTestId('review-agm-extension-detail')
    await expect(detail).toContainText('Is this the first AGM?')
    await expect(detail).toContainText('Has an extension been requested for this AGM year already?')
    await expect(detail).toContainText('Yes')
    await expect(detail).toContainText('No')
    await expect(page.getByTestId('form-section-folio-number')).toBeVisible()
    await expect(page.getByTestId('form-section-authorization')).toBeVisible()
    await expect(page.getByTestId('completing-party-section')).not.toBeVisible()
    await expect(page.getByRole('button', { name: 'Submit for Review' })).toBeVisible()
  })

  test('hydrates conditional fields from a resumed draft', async ({ page }) => {
    await setupAgmExtensionPageWithDraft(page, identifier, draftId, AGMDT, 'PREMIUM', {
      agmExtension: {
        isFirstAgm: false,
        year: '2025',
        prevAgmRefDate: '2025-02-01',
        extReqForAgmYear: true,
        expireDateCurrExt: '2026-05-01'
      }
    })
    await mockAgmExtensionFeatureFlag(page)
    await openAgmExtensionPage(page, identifier, draftId)

    await expect(page.getByRole('combobox', { name: 'Annual General Meeting Year' })).toContainText('2025')
    await expect(page.getByTestId('previous-agm-date').locator('input')).toHaveValue('February 1, 2025')
    await expect(page.getByTestId('previous-extension-expiry-date').locator('input'))
      .toHaveValue('May 1, 2026')
  })
})
