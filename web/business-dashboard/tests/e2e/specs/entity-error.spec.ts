import { test, expect } from '@playwright/test'
import {
  DEFAULT_IDENTIFIER, nameRequestUrl, setupDashboard, setupTempDashboard, TEMP_IDENTIFIER
} from '../test-utils'

test.describe('Entity error page', () => {
  test.describe('account access', () => {
    const mockNoPermissions = (page: Parameters<typeof setupDashboard>[0]) =>
      page.route('**/api/v2/permissions', async (route) => {
        await route.fulfill({ json: {} })
      })

    test('business: redirects when the account permissions cannot be determined', async ({ page }) => {
      await setupDashboard(page, { navigate: false })
      await mockNoPermissions(page)

      await page.goto(`./en-CA/${DEFAULT_IDENTIFIER}`)

      await expect(page).toHaveURL(new RegExp(`/en-CA/errors/entity/${DEFAULT_IDENTIFIER}$`))
      const error = page.getByTestId('entity-error')
      await expect(error.getByRole('heading', { level: 1 })).toHaveText('Unable to Access Business')
      await expect(error).toContainText('contact the Business owner to get access')
      await expect(error).toContainText('The specified Business Identifier is not valid.')
      const contact = error.getByTestId('business-help-contact')
      await expect(contact).toContainText('Monday to Friday, 9:00am - 4:00pm Pacific Time')
      await expect(contact).toContainText('Canada and U.S. Toll Free: 1-877-526-1526')
      await expect(contact).toContainText('Victoria Office: 250-387-7848')
      await expect(error.getByTestId('entity-error-retry-btn')).toHaveAttribute('href', `/en-CA/${DEFAULT_IDENTIFIER}`)
    })

    test('temp registration: redirects with the filing wording', async ({ page }) => {
      await setupTempDashboard(page, { navigate: false })
      await mockNoPermissions(page)

      await page.goto(`./en-CA/${TEMP_IDENTIFIER}`)

      await expect(page).toHaveURL(new RegExp(`/en-CA/errors/entity/${TEMP_IDENTIFIER}$`))
      const error = page.getByTestId('entity-error')
      await expect(error.getByRole('heading', { level: 1 })).toHaveText('Unable to Access Incorporation Application')
      await expect(error).toContainText('contact the account owner to get access')
      await expect(error).toContainText('The specified URL is not valid')
    })
  })

  test.describe('invalid name request', () => {
    const cases = [
      { name: 'expired', overrides: [{ key: 'state', value: 'EXPIRED' }], message: 'The name request has expired.' },
      {
        name: 'consumed',
        overrides: [{ key: 'state', value: 'CONSUMED' }],
        message: 'The name request has already been consumed.'
      },
      {
        name: 'not approved',
        overrides: [{ key: 'state', value: 'REJECTED' }],
        message: 'The name request has not been approved.'
      },
      {
        name: 'awaiting consent',
        overrides: [{ key: 'state', value: 'CONDITIONAL' }, { key: 'consentFlag', value: 'Y' }],
        message: 'The name request number is awaiting consent.'
      }
    ]

    for (const { name, overrides, message } of cases) {
      test(name, async ({ page }) => {
        await setupTempDashboard(page, { nameRequestOverrides: overrides, navigate: false })

        await page.goto(`./en-CA/${TEMP_IDENTIFIER}`)

        await expect(page).toHaveURL(/errors\/entity/)
        const error = page.getByTestId('entity-error')
        await expect(error.getByRole('heading', { level: 1 })).toHaveText('Invalid Name Request')
        await expect(error.getByTestId('entity-error-nr-message')).toHaveText(message)
      })
    }

    test('name request cannot be fetched', async ({ page }) => {
      await setupTempDashboard(page, { navigate: false })
      await page.route(nameRequestUrl, async (route) => {
        await route.fulfill({ status: 400, json: {} })
      })

      await page.goto(`./en-CA/${TEMP_IDENTIFIER}`)

      await expect(page).toHaveURL(/errors\/entity/)
      await expect(page.getByTestId('entity-error-nr-message')).toHaveText('An unexpected error has occurred.')
    })
  })
})
