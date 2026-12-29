import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import {
  setupCorrectionPage,
  navigateToCorrectionPage,
  fillCompletingPartyEmail,
  goToCorrectionReviewStep
} from '../../test-utils'
import { CRCTN, CRCTN_NO_FEE } from '~~/tests/mocks'

const identifier = 'BC1234567'
const filingId = '999001'

async function makeDirectorChange(page: Page) {
  const directors = page.getByTestId('current-directors-section').locator('tbody')
  const rowToEdit = directors.locator('tr').filter({ hasText: 'TESTER TESTING' })
  const streetInput = directors.getByTestId('mailing-address-input-streetAdditional')
  const sameAsMailingCheckbox = directors.getByRole('checkbox', { name: 'Delivery Address same as Mailing Address' })
  await rowToEdit.getByRole('button', { name: 'Correct' }).click()
  await expect(streetInput).toBeVisible()
  await streetInput.fill('Corrected Unit 1A')
  // Editing the mailing address debounce-resets "same as mailing" for 100ms by design
  // (see Form/Address/index.vue) — wait it out, then re-confirm delivery matches mailing.
  await page.waitForTimeout(200)
  // Use toPass for CI resilience — retries the check+Done+verify cycle if the form
  // is slow to validate/close on resource-constrained environments
  await expect(async () => {
    if (await streetInput.isVisible()) {
      if (!(await sameAsMailingCheckbox.isChecked())) {
        await sameAsMailingCheckbox.check({ force: true })
      }
      await directors.getByRole('button', { name: 'Done' }).click()
    }
    await expect(streetInput).not.toBeVisible()
  }).toPass({ timeout: 15000 })
}

async function fillCorrectionComment(page: Page, comment: string) {
  const commentSection = page.getByTestId('correction-comment-section')
  await commentSection.locator('textarea').fill(comment)
}

async function fillConfirmAuthorization(page: Page) {
  const confirmAuthorizationSection = page.getByTestId('confirm-authorization-section')
  await expect(confirmAuthorizationSection).toBeVisible()
  await confirmAuthorizationSection.getByRole('checkbox', {
    name: /i confirm that the information provided is correct/i
  }).click()
}

test.describe('Correction - Filing Submit', () => {
  test.describe('Staff correction', () => {
    test('should submit a staff correction with director changes', async ({ page }) => {
      await setupCorrectionPage(page, identifier, filingId, CRCTN_NO_FEE, 'STAFF', 'STAFF')
      await navigateToCorrectionPage(page, identifier, filingId)
      await page.waitForLoadState('networkidle')
      await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15000 })

      // Step 1: Make changes
      await makeDirectorChange(page)

      // Navigate to step 2
      await goToCorrectionReviewStep(page)

      // Review: directors should be visible
      await expect(page.getByTestId('review-current-directors-section')).toBeVisible()

      // Step 2: Fill correction comment (now on step 2)
      await fillCorrectionComment(page, 'Correcting director address from original incorporation')

      // Correction comment section should be visible on step 2
      await expect(page.getByTestId('correction-comment-section')).toBeVisible()

      // Fill completing party email
      await fillCompletingPartyEmail(page, 'correction-test@example.com')

      // Confirm authorization is required for corp legal types
      await fillConfirmAuthorization(page)

      // Select staff payment option (required for form validation)
      await page.getByRole('radio', { name: 'No Fee' }).click()

      // Submit
      const submitRequest = page.waitForRequest(
        req => req.url().includes(`/businesses/${identifier}/filings`) && req.method() === 'PUT',
        { timeout: 10000 }
      )
      await page.getByRole('button', { name: 'File Now' }).click()
      const request = await submitRequest
      const requestBody = request.postDataJSON()
      const correction = requestBody.filing.correction

      // Verify the correction payload structure
      expect(correction).toBeDefined()
      expect(correction.correctedFilingId).toBe(111554)
      expect(correction.correctedFilingType).toBe('incorporationApplication')
      expect(correction.type).toBe('STAFF')
      expect(correction.comment).toBe('Correcting director address from original incorporation')
      expect(requestBody.filing.header.documentOptionalEmail).toBe('correction-test@example.com')

      // Verify only the corrected party is sent as a relationship (unchanged parties are excluded)
      expect(correction.relationships).toHaveLength(1)
      expect(correction.relationships[0].entity).toMatchObject({ givenName: 'Tester', familyName: 'Testing' })
      expect(correction.relationships[0].actions.length).toBeGreaterThan(0)

      // Should redirect to dashboard
      await page.waitForURL(
        `${process.env.NUXT_PUBLIC_BUSINESS_DASHBOARD_URL}**`,
        { timeout: 10000, waitUntil: 'commit' }
      )
      expect(page.url()).toContain(`${process.env.NUXT_PUBLIC_BUSINESS_DASHBOARD_URL}${identifier}`)
    })
  })

  test.describe('Save and resume', () => {
    test('should save a correction draft', async ({ page }) => {
      await setupCorrectionPage(page, identifier, filingId, CRCTN_NO_FEE, 'STAFF', 'STAFF')
      await navigateToCorrectionPage(page, identifier, filingId)
      await page.waitForLoadState('networkidle')
      await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15000 })

      // Make a change
      await makeDirectorChange(page)

      // Set up request listener before clicking
      const saveRequest = page.waitForRequest(
        req => req.url().includes(`/businesses/${identifier}/filings`) && req.method() === 'PUT',
        { timeout: 10000 }
      )

      await page.getByRole('button', { name: 'Save and Resume Later' }).click()

      // Verify the PUT request was made with correct payload
      const request = await saveRequest
      const requestBody = request.postDataJSON()

      // Should have correction data in the payload
      expect(requestBody.filing.correction).toBeDefined()
      expect(requestBody.filing.correction.correctedFilingId).toBe(111554)

      // Draft saves should not persist certify or authorization form values in the header
      expect(requestBody.filing.header).not.toHaveProperty('authorizationReceived')
      expect(requestBody.filing.header).not.toHaveProperty('certifiedBy')

      // Verify it was sent as a draft (not a submission)
      expect(request.url()).toContain('draft=true')
    })
  })

  test.describe('Task guards', () => {
    test('should be able to cancel when no changes have been made', async ({ page }) => {
      await setupCorrectionPage(page, identifier, filingId, CRCTN_NO_FEE, 'STAFF', 'STAFF')
      await navigateToCorrectionPage(page, identifier, filingId)
      await page.waitForLoadState('networkidle')
      await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15000 })

      // Cancel without changes — should navigate away immediately
      await page.getByRole('button', { name: 'Cancel', exact: true }).click()
      await page.waitForURL(
        `${process.env.NUXT_PUBLIC_BUSINESS_DASHBOARD_URL}**`,
        { timeout: 5000 }
      )
    })

    test('should block active sub-form before navigating to review', async ({ page }) => {
      await setupCorrectionPage(page, identifier, filingId, CRCTN_NO_FEE, 'STAFF', 'STAFF')
      await navigateToCorrectionPage(page, identifier, filingId)
      await page.waitForLoadState('networkidle')
      await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15000 })

      // Open a director edit form but don't complete it
      const directors = page.getByTestId('current-directors-section').locator('tbody')
      const rowToEdit = directors.locator('tr').first()
      await rowToEdit.getByRole('button', { name: 'Correct' }).click()

      // Try to navigate to review — should be blocked
      await page.getByRole('button', { name: 'Review and Confirm' }).click()

      // Should still be on step 1 with the edit form open
      await expect(page.getByTestId('office-addresses-section')).toBeVisible()
    })
  })

  test.describe('Client correction', () => {
    test('should show client-specific sections and verify client payload structure', async ({ page }) => {
      await setupCorrectionPage(page, identifier, filingId, CRCTN, 'STAFF', 'CLIENT')
      await navigateToCorrectionPage(page, identifier, filingId)
      await page.waitForLoadState('networkidle')
      await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15000 })

      // Step 1: Make changes
      await makeDirectorChange(page)

      // Navigate to step 2
      await goToCorrectionReviewStep(page)

      // Review: directors should be visible
      await expect(page.getByTestId('review-current-directors-section')).toBeVisible()

      // Document delivery section should be visible
      await expect(page.getByTestId('document-delivery-section')).toBeVisible()

      // Certify, then the completing party name and authorization, should be visible for client corrections
      await expect(page.getByTestId('certify-section')).toBeVisible()
      await expect(page.getByTestId('completing-party-section')).toBeVisible()
      await expect(page.getByTestId('confirm-authorization-section')).toBeVisible()

      // Staff payment should be visible
      await expect(page.getByTestId('staff-payment-section')).toBeVisible()

      // Fill correction comment
      await fillCorrectionComment(page, 'Client correction: fixing director address')

      // Fill document delivery email
      await fillCompletingPartyEmail(page, 'correction-test@example.com')

      // Select staff payment option
      await page.getByRole('radio', { name: 'No Fee' }).click()

      // Certify is required, and its checkbox text keeps its colour when in error
      const certifySection = page.getByTestId('certify-section')
      const certifyText = certifySection.getByText('I certify that the information provided is correct')
      const certifyTextColour = await certifyText.evaluate(el => getComputedStyle(el).color)
      await page.getByRole('button', { name: 'File Now' }).click()
      await expect(certifySection).toContainText('Check this box to continue')
      await expect(certifyText).toHaveCSS('color', certifyTextColour)

      // Certify for the client
      await certifySection.getByRole('checkbox', { name: /certify/i }).check({ force: true })

      // The completing party name is required
      await page.getByTestId('confirm-authorization-section').getByRole('checkbox', {
        name: /^\[Completing Party\] confirms that the information provided is correct/
      }).click()
      await page.getByRole('button', { name: 'File Now' }).click()
      await expect(page.getByTestId('completing-party-section')).toContainText(
        'Please enter the full legal name of the completing party'
      )

      // Fill the completing party name, the checkbox label follows it
      await page.getByRole('textbox', { name: 'Legal name of completing party' }).fill(' Jane Smith ')
      await expect(page.getByRole('checkbox', { name: /^Jane Smith confirms/ })).toBeChecked()

      // Submit and verify redirect (confirms form validation passed and PUT was sent)
      const submitRequest = page.waitForRequest(
        req => req.url().includes(`/businesses/${identifier}/filings`) && req.method() === 'PUT',
        { timeout: 10000 }
      )
      await page.getByRole('button', { name: 'File Now' }).click()
      const { header } = (await submitRequest).postDataJSON().filing
      expect(header.certifiedBy).toBe('Jane Smith')
      expect(header.authorizationReceived).toBe(true)

      // Should redirect to dashboard
      await page.waitForURL(
        `${process.env.NUXT_PUBLIC_BUSINESS_DASHBOARD_URL}**`,
        { timeout: 10000, waitUntil: 'commit' }
      )
      expect(page.url()).toContain(`${process.env.NUXT_PUBLIC_BUSINESS_DASHBOARD_URL}${identifier}`)
    })
  })

  test.describe('Custodians', () => {
    test('should only allow correcting an existing custodian', async ({ page }) => {
      await setupCorrectionPage(page, identifier, filingId, CRCTN_NO_FEE, 'STAFF', 'STAFF', {
        partyRoleTypes: ['Director', 'Director', 'Custodian'],
        correctedFiling: { filingType: 'dissolution', data: { dissolutionType: 'voluntary' } }
      })
      await navigateToCorrectionPage(page, identifier, filingId)
      await page.waitForLoadState('networkidle')
      await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15000 })

      const custodians = page.getByTestId('custodians-section')
      await expect(custodians).toContainText('MIHAI DINU TEST')
      // adding or removing a custodian is not part of a custodian correction
      await expect(custodians.getByRole('button', { name: 'Add Custodian' })).not.toBeVisible()

      const row = custodians.locator('tbody tr').first()
      await expect(row.getByRole('button', { name: 'Correct' })).toBeVisible()
      // no actions dropdown (remove) next to the correct button
      await expect(row.getByRole('button')).toHaveCount(1)

      await row.getByRole('button', { name: 'Correct' }).click()
      const form = custodians.getByTestId('party-details-form')
      await expect(form).toBeVisible()
      // name, address and email can be corrected
      await expect(form.getByTestId('first-name-input')).toBeVisible()
      await expect(form.getByTestId('mailing-address-input-street')).toBeVisible()
      await expect(form.getByTestId('party-email-input')).toBeVisible()
      await expect(form.getByRole('button', { name: 'Delete' })).not.toBeVisible()
    })
  })

  test.describe('Step navigation', () => {
    test('should navigate back from step 2 to step 1', async ({ page }) => {
      await setupCorrectionPage(page, identifier, filingId, CRCTN_NO_FEE, 'STAFF', 'STAFF')
      await navigateToCorrectionPage(page, identifier, filingId)
      await page.waitForLoadState('networkidle')
      await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15000 })

      // Make a change and navigate to step 2
      await makeDirectorChange(page)
      await goToCorrectionReviewStep(page)

      // Verify we are on step 2
      await expect(page.getByTestId('review-section')).toBeVisible()
      await expect(page.getByTestId('correction-comment-section')).toBeVisible()

      // Click back button to return to step 1
      await page.getByRole('button', { name: 'Back' }).click()

      // Should be back on step 1
      await expect(page.getByTestId('office-addresses-section')).toBeVisible({ timeout: 10000 })
      await expect(page.getByTestId('current-directors-section')).toBeVisible()

      // Step 2 sections should not be visible
      await expect(page.getByTestId('review-section')).not.toBeVisible()
      await expect(page.getByTestId('correction-comment-section')).not.toBeVisible()
    })

    test('should show document delivery section on step 2', async ({ page }) => {
      await setupCorrectionPage(page, identifier, filingId, CRCTN_NO_FEE, 'STAFF', 'STAFF')
      await navigateToCorrectionPage(page, identifier, filingId)
      await page.waitForLoadState('networkidle')
      await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15000 })

      // Make a change and navigate to step 2
      await makeDirectorChange(page)
      await goToCorrectionReviewStep(page)

      // Document delivery section should be visible on step 2
      await expect(page.getByTestId('document-delivery-section')).toBeVisible()
    })

    test('should show office address review when offices are corrected', async ({ page }) => {
      await setupCorrectionPage(page, identifier, filingId, CRCTN_NO_FEE, 'STAFF', 'STAFF')
      await navigateToCorrectionPage(page, identifier, filingId)
      await page.waitForLoadState('networkidle')
      await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15000 })

      // Edit an office address to create a change
      const offices = page.getByTestId('office-addresses-section').locator('tbody')
      const rowToEdit = offices.locator('tr').first()
      const officeStreetInput = offices.getByTestId('mailing-address-input-streetAdditional')
      const sameAsMailingCheckbox = offices.getByRole('checkbox', { name: 'Delivery Address same as Mailing Address' })
      await rowToEdit.getByRole('button', { name: 'Correct' }).click()
      await expect(officeStreetInput).toBeVisible()
      await officeStreetInput.fill('Suite 200')
      // Editing the mailing address debounce-resets "same as mailing" for 100ms by design
      // (see Form/Address/index.vue) — wait it out, then re-confirm delivery matches mailing.
      await page.waitForTimeout(200)
      await expect(async () => {
        if (await officeStreetInput.isVisible()) {
          if (!(await sameAsMailingCheckbox.isChecked())) {
            await sameAsMailingCheckbox.check({ force: true })
          }
          await offices.getByRole('button', { name: 'Done' }).click()
        }
        await expect(officeStreetInput).not.toBeVisible()
      }).toPass({ timeout: 15000 })

      // Navigate to step 2
      await page.getByRole('button', { name: 'Review and Confirm' }).click()
      await expect(page.getByTestId('review-section')).toBeVisible({ timeout: 10000 })

      // Office addresses should be visible in review (change was made)
      await expect(page.getByTestId('review-office-addresses-section')).toBeVisible()

      // Directors should NOT be visible in review (no change was made)
      await expect(page.getByTestId('review-current-directors-section')).not.toBeVisible()
    })
  })
})
