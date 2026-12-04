import { test, expect } from '@playwright/test'
import type { BusinessOverride } from '#test-mocks'
import { getPermissionsMock } from '#test-mocks'
import type { DashboardSetup } from '../test-utils'
import { getNewTask, getPartiesWithRole, setupDashboard, withoutPermissions } from '../test-utils'

const reviewPermissions = [...getPermissionsMock().authorizedPermissions, 'REVIEW_IMPORTED_DATA_FILING']

// the default business mock is not in good standing and in dissolution
const noAlerts: BusinessOverride[] = [
  { key: 'adminFreeze', value: false },
  { key: 'goodStanding', value: true },
  { key: 'inDissolution', value: false },
  { key: 'warnings', value: [] }
]

const withAlerts = (...overrides: BusinessOverride[]) => [...noAlerts, ...overrides]

const warning = (warningType: string, code = '', data: object = {}) => ({ code, data, message: '', warningType })

test.describe('Alerts', () => {
  test('no alerts section for a business without alerts', async ({ page }) => {
    await setupDashboard(page, { businessOverrides: noAlerts })

    await expect(page.getByTestId('side-business')).toHaveAttribute('aria-busy', 'false')
    await expect(page.getByTestId('business-alerts')).not.toBeAttached()
  })

  test('frozen and not in good standing', async ({ page }) => {
    await setupDashboard(page, {
      businessOverrides: withAlerts({ key: 'adminFreeze', value: true }, { key: 'goodStanding', value: false })
    })

    const alerts = page.getByTestId('business-alerts')
    await expect(alerts.getByRole('heading', { level: 2 })).toHaveText('Alerts (2)')
    await expect(alerts).toContainText('This business is frozen')
    await expect(alerts).toContainText('This business is not in good standing')

    await alerts.getByRole('button', { name: /This business is not in good standing/ }).click()

    const content = page.getByTestId('business-alerts-goodstanding-content')
    await expect(content).toContainText('Any outstanding annual reports must be filed')
    await expect(content).toContainText('Email')
    await expect(page.getByTestId('business-alerts-frozen-content')).not.toBeVisible()
  })

  test('transition required', async ({ page }) => {
    await setupDashboard(page, {
      businessOverrides: withAlerts(
        { key: 'goodStanding', value: false },
        { key: 'warnings', value: [warning('NOT_IN_GOOD_STANDING', 'TRANSITION_NOT_FILED')] }
      )
    })

    const alerts = page.getByTestId('business-alerts')
    await alerts.getByRole('button', { name: /This business is not in good standing/ }).click()

    const content = page.getByTestId('business-alerts-transitionrequired-content')
    await expect(content).toContainText('A new Business Corporations Act came into effect')
    await expect(content).toContainText('within a year of your restoration date, this business will be dissolved.')
  })

  test('dissolution with the delays used up', async ({ page }) => {
    await setupDashboard(page, {
      businessOverrides: withAlerts(
        { key: 'inDissolution', value: true },
        {
          key: 'warnings',
          value: [warning('INVOLUNTARY_DISSOLUTION', 'DISSOLUTION_IN_PROGRESS', {
            targetDissolutionDate: '2027-04-04', userDelays: 2
          })]
        }
      )
    })

    const alerts = page.getByTestId('business-alerts')
    await alerts.getByRole('button', { name: /in the process of being dissolved/ }).click()

    const content = page.getByTestId('business-alerts-dissolution-content')
    await expect(content).toContainText('may be struck from the Corporate Registry as soon as April 4, 2027')
    await expect(content).toContainText('The maximum number of dissolution delays has been used')
    await expect(content.getByRole('link', { name: /bcregistries@gov.bc.ca/i }))
      .toHaveAttribute('href', 'mailto:bcregistries@gov.bc.ca')
  })

  test('liquidation shows the next report date', async ({ page }) => {
    await setupDashboard(page, {
      businessOverrides: withAlerts(
        { key: 'inLiquidation', value: true },
        {
          key: 'warnings',
          value: [warning('LIQUIDATION', 'LIQUIDATION_IN_PROGRESS', {
            nextLiquidationReportMinDate: '2099-12-22T20:00:00+00:00'
          })]
        }
      )
    })

    const alerts = page.getByTestId('business-alerts')
    await alerts.getByRole('button', { name: /is in the process of liquidation/ }).click()

    const content = page.getByTestId('business-alerts-liquidation-content')
    await expect(content).toContainText('This Company is undergoing liquidation')
    await expect(content).toContainText('December 22, 2099')
    await expect(content).toContainText('For assistance, please contact BC Registry Services')
  })

  test.describe('amalgamation', () => {
    const amalgamating = (data: object = {}) => withAlerts({
      key: 'warnings',
      value: [warning('FUTURE_EFFECTIVE_AMALGAMATION', 'AMALGAMATING_BUSINESS', {
        amalgamatingBusinesses: [
          { identifier: 'BC1234567', name: 'THIS ONE LTD.', role: 'amalgamating' },
          { identifier: 'BC7654321', name: 'THE OTHER LTD.', role: 'amalgamating' },
          { foreignJurisdiction: { country: 'CA', region: 'AB' }, identifier: 'A0012345', legalName: 'FOREIGN INC.' }
        ],
        amalgamationDate: '2099-01-02T08:00:00+00:00',
        ...data
      })]
    })

    test('names the resulting company and the businesses involved', async ({ page }) => {
      await setupDashboard(page, { businessOverrides: amalgamating({ resultingBusinessName: 'MERGED LTD.' }) })

      const alerts = page.getByTestId('business-alerts')
      await alerts.getByRole('button', { name: /part of an amalgamation/ }).click()
      const content = page.getByTestId('business-alerts-amalgamation-content')
      await expect(content.getByTestId('business-alerts-amalgamation-into'))
        .toHaveText('This business is amalgamating into MERGED LTD.')
      await expect(content.getByTestId('business-alerts-amalgamation-businesses').getByRole('listitem')).toHaveText([
        'BC1234567 - THIS ONE LTD. (This company)',
        'BC7654321 - THE OTHER LTD.',
        'A0012345 - FOREIGN INC.'
      ])
      await expect(content.getByTestId('business-alerts-amalgamation-into').getByRole('link')).toHaveCount(0)
      await expect(content).toContainText('Email')
    })

    test('staff get the filing id, linked to the numbered company\'s registration', async ({ page }) => {
      await setupDashboard(page, {
        accountType: 'STAFF',
        businessOverrides: amalgamating({ filingId: 4321, resultingBusinessIdentifier: 'T7654321ab' })
      })

      await page.getByTestId('business-alerts').getByRole('button', { name: /part of an amalgamation/ }).click()
      const into = page.getByTestId('business-alerts-amalgamation-into')
      await expect(into).toHaveText('This business is amalgamating into a numbered company with the filing ID 4321')
      await expect(into.getByRole('link', { name: '4321' })).toHaveAttribute('href', /T7654321ab\?accountid=/)
    })
  })

  test('compliance', async ({ page }) => {
    await setupDashboard(page, {
      businessOverrides: withAlerts({ key: 'warnings', value: [warning('COMPLIANCE')] })
    })

    const alerts = page.getByTestId('business-alerts')
    await alerts.getByRole('button', { name: /This business is not in compliance/ }).click()

    await expect(page.getByTestId('business-alerts-compliance-content'))
      .toContainText('To resolve this issue, you MUST contact BC Registry Services')
  })

  test('receivership for a current receiver', async ({ page }) => {
    await setupDashboard(page, { businessOverrides: noAlerts, parties: getPartiesWithRole('Receiver', 1) })

    const alerts = page.getByTestId('business-alerts')
    await alerts.getByRole('button', { name: /Receiver\/Receiver Manager filed against this company/ }).click()

    const content = page.getByTestId('business-alerts-receivership-content')
    await expect(content).toContainText('A Receiver or Receiver Manager has been appointed')
    await expect(content).toContainText('For assistance, please contact BC Registry Services')
  })

  test('no receivership alert for a ceased receiver', async ({ page }) => {
    await setupDashboard(page, {
      businessOverrides: noAlerts,
      parties: getPartiesWithRole('Receiver', 1, '2025-01-15')
    })

    await expect(page.getByTestId('side-business')).toHaveAttribute('aria-busy', 'false')
    await expect(page.getByTestId('business-alerts')).not.toBeAttached()
  })

  test('missing information only when the review to-do does not cover it', async ({ page }) => {
    const missingInfo = (data: object) => withAlerts({
      key: 'warnings', value: [warning('MISSING_REQUIRED_BUSINESS_INFO', 'NO_BUSINESS_OFFICE', data)]
    })
    await setupDashboard(page, { businessOverrides: missingInfo({}) })
    await expect(page.getByTestId('business-alerts')).toContainText('Missing Information')

    await setupDashboard(page, {
      businessOverrides: missingInfo({ officeType: 'registeredOffice' }),
      permissions: reviewPermissions,
      tasks: [getNewTask('reviewImportedData')]
    })
    await expect(page.getByTestId('todo-item-reviewImportedData')).toBeVisible()
    await expect(page.getByTestId('business-alerts')).not.toBeAttached()
  })

  test.describe('missing information the review to-do would cover, without the to-do', () => {
    const setup: DashboardSetup = {
      businessOverrides: withAlerts({
        key: 'warnings',
        value: [warning('MISSING_REQUIRED_BUSINESS_INFO', 'NO_BUSINESS_OFFICE', { officeType: 'registeredOffice' })]
      }),
      permissions: reviewPermissions,
      tasks: [getNewTask('reviewImportedData')]
    }

    for (const [name, overrides] of [
      ['a Competent Authority account', { isCompetentAuthority: true }],
      ['a user who may not file the review', { permissions: withoutPermissions('REVIEW_IMPORTED_DATA_FILING') }],
      ['a business with no review task', { tasks: [] }]
    ] as [string, DashboardSetup][]) {
      test(name, async ({ page }) => {
        await setupDashboard(page, { ...setup, ...overrides })

        await expect(page.getByTestId('business-alerts')).toContainText('Missing Information')
        await expect(page.getByTestId('todo-item-reviewImportedData')).not.toBeAttached()
      })
    }
  })
})
