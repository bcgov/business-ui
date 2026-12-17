import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import {
  assertStaffDashboardRedirect,
  setupAndOpenAgmExtensionStaffReviewPage,
  waitForAgmExtensionReviewPost
} from '../../test-utils'

const notEligibleMeta = (reasons: string[]) => ({
  eligibility: { eligible: false, reasons },
  warnings: [],
  goodStanding: true
})

const declinedReview = {
  status: 'REJECTED',
  results: [{
    status: 'REJECTED',
    comments: 'The request arrived too late.',
    reviewer: 'Staff Reviewer',
    submissionDate: null,
    creationDate: '2026-03-06T20:15:00+00:00'
  }]
}

/** Fails the test's later assertion if a decision is sent to the API. */
function watchForReviewPost(page: Page) {
  const state = { posted: false }
  page.on('request', (req) => {
    if (req.url().includes('/admin/reviews/') && req.method() === 'POST') {
      state.posted = true
    }
  })
  return state
}

test.describe('AGM Extension - Staff review', () => {
  test('shows a pending request with the recommendation to approve', async ({ page }) => {
    await setupAndOpenAgmExtensionStaffReviewPage(page)

    const breadcrumb = page.getByTestId('connect-breadcrumb-wrapper')
    await expect(breadcrumb).toContainText('Staff Dashboard')
    await expect(breadcrumb).toContainText('AGM Extension Request')
    await expect(page.getByTestId('connect-tombstone-wrapper'))
      .toContainText('MCELROY ENTERPRISES LTD. - QA_IMPORT_TEST')
    await expect(page.getByRole('heading', {
      name: 'Annual General Meeting (AGM) Extension Request',
      exact: true
    })).toBeVisible()
    await expect(page.getByTestId('fee-widget')).not.toBeVisible()

    // the request is read only
    await expect(page.getByTestId('review-agm-extension-detail')).toContainText('Is this the first AGM?')
    await expect(page.getByTestId('form-section-folio-number')).not.toBeVisible()
    await expect(page.getByTestId('form-section-authorization')).not.toBeVisible()

    const review = page.getByTestId('agm-extension-review')
    await expect(review.getByRole('heading', { name: 'Extension Request Review' })).toBeVisible()
    await expect(page.getByTestId('agm-extension-recommendation')).toContainText(
      'Eligible for first extension: The business is eligible for an AGM extension until January 15, 2027.'
    )
    await expect(review.getByRole('radio', { name: 'Approve' })).toBeChecked()
    await expect(review.getByRole('radio', { name: 'Decline' })).not.toBeChecked()
    await expect(page.getByTestId('agm-extension-date')).not.toBeVisible()
    await expect(review.getByRole('textbox', { name: 'Enter decline reason' })).not.toBeVisible()
    await expect(page.getByTestId('agm-extension-correspondence')).not.toBeVisible()

    await expect(page.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Submit', exact: true })).toBeVisible()
  })

  test('approves a request as recommended and returns to the staff dashboard', async ({ page }) => {
    await setupAndOpenAgmExtensionStaffReviewPage(page)

    const decision = waitForAgmExtensionReviewPost(page)
    await page.getByRole('button', { name: 'Submit', exact: true }).click()

    expect((await decision).postDataJSON()).toEqual({ status: 'APPROVED' })
    await assertStaffDashboardRedirect(page)
  })

  test('requires a reason to decline a request the rules allow', async ({ page }) => {
    await setupAndOpenAgmExtensionStaffReviewPage(page)
    const state = watchForReviewPost(page)

    const review = page.getByTestId('agm-extension-review')
    await review.getByRole('radio', { name: 'Decline' }).check()
    const reason = review.getByRole('textbox', { name: 'Enter decline reason' })
    await expect(reason).toHaveValue('')
    await expect(review.getByText('0 / 2000')).toBeVisible()

    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await expect(reason).toHaveAttribute('aria-invalid', 'true')
    expect(state.posted).toBe(false)

    await reason.fill('The request is incomplete.')
    await reason.blur()
    await expect(reason).not.toHaveAttribute('aria-invalid', 'true')
    await expect(review.getByText('26 / 2000')).toBeVisible()
    const decision = waitForAgmExtensionReviewPost(page)
    await page.getByRole('button', { name: 'Submit', exact: true }).click()

    expect((await decision).postDataJSON()).toEqual({
      status: 'REJECTED',
      comment: 'The request is incomplete.'
    })
    await assertStaffDashboardRedirect(page)
  })

  test('starts on Decline with the reason written out when the rules do not allow the request', async ({ page }) => {
    await setupAndOpenAgmExtensionStaffReviewPage(page, {
      review: { meta: notEligibleMeta(['MAXIMUM_EXTENSION_REACHED']) }
    })

    const review = page.getByTestId('agm-extension-review')
    await expect(page.getByTestId('agm-extension-recommendation')).toContainText(
      'Extension cannot be granted: The business has reached the maximum extension period allowed for this AGM.'
    )
    await expect(review.getByRole('radio', { name: 'Decline' })).toBeChecked()
    await expect(review.getByRole('textbox', { name: 'Enter decline reason' })).toHaveValue(
      'The extension cannot be granted because the business has reached the maximum extension period allowed '
      + 'for this AGM.'
    )

    const decision = waitForAgmExtensionReviewPost(page)
    await page.getByRole('button', { name: 'Submit', exact: true }).click()

    expect((await decision).postDataJSON()).toEqual({
      status: 'REJECTED',
      comment: 'The extension cannot be granted because the business has reached the maximum extension period '
        + 'allowed for this AGM.'
    })
  })

  test('lists every reason, including a business that is no longer in good standing', async ({ page }) => {
    await setupAndOpenAgmExtensionStaffReviewPage(page, {
      goodStanding: false,
      review: { meta: notEligibleMeta(['REQUEST_PERIOD_EXPIRED']) }
    })

    const recommendation = page.getByTestId('agm-extension-recommendation')
    await expect(recommendation).toContainText('The extension cannot be granted for the following reasons:')
    await expect(recommendation.getByRole('listitem')).toHaveText([
      'The business is not in good standing.',
      'The request period for this AGM has expired.'
    ])
    await expect(page.getByTestId('agm-extension-review').getByRole('textbox', { name: 'Enter decline reason' }))
      .toHaveValue([
        'The extension cannot be granted for the following reasons:',
        '1. The business is not in good standing.',
        '2. The request period for this AGM has expired.'
      ].join('\n'))
  })

  test('requires an extension date to approve a request the rules do not allow', async ({ page }) => {
    await setupAndOpenAgmExtensionStaffReviewPage(page, {
      review: { meta: notEligibleMeta(['REQUEST_PERIOD_EXPIRED']) }
    })
    const state = watchForReviewPost(page)

    const review = page.getByTestId('agm-extension-review')
    await review.getByRole('radio', { name: 'Approve' }).check()
    await expect(review.getByText('Select an AGM extension date')).toBeVisible()
    await expect(review.getByRole('textbox', { name: 'Enter decline reason' })).not.toBeVisible()
    const extensionDate = page.getByTestId('agm-extension-date').locator('input')
    await expect(extensionDate).toHaveValue('')

    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await expect(extensionDate).toHaveAttribute('aria-invalid', 'true')
    expect(state.posted).toBe(false)

    // the first AGM is due July 15, 2026
    await extensionDate.fill('July 15, 2026')
    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await expect(review.getByText('The AGM extension date must be after the current AGM deadline.')).toBeVisible()
    expect(state.posted).toBe(false)

    await extensionDate.fill('October 15, 2026')
    const decision = waitForAgmExtensionReviewPost(page)
    await page.getByRole('button', { name: 'Submit', exact: true }).click()

    expect((await decision).postDataJSON()).toEqual({
      status: 'APPROVED',
      agmExtensionDate: '2026-10-15'
    })
    await assertStaffDashboardRedirect(page)
  })

  test('shows the history of a declined request, which can only be approved', async ({ page }) => {
    await setupAndOpenAgmExtensionStaffReviewPage(page, { review: declinedReview })
    const state = watchForReviewPost(page)

    const correspondence = page.getByTestId('agm-extension-correspondence')
    await expect(correspondence).toContainText('Previous Correspondence')
    await expect(correspondence.getByRole('listitem')).toHaveText([
      'March 6, 2026 at 12:15 pm Pacific time, Request Declined, Staff Reviewer',
      'March 5, 2026 at 10:41 am Pacific time, Request Submitted, TestFirst TestLast'
    ])

    const review = page.getByTestId('agm-extension-review')
    await expect(review.getByRole('radio', { name: 'Decline' })).toBeChecked()
    const reason = review.getByRole('textbox', { name: 'Enter decline reason' })
    await expect(reason).toHaveValue('The request arrived too late.')
    await expect(reason).toBeDisabled()

    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await expect(review.getByText('Select Approve to change the decision.')).toBeVisible()
    expect(state.posted).toBe(false)

    await review.getByRole('radio', { name: 'Approve' }).check()
    await expect(review.getByText('Select Approve to change the decision.')).not.toBeVisible()
    // starts on the date the rules worked out
    await expect(page.getByTestId('agm-extension-date').locator('input')).toHaveValue('January 15, 2027')

    const decision = waitForAgmExtensionReviewPost(page)
    await page.getByRole('button', { name: 'Submit', exact: true }).click()

    expect((await decision).postDataJSON()).toEqual({
      status: 'APPROVED',
      agmExtensionDate: '2027-01-15'
    })
    await assertStaffDashboardRedirect(page)
  })

  test('shows only the history of an approved request', async ({ page }) => {
    await setupAndOpenAgmExtensionStaffReviewPage(page, {
      review: {
        status: 'APPROVED',
        results: [
          ...declinedReview.results,
          {
            status: 'APPROVED',
            comments: null,
            reviewer: 'Second Reviewer',
            submissionDate: null,
            creationDate: '2026-03-09T17:05:00+00:00'
          }
        ]
      }
    })

    await expect(page.getByTestId('agm-extension-correspondence').getByRole('listitem')).toHaveText([
      'March 9, 2026 at 10:05 am Pacific time, Request Approved, Second Reviewer',
      'March 6, 2026 at 12:15 pm Pacific time, Request Declined, Staff Reviewer',
      'March 5, 2026 at 10:41 am Pacific time, Request Submitted, TestFirst TestLast'
    ])

    const review = page.getByTestId('agm-extension-review')
    await expect(page.getByTestId('agm-extension-recommendation')).not.toBeVisible()
    await expect(review.getByRole('radio')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Submit', exact: true })).not.toBeVisible()
    await expect(page.getByRole('button', { name: 'Cancel', exact: true })).not.toBeVisible()

    await page.getByRole('button', { name: 'Back', exact: true }).click()
    await assertStaffDashboardRedirect(page)
  })

  test('returns to the staff dashboard without a decision on Cancel', async ({ page }) => {
    await setupAndOpenAgmExtensionStaffReviewPage(page)
    const state = watchForReviewPost(page)

    await page.getByRole('button', { name: 'Cancel', exact: true }).click()

    await assertStaffDashboardRedirect(page)
    expect(state.posted).toBe(false)
  })

  test('shows why the API did not save a decision', async ({ page }) => {
    await setupAndOpenAgmExtensionStaffReviewPage(page)
    await page.route('**/api/v2/admin/reviews/4321', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({ status: 400, json: { message: 'No changes allowed.' } })
      } else {
        await route.fallback()
      }
    })

    await page.getByRole('button', { name: 'Submit', exact: true }).click()

    await expect(page.getByTestId('connect-button-control')).toContainText('No changes allowed.')
    await expect(page).toHaveURL(/.*agm-extension.*/)
    await expect(page.getByRole('button', { name: 'Submit', exact: true })).toBeEnabled()
  })

  test('reports a link to a request that has no review', async ({ page }) => {
    await setupAndOpenAgmExtensionStaffReviewPage(page)
    await page.route(/\/api\/v2\/admin\/reviews\?/, async (route) => {
      await route.fulfill({ json: { reviews: [], page: 1, limit: 100, total: 0 } })
    })
    await page.reload()
    await page.waitForLoadState('networkidle')

    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByTestId('agm-extension-review')).not.toBeVisible()
  })
})
