import { test, expect } from '@playwright/test'
import {
  businessUrl, getTempFilingMock, setupDashboard, setupTempDashboard, TEMP_IDENTIFIER, tempFilingsUrl
} from '../test-utils'

const COMPLETED_IDENTIFIER = 'BC0888387'

test.describe('Temporary registration dashboard', () => {
  test('draft with a name request shows the approved name, filing and NR number', async ({ page }) => {
    await setupTempDashboard(page)

    const tombstone = page.getByTestId('connect-tombstone-wrapper')
    await expect(tombstone.getByRole('heading', { level: 1 })).toHaveText('TEST NR VALIDATION FLOW SUCCESS CORP.')
    await expect(tombstone).toContainText('BC Benefit Company Incorporation Application')
    await expect(page.getByTestId('side-detail-name-request')).toContainText('NR 6452242')
    await expect(page.getByTestId('connect-breadcrumb-wrapper').getByRole('listitem').last())
      .toHaveText('TEST NR VALIDATION FLOW SUCCESS CORP.')
  })

  test('completed filing goes to its business, keeping the url parameters', async ({ page }) => {
    await setupDashboard(page, { identifier: COMPLETED_IDENTIFIER, navigate: false })
    await setupTempDashboard(page, {
      filingBusinessIdentifier: COMPLETED_IDENTIFIER, navigate: false, status: 'COMPLETED'
    })

    await page.goto(`./en-CA/${TEMP_IDENTIFIER}?accountid=1`)

    await expect(page).toHaveURL(
      new RegExp(`/en-CA/${COMPLETED_IDENTIFIER}\\?accountid=1&bootstrap=${TEMP_IDENTIFIER}$`)
    )
    await expect(page.getByTestId('tombstone-side-details')).toContainText(COMPLETED_IDENTIFIER)
  })

  test('completed filing that still carries its temporary number stays on the temp dashboard', async ({ page }) => {
    await setupTempDashboard(page, { status: 'COMPLETED' })

    await expect(page).toHaveURL(new RegExp(`/en-CA/${TEMP_IDENTIFIER}$`))
    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (1)')
  })

  test.describe('affiliation lag', () => {
    // 403: logged in without access; 401: the same from LEAR versions before that
    for (const status of [401, 403]) {
      test(`retries a ${status} on the temp filing fetch`, async ({ page }) => {
        await setupTempDashboard(page, { navigate: false, status: 'PAID' })
        let calls = 0
        await page.route(tempFilingsUrl, async (route) => {
          calls += 1
          if (calls === 1) {
            await route.fulfill({ status, json: {} })
          } else {
            await route.fulfill({ json: getTempFilingMock('PAID') })
          }
        })

        await page.goto(`./en-CA/${TEMP_IDENTIFIER}`)

        await expect(page.getByTestId('connect-tombstone-wrapper')).toContainText('LUCAS DEV BEN 0926 INC.')
        await expect(page.getByRole('dialog')).toBeHidden()
        expect(calls).toBe(2)
      })

      test(`retries a ${status} on the business fetch after the completed filing redirect`, async ({ page }) => {
        await setupDashboard(page, { identifier: COMPLETED_IDENTIFIER, navigate: false })
        let calls = 0
        await page.route(businessUrl(COMPLETED_IDENTIFIER), async (route) => {
          calls += 1
          if (calls === 1) {
            await route.fulfill({ status, json: {} })
          } else {
            await route.fallback()
          }
        })

        await page.goto(`./en-CA/${COMPLETED_IDENTIFIER}?bootstrap=${TEMP_IDENTIFIER}`)

        await expect(page.getByTestId('tombstone-side-details')).toContainText(COMPLETED_IDENTIFIER)
        await expect(page.getByRole('dialog')).toBeHidden()
        expect(calls).toBe(2)
      })

      test(`shows the error dialog, without retrying, on a ${status} for a normal business load`, async ({ page }) => {
        await setupDashboard(page, { navigate: false })
        let calls = 0
        await page.route(businessUrl(), async (route) => {
          calls += 1
          await route.fulfill({ status, json: {} })
        })

        await page.goto('./en-CA/BC1234567')

        const dialog = page.getByTestId('error-modal')
        await expect(dialog.getByTestId('error-modal-icon')).toBeVisible()
        if (status === 401) {
          await expect(dialog.getByTestId('error-modal-title')).toHaveText('Session Expired')
          await expect(dialog).toContainText('your session has expired')
          await expect(dialog.getByRole('link', { name: 'Cancel' })).toHaveAttribute('href', /decide-business$/)
          // logging out clears the account, which must not load the business again (a second dialog)
          await page.route('**/protocol/openid-connect/logout**', () => {})
          await dialog.getByRole('button', { name: 'Log In' }).click({ noWaitAfter: true })
        } else {
          await expect(dialog.getByTestId('error-modal-title')).toHaveText('Access Restricted')
          await expect(dialog).toContainText('permission to access this business')
          await expect(dialog.getByRole('button')).toHaveCount(0)
          await expect(dialog.getByRole('link')).toHaveCount(1)
          await expect(dialog.getByRole('link', { name: 'Go to My Business Registry' }))
            .toHaveAttribute('href', /account\/\d+$/)
        }
        await page.waitForTimeout(2000)
        expect(calls).toBe(1)
      })
    }
  })
})
