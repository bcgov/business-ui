import { test, expect } from '@playwright/test'
import { getBusinessMock } from '#test-mocks'
import { DEFAULT_BUSINESS_NAME, setupDashboard, slimBusinessUrl } from '../test-utils'

test.describe('Business tombstone', () => {
  test.describe('side details', () => {
    test('firm: registration date and number', async ({ page }) => {
      await setupDashboard(page, { businessOverrides: [{ key: 'legalType', value: 'SP' }] })

      const details = page.getByTestId('tombstone-side-details')
      await expect(details).toContainText('Registration Date')
      await expect(details).toContainText('Registration Number')
      await expect(details).toContainText('Business Number')
      await expect(details).not.toContainText('Incorporation Number')
      await expect(details).toContainText('Email')
      await expect(details).toContainText('Phone')
    })

    test('non-firm: incorporation number', async ({ page }) => {
      await setupDashboard(page, { businessOverrides: [{ key: 'legalType', value: 'BEN' }] })

      const details = page.getByTestId('tombstone-side-details')
      await expect(details).not.toContainText('Registration Date')
      await expect(details).not.toContainText('Registration Number')
      await expect(details).toContainText('Business Number')
      await expect(details).toContainText('Incorporation Number')
      await expect(page.getByTestId('side-detail-email')).toContainText('fake.email@gov.bc.ca')
      await expect(page.getByTestId('side-detail-phone')).toContainText('(778) 996-7591')
    })

    for (const name of ['email', 'phone']) {
      test(`${name} change link goes to the business profile page`, async ({ page }) => {
        await setupDashboard(page)

        await page.getByTestId(`side-detail-${name}`).hover()

        const change = page.getByTestId(`side-detail-change-${name}`)
        await expect(change).toBeVisible()
        await expect(change).toHaveAttribute('href', /businessprofile$/)
      })
    }
  })

  test.describe('statuses', () => {
    test('active business has no status badges', async ({ page }) => {
      await setupDashboard(page)

      const tombstone = page.getByTestId('connect-tombstone-wrapper')
      await expect(tombstone).toContainText(DEFAULT_BUSINESS_NAME)
      await expect(tombstone).not.toContainText('HISTORICAL')
      await expect(tombstone).not.toContainText('IN LIQUIDATION')
      await expect(tombstone).not.toContainText('LIMITED RESTORATION')
    })

    test('active business in liquidation', async ({ page }) => {
      await setupDashboard(page, { businessOverrides: [{ key: 'inLiquidation', value: true }] })

      const tombstone = page.getByTestId('connect-tombstone-wrapper')
      await expect(tombstone).toContainText('IN LIQUIDATION')
      await expect(tombstone).not.toContainText('HISTORICAL')
    })

    test('historical business shows the reason', async ({ page }) => {
      await setupDashboard(page, {
        businessOverrides: [
          { key: 'state', value: 'HISTORICAL' },
          // @ts-expect-error the override type does not cover nested objects
          { key: 'amalgamatedInto', value: { amalgamationDate: '2026-08-13T07:00:00+00:00', identifier: 'BC7654321' } }
        ]
      })

      const tombstone = page.getByTestId('connect-tombstone-wrapper')
      await expect(tombstone).toContainText('HISTORICAL')
      await expect(tombstone).toContainText('Amalgamation – August 13, 2026 – BC7654321')
    })

    test('limited restoration shows the badge and the active until date', async ({ page }) => {
      await setupDashboard(page, { businessOverrides: [{ key: 'restorationExpiryDate', value: '2027-01-15' }] })

      const tombstone = page.getByTestId('connect-tombstone-wrapper')
      await expect(tombstone).toContainText('LIMITED RESTORATION')
      await expect(tombstone).toContainText('Active until January 15, 2027')
    })
  })

  test('offers a refresh when the business has changed since it loaded', async ({ page }) => {
    await setupDashboard(page, { navigate: false })
    await page.route(slimBusinessUrl(), async (route) => {
      const changed = getBusinessMock([{ key: 'lastModified', value: '2099-01-01T00:00:00+00:00' }], true)
      await route.fulfill({ json: changed })
    })
    const businessLoaded = () => page.waitForResponse(response =>
      response.url().endsWith('/api/v2/businesses/BC1234567') && response.ok())

    const firstLoad = businessLoaded()
    await page.goto('./en-CA/BC1234567')
    await firstLoad

    const message = page.getByText(
      'Details on this page have been updated. Refresh to view the latest information.', { exact: true }
    )
    await expect(message).toBeVisible()
    // on one line, beside the button
    expect((await message.boundingBox())!.height).toBeLessThan(30)
    // its right edge on the main column's
    const toast = page.locator('li').filter({ has: message })
    const toastBox = (await toast.boundingBox())!
    const mainBox = (await page.getByTestId('dashboard-main').boundingBox())!
    expect(Math.abs((toastBox.x + toastBox.width) - (mainBox.x + mainBox.width))).toBeLessThan(2)
    await page.getByRole('button', { name: 'Refresh' }).hover()
    await expect(page.getByRole('button', { name: 'Refresh' })).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    const reload = businessLoaded()
    await page.getByRole('button', { name: 'Refresh' }).click()
    await reload
  })
})
