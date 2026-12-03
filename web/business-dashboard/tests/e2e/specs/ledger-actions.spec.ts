import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { getPermissionsMock } from '#test-mocks'
import type { BusinessOverride } from '#test-mocks'
import {
  DRAFT_FILING_ID, ledgerItem, ledgerItemActionsButton, ledgerItems, mockFilingApp, mockFilingPost, openLedgerItem,
  setupDashboard, waitForFilingPost
} from '../test-utils'

const DIRECTOR_CHANGE_ID = 112985

const futureEffective = (overrides: { key: string, value: unknown }[] = []) => ledgerItem('changeOfDirectors', [
  { key: 'effectiveDate', value: 'Fri, 01 Jan 2100 08:00:00 GMT' },
  { key: 'isFutureEffective', value: true },
  { key: 'status', value: 'PAID' },
  ...overrides
])
const voluntaryDissolution = ledgerItem('dissolution')
const modernVoluntaryDissolution = {
  'supported-filings-config': { dissolution: { voluntary: { correction: 'modern', filing: 'legacy' } } }
}
const administrativeDissolution = ledgerItem('dissolution', [{ key: 'filingSubType', value: 'administrative' }])
const allowedFilings = (...names: string[]): BusinessOverride[] =>
  // @ts-expect-error the override type does not cover nested objects
  [{ key: 'allowedActions', value: { filing: { filingTypes: names.map(name => ({ name })) } } }]

const action = (page: Page, name: string) => page.getByTestId(`ledger-action-${name}`)

/** Opens the drop-down of the first item in the history. */
async function openActions(page: Page) {
  await ledgerItemActionsButton(ledgerItems(page).first()).click()
  await expect(page.getByRole('menu')).toBeVisible()
}

test.describe('Ledger item actions', () => {
  test('lists the actions, with only the ones the filing allows enabled', async ({ page }) => {
    await setupDashboard(page, { ledgerItems: [ledgerItem('changeOfDirectors')] })

    await openActions(page)

    await expect(page.getByRole('menuitem')).toHaveText(['File a Correction', 'Add Detail', 'File a Withdrawal'])
    await expect(action(page, 'correction')).not.toHaveAttribute('aria-disabled')
    await expect(action(page, 'detail')).not.toHaveAttribute('aria-disabled')
    await expect(action(page, 'withdrawal')).toHaveAttribute('aria-disabled', 'true')
  })

  test('no drop-down for a user who can do none of them', async ({ page }) => {
    const permissions = getPermissionsMock().authorizedPermissions.filter(permission => ![
      'CORRECTION_FILING', 'DETAIL_COMMENTS', 'NOTICE_WITHDRAWAL_FILING', 'STAFF_FILINGS'
    ].includes(permission))
    await setupDashboard(page, { ledgerItems: [ledgerItem('changeOfDirectors')], permissions })

    await expect(ledgerItems(page)).toHaveCount(1)
    await expect(ledgerItemActionsButton(ledgerItems(page).first())).not.toBeAttached()
  })

  test('no drop-down or Add Detail button for a business managed in COLIN', async ({ page }) => {
    await setupDashboard(page, {
      flags: { 'businesses-to-manage-in-colin': 'BC1234567' },
      ledgerItems: [ledgerItem('changeOfAddress')]
    })

    await expect(ledgerItems(page)).toHaveCount(1)
    const item = ledgerItems(page).first()
    await expect(ledgerItemActionsButton(item)).not.toBeAttached()
    await openLedgerItem(item)
    await expect(item.getByTestId('ledger-comment')).toBeVisible()
    await expect(item.getByTestId('ledger-add-detail-btn')).not.toBeAttached()
  })

  test.describe('File a Correction', () => {
    test('a coop corrects its incorporation application in the edit app', async ({ page }) => {
      await mockFilingApp(page, /BC1234567\/correction\/\?/)
      await setupDashboard(page, {
        businessOverrides: [{ key: 'legalType', value: 'CP' }],
        ledgerItems: [ledgerItem('incorporationApplication')]
      })
      await mockFilingPost(page, { draft: true })

      await openActions(page)
      await action(page, 'correction').click()
      const modal = page.getByTestId('correction-modal')
      await expect(modal).toContainText('Correction Filing')

      // who caused the error is required
      await modal.getByTestId('correction-start-btn').click()
      await expect(modal).toContainText('Choose one option to proceed')

      await modal.getByRole('radio', { name: 'Client Error' }).click()
      const request = waitForFilingPost(page, { draft: true })
      await modal.getByTestId('correction-start-btn').click()

      expect((await request).postDataJSON().filing.correction).toMatchObject({
        comment: '',
        correctedFilingId: 149635,
        correctedFilingType: 'incorporationApplication',
        type: 'CLIENT'
      })
      await expect(page).toHaveURL(new RegExp(`BC1234567/correction/\\?.*correction-id=${DRAFT_FILING_ID}`))
    })

    test('a voluntary dissolution is corrected only once the config flag turns it on', async ({ page }) => {
      await setupDashboard(page, { ledgerItems: [voluntaryDissolution] })

      await openActions(page)
      await expect(action(page, 'correction')).toHaveAttribute('aria-disabled', 'true')
    })

    test('a base company with a modern correction target goes to the corps app', async ({ page }) => {
      await mockFilingApp(page, new RegExp(`correction/BC1234567/${DRAFT_FILING_ID}`))
      await setupDashboard(page, {
        flags: modernVoluntaryDissolution,
        ledgerItems: [voluntaryDissolution]
      })
      await mockFilingPost(page, { draft: true })

      await openActions(page)
      await action(page, 'correction').click()
      const modal = page.getByTestId('correction-modal')
      await modal.getByRole('radio', { name: 'Staff Error' }).click()
      const request = waitForFilingPost(page, { draft: true })
      await modal.getByTestId('correction-start-btn').click()

      expect((await request).postDataJSON().filing.correction).toMatchObject({
        correctedFilingId: 155050,
        correctedFilingSubType: 'voluntary',
        correctedFilingType: 'dissolution',
        type: 'STAFF'
      })
      await expect(page).toHaveURL(new RegExp(`correction/BC1234567/${DRAFT_FILING_ID}`))
    })

    test('not for an administrative dissolution', async ({ page }) => {
      await setupDashboard(page, { ledgerItems: [administrativeDissolution] })

      await openActions(page)
      await expect(action(page, 'correction')).toHaveAttribute('aria-disabled', 'true')
    })

    test('a failed draft shows the error and keeps the modal open', async ({ page }) => {
      await setupDashboard(page, { ledgerItems: [ledgerItem('changeOfDirectors')] })
      await mockFilingPost(page, { draft: true, status: 500 })

      await openActions(page)
      await action(page, 'correction').click()
      const modal = page.getByTestId('correction-modal')
      await modal.getByRole('radio', { name: 'Client Error' }).click()
      await modal.getByTestId('correction-start-btn').click()

      await expect(modal.getByTestId('correction-error')).toContainText('The correction could not be started')
      await expect(modal).toBeVisible()

      await modal.getByTestId('correction-cancel-btn').click()
      await expect(modal).not.toBeAttached()
    })
  })

  test.describe('Add Detail', () => {
    test('saves a detail comment on the filing and shows it without reloading', async ({ page }) => {
      await setupDashboard(page, { ledgerItems: [ledgerItem('changeOfDirectors')] })
      const posted: unknown[] = []
      await page.route('**/api/v2/businesses/BC1234567/filings/*/comments', async (route) => {
        if (route.request().method() !== 'POST') {
          return route.fallback()
        }
        posted.push(route.request().postDataJSON())
        await route.fulfill({
          json: {
            comment: { comment: 'a new detail', submitterDisplayName: 'Staff', timestamp: new Date().toISOString() }
          },
          status: 201
        })
      })

      await openActions(page)
      await action(page, 'detail').click()
      const modal = page.getByTestId('comment-modal')
      await expect(modal.getByTestId('comment-list')).toBeAttached()
      // over the filing history, from its left edge
      const mainLeft = (await page.getByTestId('dashboard-main').boundingBox())!.x
      await expect.poll(async () => (await modal.boundingBox())!.x).toBeCloseTo(mainLeft, 0)
      await modal.getByTestId('comment-textarea').fill('a new detail')
      const ledgerReloads: string[] = []
      page.on('request', (request) => {
        if (request.method() === 'GET' && request.url().endsWith('/businesses/BC1234567/filings')) {
          ledgerReloads.push(request.url())
        }
      })
      await modal.getByTestId('comment-save-btn').click()

      await expect(modal).not.toBeAttached()
      expect(posted).toEqual([{ comment: { comment: 'a new detail', filingId: DIRECTOR_CHANGE_ID } }])
      const detailsButton = ledgerItems(page).getByTestId('business-ledger-item-header-details-btn')
      await expect(detailsButton).toHaveText('Details (1)')
      await detailsButton.click()
      await expect(ledgerItems(page).getByTestId('ledger-comment')).toContainText('a new detail')
      expect(ledgerReloads).toEqual([])
    })

    test('the comment panel can be closed without saving', async ({ page }) => {
      await setupDashboard(page, { ledgerItems: [ledgerItem('changeOfDirectors')] })

      await openActions(page)
      await action(page, 'detail').click()
      const modal = page.getByTestId('comment-modal')
      await modal.getByTestId('comment-cancel-btn').click()

      await expect(modal).not.toBeAttached()
    })

    test('the Add Detail button of an open filing opens the same panel', async ({ page }) => {
      await setupDashboard(page, { ledgerItems: [ledgerItem('changeOfAddress')] })

      await openLedgerItem(ledgerItems(page).first())
      await ledgerItems(page).first().getByTestId('ledger-add-detail-btn').click()

      await expect(page.getByTestId('comment-modal')).toBeVisible()
    })
  })

  test.describe('File a Withdrawal', () => {
    test('a future effective filing goes to its notice of withdrawal', async ({ page }) => {
      await mockFilingApp(page, /BC1234567\/notice-of-withdrawal\//)
      await setupDashboard(page, { ledgerItems: [futureEffective()] })

      await openActions(page)
      await action(page, 'withdrawal').click()

      await expect(page).toHaveURL(new RegExp(
        `BC1234567/notice-of-withdrawal/\\?.*filingToBeWithdrawn=${DIRECTOR_CHANGE_ID}.*filingId=0`
      ))
    })

    test('not while a withdrawal is pending', async ({ page }) => {
      await setupDashboard(page, { ledgerItems: [futureEffective([{ key: 'withdrawalPending', value: true }])] })

      await openActions(page)
      await expect(action(page, 'withdrawal')).toHaveAttribute('aria-disabled', 'true')
    })

    test('not when the withdrawal flag is off', async ({ page }) => {
      await setupDashboard(page, { flags: { 'enable-withdrawal-action': false }, ledgerItems: [futureEffective()] })

      await openActions(page)
      await expect(action(page, 'withdrawal')).toHaveAttribute('aria-disabled', 'true')
    })
  })

  test.describe('Continue Out and Amalgamate Out', () => {
    for (const [consent, name, label, path, param, filingId] of [
      ['consentContinuationOut', 'continuationOut', 'Continue Out', 'continuation-out',
        'consentContinuationOutFilingId', 184540],
      ['consentAmalgamationOut', 'amalgamationOut', 'Amalgamate Out', 'amalgamation-out',
        'consentAmalgamationOutFilingId', 184928]
    ] as const) {
      test(`${label}: from the consent, once the business may file it`, async ({ page }) => {
        await mockFilingApp(page, new RegExp(`BC1234567/${path}\\?`))
        await setupDashboard(page, {
          allowable: [{ name }],
          businessOverrides: allowedFilings(name),
          ledgerItems: [ledgerItem(consent)]
        })

        await openActions(page)
        await expect(action(page, name)).toHaveText(label)
        await action(page, name).click()

        await expect(page).toHaveURL(new RegExp(`BC1234567/${path}\\?.*${param}=${filingId}`))
      })

      test(`${label}: listed but disabled while the business may not file it`, async ({ page }) => {
        await setupDashboard(page, { allowable: [{ name }], ledgerItems: [ledgerItem(consent)] })

        await openActions(page)
        await expect(action(page, name)).toHaveAttribute('aria-disabled', 'true')
      })

      test(`${label}: not listed when it does not apply to the business`, async ({ page }) => {
        await setupDashboard(page, { allowable: [], ledgerItems: [ledgerItem(consent)] })

        await openActions(page)
        await expect(page.getByRole('menuitem')).toHaveCount(3)
        await expect(action(page, name)).not.toBeAttached()
      })
    }
  })
})
