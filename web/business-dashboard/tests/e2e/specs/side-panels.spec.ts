import { test, expect } from '@playwright/test'
import type { BusinessOverride } from '#test-mocks'
import {
  businessUrl, getBusinessOfficeMock, getPartiesWithRole, mockFilingApp, navigateToDashboard, setupDashboard,
  setupTempDashboard, withoutPermissions
} from '../test-utils'

const historical: BusinessOverride[] = [{ key: 'state', value: 'HISTORICAL' }]
// @ts-expect-error the override type does not cover nested objects
const nothingAllowed: BusinessOverride[] = [{ key: 'allowedActions', value: { filing: { filingTypes: [] } } }]
const firm = (legalType: 'GP' | 'SP'): BusinessOverride[] => [
  { key: 'legalType', value: legalType },
  // @ts-expect-error the override type does not cover nested objects
  { key: 'allowedActions', value: { filing: { filingTypes: [{ name: 'changeOfRegistration' }] } } }
]

test.describe('Loading', () => {
  test('panels show skeletons until their request returns', async ({ page }) => {
    let release = () => {}
    const held = new Promise<void>((resolve) => {
      release = resolve
    })
    await setupDashboard(page, { navigate: false })
    for (const path of ['addresses', 'parties']) {
      await page.route(`${businessUrl()}/${path}`, async (route) => {
        await held
        await route.fallback()
      })
    }
    await navigateToDashboard(page)

    await expect(page.getByTestId('side-business')).toHaveAttribute('aria-busy', 'true')
    await expect(page.getByTestId('side-panel-offices-title')).toHaveText('Office Addresses')
    await expect(page.getByTestId('side-skeleton-offices')).toBeVisible()
    await expect(page.getByTestId('side-skeleton-directors')).toBeVisible()
    await expect(page.getByTestId('side-panel-directors-action')).not.toBeAttached()

    release()
    await expect(page.getByTestId('side-business')).toHaveAttribute('aria-busy', 'false')
    await expect(page.getByTestId('side-skeleton-offices')).not.toBeAttached()
    await expect(page.getByTestId('side-skeleton-directors')).not.toBeAttached()
    await expect(page.getByTestId('side-parties-directors').getByRole('button')).toHaveCount(3)
  })
})

test.describe('Office addresses', () => {
  test('registered office is open, one office open at a time', async ({ page }) => {
    await setupDashboard(page)

    const panel = page.getByTestId('side-panel-offices')
    await expect(panel.getByTestId('side-panel-offices-title')).toHaveText('Office Addresses')
    await expect(panel.getByRole('button', { name: 'Registered Office' })).toBeVisible()
    await expect(panel.getByRole('button', { name: 'Records Office' })).toBeVisible()
    await expect(panel.getByTestId('side-offices-registeredOffice')).toContainText('Delivery Address')
    await expect(panel.getByTestId('side-offices-registeredOffice')).toContainText('Mailing Address')
    await expect(panel.getByTestId('side-offices-recordsOffice')).not.toBeVisible()

    await panel.getByRole('button', { name: 'Records Office' }).click()

    await expect(panel.getByTestId('side-offices-recordsOffice')).toContainText('Delivery Address')
    await expect(panel.getByTestId('side-offices-registeredOffice')).not.toBeVisible()
  })

  for (const legalType of ['SP', 'GP'] as const) {
    test(`${legalType}: business addresses, no pending badge`, async ({ page }) => {
      await setupDashboard(page, { addresses: getBusinessOfficeMock(), businessOverrides: firm(legalType) })

      const panel = page.getByTestId('side-panel-offices')
      await expect(panel.getByTestId('side-panel-offices-title')).toHaveText('Business Addresses')
      await expect(panel.getByTestId('side-offices-business')).toContainText('Delivery Address')
      await expect(panel.getByRole('button', { name: 'Registered Office' })).not.toBeAttached()
      await expect(page.getByTestId('side-offices-pending-badge')).not.toBeAttached()
    })
  }

  test('pending badge for a paid change of address', async ({ page }) => {
    await setupDashboard(page, {
      ledgerItems: [{
        type: 'changeOfAddress' as FilingType,
        overrides: [
          { key: 'effectiveDate', value: 'Sat, 11 Jan 2031 20:00:00 GMT' },
          { key: 'status', value: 'PAID' }
        ]
      }]
    })

    const badge = page.getByTestId('side-offices-pending-badge')
    await expect(badge).toHaveText('PENDING')
    await expect(badge).toHaveCSS('background-color', 'rgb(255, 235, 59)')
    await expect(page.getByTestId('side-offices')).toHaveCSS('background-color', 'rgba(255, 235, 59, 0.1)')
    await badge.hover()
    // well inside the library's 700ms default
    await expect(page.getByRole('tooltip')).toBeVisible({ timeout: 450 })
    await expect(page.getByRole('tooltip'))
      .toContainText('The updated office addresses will be legally effective on January 11, 2031 at ')
  })

  test('base company: change asks before going to the address change', async ({ page }) => {
    await setupDashboard(page)

    await page.getByTestId('side-panel-offices-action').click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('Address Change Effective 12:01 am')
    await expect(dialog.getByRole('link', { name: 'Continue to Change of Address' }))
      .toHaveAttribute('href', /BC1234567\/standalone-addresses\?.*filingId=0/)

    await dialog.getByRole('button', { name: 'Return to dashboard' }).click()
    await expect(dialog).not.toBeVisible()
  })

  test('firm: change goes to the change of registration', async ({ page }) => {
    await mockFilingApp(page, /BC1234567\/change\?/)
    await setupDashboard(page, { addresses: getBusinessOfficeMock(), businessOverrides: firm('SP') })

    await page.getByTestId('side-panel-offices-action').click()

    await expect(page).toHaveURL(/BC1234567\/change\?.*businessid=BC1234567/)
  })

  test('no change button for a historical business', async ({ page }) => {
    await setupDashboard(page, { businessOverrides: historical })

    await expect(page.getByTestId('side-offices')).toBeVisible()
    await expect(page.getByTestId('side-panel-offices-action')).not.toBeAttached()
  })

  test('change is disabled when the filing is not allowed', async ({ page }) => {
    await setupDashboard(page, { businessOverrides: nothingAllowed })

    await expect(page.getByTestId('side-panel-offices-action')).toBeDisabled()
  })

  test('change is disabled for a user who may not file an address change', async ({ page }) => {
    await setupDashboard(page, { permissions: withoutPermissions('ADDRESS_CHANGE_FILING') })

    await expect(page.getByTestId('side-panel-offices-action')).toBeDisabled()
    await expect(page.getByTestId('side-panel-directors-action')).toBeEnabled()
  })
})

test.describe('Directors, partners and proprietor', () => {
  test('directors, change goes to the director change', async ({ page }) => {
    await mockFilingApp(page, /standalone-directors/)
    await setupDashboard(page)

    const panel = page.getByTestId('side-panel-directors')
    await expect(panel.getByTestId('side-panel-directors-title')).toHaveText('Current Directors')
    await expect(panel.getByTestId('side-parties-directors').getByRole('button')).toHaveCount(3)

    await panel.getByTestId('side-parties-directors').getByRole('button').first().click()
    await expect(panel).toContainText('Delivery Address')
    await expect(panel.getByTestId('side-parties-directors-email')).not.toBeAttached()

    await page.getByTestId('side-panel-directors-action').click()
    await expect(page).toHaveURL(/BC1234567\/standalone-directors\?.*filingId=0/)
  })

  test('company without directors offers to add one', async ({ page }) => {
    await setupDashboard(page, { parties: [] })

    await expect(page.getByTestId('side-directors-none')).toHaveText('There are currently no directors.')
    await expect(page.getByTestId('side-panel-directors-action')).toHaveText('Add')
  })

  for (const [legalType, role, name, title, count] of [
    ['GP', 'Partner', 'partners', 'Partners', 3],
    ['SP', 'Proprietor', 'proprietor', 'Proprietor', 1]
  ] as const) {
    test(`${name}, change goes to the change of registration`, async ({ page }) => {
      await mockFilingApp(page, /BC1234567\/change\?/)
      await setupDashboard(page, {
        addresses: getBusinessOfficeMock(),
        businessOverrides: firm(legalType),
        parties: getPartiesWithRole(role, count)
      })

      const panel = page.getByTestId(`side-panel-${name}`)
      await expect(panel.getByTestId(`side-panel-${name}-title`)).toHaveText(title)
      await expect(panel.getByTestId(`side-parties-${name}`).getByRole('button')).toHaveCount(count)
      await expect(page.getByTestId('side-panel-directors')).not.toBeAttached()

      await panel.getByTestId(`side-parties-${name}`).getByRole('button').first().click()
      await expect(panel.getByTestId(`side-parties-${name}-email`)).toContainText('Email')

      await page.getByTestId(`side-panel-${name}-action`).click()
      await expect(page).toHaveURL(/BC1234567\/change\?.*businessid=BC1234567/)
    })
  }

  test('no change button for a historical business', async ({ page }) => {
    await setupDashboard(page, { businessOverrides: historical })

    await expect(page.getByTestId('side-parties-directors')).toBeVisible()
    await expect(page.getByTestId('side-panel-directors-action')).not.toBeAttached()
  })

  test('change is disabled when the filing is not allowed', async ({ page }) => {
    await setupDashboard(page, { businessOverrides: nothingAllowed })

    await expect(page.getByTestId('side-panel-directors-action')).toBeDisabled()
  })

  test('change is disabled for a user who may not file a director change', async ({ page }) => {
    await setupDashboard(page, { permissions: withoutPermissions('DIRECTOR_CHANGE_FILING') })

    await expect(page.getByTestId('side-panel-directors-action')).toBeDisabled()
    await expect(page.getByTestId('side-panel-offices-action')).toBeEnabled()
  })
})

test.describe('Custodian of records', () => {
  test('historical business with a custodian: custodian open, offices closed', async ({ page }) => {
    await setupDashboard(page, { businessOverrides: historical, parties: getPartiesWithRole('Custodian', 1) })

    const panel = page.getByTestId('side-panel-custodian')
    await expect(panel.getByTestId('side-panel-custodian-title')).toHaveText('Custodian of Records')
    await expect(panel.getByTestId('side-parties-custodian').getByRole('button')).toHaveCount(1)
    await expect(panel).toContainText('Delivery Address')
    await expect(page.getByTestId('side-offices-registeredOffice')).not.toBeVisible()
  })

  test('not shown for an active business', async ({ page }) => {
    await setupDashboard(page, { parties: getPartiesWithRole('Custodian', 1) })

    await expect(page.getByTestId('side-offices')).toBeVisible()
    await expect(page.getByTestId('side-panel-custodian')).not.toBeAttached()
  })
})

test.describe('Temporary registration', () => {
  test('draft: directors by name, addresses wait for the filing', async ({ page }) => {
    await setupTempDashboard(page)

    const side = page.getByTestId('side-bootstrap')
    await expect(side.getByTestId('side-panel-offices-title')).toHaveText('Office Addresses')
    await expect(side.getByTestId('side-panel-offices')).toContainText('Registered Office')
    await expect(side.getByTestId('side-panel-offices')).toContainText('Records Office')
    await expect(side.getByTestId('side-panel-offices').getByText('Complete your filing to display')).toHaveCount(4)
    await expect(side.getByTestId('side-panel-offices-action')).toBeDisabled()

    await expect(side.getByTestId('side-panel-parties-title')).toHaveText('Current Directors')
    await expect(side.getByTestId('side-bootstrap-parties').getByRole('listitem').first())
      .toContainText('BCREGTEST BIAN SEVENTEEN')
    await expect(side.getByTestId('side-panel-parties-action')).toBeDisabled()
  })

  test('paid: shows the filed addresses', async ({ page }) => {
    await setupTempDashboard(page, { status: 'PAID' })

    const offices = page.getByTestId('side-bootstrap').getByTestId('side-panel-offices')
    await expect(offices).toContainText('735 Broughton St')
    await expect(offices.getByText('Complete your filing to display')).toHaveCount(0)
  })
})
