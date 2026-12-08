import { test, expect } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { getPermissionsMock } from '#test-mocks'
import {
  businessUrl, getPendingPaidTask, getTempFilingMock, ledgerItem, ledgerItems, navigateToDashboard, openLedgerItem,
  setupDashboard, setupTempDashboard, TEMP_IDENTIFIER, tempFilingsUrl
} from '../test-utils'

const COURT_ORDER_ID = 150124
const courtOrderDocuments = {
  receipt: `https://mock-api-url/api/v2/businesses/BC1234567/filings/${COURT_ORDER_ID}/documents/receipt`,
  staticDocuments: [
    { documentType: 'court_order', name: 'Court Order', url: 'https://mock-api-url/static/1' },
    { documentType: 'supporting_document', name: 'Supporting Document 1', url: 'https://mock-api-url/static/2' }
  ]
} as unknown as BusinessFilingDocumentUrls

const subtitle = (item: Locator) => item.getByTestId('business-ledger-item-header-subtitle')
const documents = (item: Locator) => item.getByTestId('document-list').getByRole('button')

/** Replaces the default (staff) permissions with ones that cannot file court orders. */
async function mockPublicPermissions(page: Page) {
  const authorizedPermissions = getPermissionsMock().authorizedPermissions
    .filter(action => action !== 'COURT_ORDER_FILING')
  await page.route('**/api/v2/permissions', async (route) => {
    await route.fulfill({ json: { authorizedPermissions } })
  })
}

test.describe('Filing history', () => {
  test('lists the ledger filings with a count, leaving out the ones not for display', async ({ page }) => {
    await setupDashboard(page, {
      ledgerItems: [
        ledgerItem('changeOfDirectors'),
        ledgerItem('annualReport', [{ key: 'displayLedger', value: false }]),
        ledgerItem('changeOfAddress')
      ]
    })

    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (2)')
    await expect(ledgerItems(page)).toHaveCount(2)
    await expect(ledgerItems(page).first().getByTestId('business-ledger-item-header-title'))
      .toContainText('Director Change')
    await expect(subtitle(ledgerItems(page).first())).toContainText('FILED AND PAID')
  })

  test('shows skeletons, and no count, until the ledger returns', async ({ page }) => {
    let release = () => {}
    const held = new Promise<void>((resolve) => {
      release = resolve
    })
    await setupDashboard(page, { ledgerItems: [ledgerItem('changeOfAddress')], navigate: false })
    await page.route(`${businessUrl()}/filings`, async (route) => {
      await held
      await route.fallback()
    })
    await navigateToDashboard(page)

    await expect(page.getByTestId('ledger-history-loading')).toBeVisible()
    await expect(page.getByTestId('ledger-history-title')).toHaveText('History')
    await expect(page.getByTestId('business-ledger-empty')).not.toBeAttached()

    release()
    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (1)')
    await expect(page.getByTestId('ledger-history-loading')).not.toBeAttached()
  })

  test('empty history', async ({ page }) => {
    await setupDashboard(page)

    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (0)')
    await expect(page.getByTestId('business-ledger-empty')).toContainText('You have no filing history')
  })

  test('an opened filing lists its documents with the receipt last, and its details', async ({ page }) => {
    await setupDashboard(page, { ledgerItems: [ledgerItem('changeOfAddress')] })

    const item = ledgerItems(page).first()
    await expect(item.getByTestId('business-ledger-item-header-details-btn')).toHaveText('Details (1)')
    await openLedgerItem(item)

    await expect(documents(item)).toHaveText(['Address Change', 'Notice Of Articles', 'Receipt', 'Download All'])
    await expect(item.getByTestId('ledger-comment')).toContainText('Testing')
  })

  for (const [name, overrides] of [
    ['registrarsNotation', [{ key: 'name', value: 'registrarsNotation' }]],
    ['registrarsOrder', [{ key: 'name', value: 'registrarsOrder' }]],
    ['putBackOn', []]
  ] as const) {
    test(`${name}: the staff details have no court order label`, async ({ page }) => {
      await setupDashboard(page, { ledgerItems: [ledgerItem('putBackOn', [...overrides])] })

      const item = ledgerItems(page).first()
      await openLedgerItem(item)
      const details = item.getByTestId('business-ledger-item-court-order-detail')
      await expect(details).toHaveText('back on')
      await expect(item.getByTestId('business-ledger-item-body-text')).not.toContainText('Court Order Detail')
    })
  }

  test('a firm\'s voluntary dissolution gives its dissolution date without a time', async ({ page }) => {
    await setupDashboard(page, {
      businessOverrides: [{ key: 'legalType', value: 'SP' }, { key: 'state', value: 'HISTORICAL' }],
      ledgerItems: [ledgerItem('dissolution')]
    })

    const item = ledgerItems(page).first()
    await openLedgerItem(item)
    await expect(item.getByTestId('business-ledger-item-body-text'))
      .toContainText('with dissolution date of December 12, 2024.')
  })

  test.describe('court order', () => {
    const courtOrder = ledgerItem('courtOrder', [{ key: 'filingId', value: COURT_ORDER_ID }])

    test('notification, order number and, for staff, the supporting documents', async ({ page }) => {
      await setupDashboard(page, { documents: courtOrderDocuments, ledgerItems: [courtOrder] })

      await expect(page.getByTestId('court-order-notification')).toContainText('Court order(s) have been filed')
      const item = ledgerItems(page).first()
      await openLedgerItem(item)
      const text = item.getByTestId('business-ledger-item-body-text')
      await expect(text).toHaveText(/Court Order Number: BBBBBBBBB\s*Court Order Detail: TEST/)
      await expect(text.locator('strong')).toHaveText(['Court Order Number:', 'Court Order Detail:'])
      await expect(documents(item)).toHaveText(['Court Order', 'Supporting Document 1', 'Receipt', 'Download All'])
    })

    test('pursuant to a plan of arrangement sits between the number and the detail', async ({ page }) => {
      const order = { effectOfOrder: 'planOfArrangement', fileNumber: '12345', orderDetails: 'TEST' }
      await setupDashboard(page, {
        ledgerItems: [ledgerItem('courtOrder', [{ key: 'data', value: { order } }])]
      })

      const item = ledgerItems(page).first()
      await openLedgerItem(item)
      await expect(item.getByTestId('business-ledger-item-body-text')).toHaveText(
        /Court Order Number: 12345\s*Pursuant to a Plan of Arrangement\s*Court Order Detail: TEST/
      )
    })

    test('no supporting documents for a user who cannot file court orders', async ({ page }) => {
      await setupDashboard(page, { documents: courtOrderDocuments, ledgerItems: [courtOrder], navigate: false })
      await mockPublicPermissions(page)
      await navigateToDashboard(page)

      const item = ledgerItems(page).first()
      await openLedgerItem(item)
      await expect(documents(item)).toHaveText(['Court Order', 'Receipt', 'Download All'])
    })
  })

  test('a paid filing waiting on processing is listed first as payment completed', async ({ page }) => {
    await setupDashboard(page, {
      ledgerItems: [ledgerItem('changeOfAddress')],
      tasks: [getPendingPaidTask('changeOfDirectors')]
    })

    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (2)')
    const item = ledgerItems(page).first()
    await expect(item.getByTestId('business-ledger-item-header-title')).toContainText('Director Change')
    await expect(subtitle(item)).toHaveText(/PENDING\s*PAYMENT COMPLETED/)

    await openLedgerItem(item)
    await expect(item.getByTestId('business-ledger-item-body-text'))
      .toContainText('is paid, but is still being processed')
    await expect(item.getByTestId('business-ledger-item-body-text')).toContainText('If this issue continues')
  })

  test('a paid filing already in the ledger is listed once', async ({ page }) => {
    await setupDashboard(page, {
      ledgerItems: [ledgerItem('changeOfDirectors', [{ key: 'filingId', value: 9001 }])],
      tasks: [getPendingPaidTask('changeOfDirectors', 9001)]
    })

    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (1)')
    await expect(subtitle(ledgerItems(page).first())).toContainText('FILED AND PAID')
  })

  test('no details count when the comments cannot be read', async ({ page }) => {
    await setupDashboard(page, { ledgerItems: [ledgerItem('changeOfAddress')], navigate: false })
    await page.route('**/api/v2/businesses/**/filings/*/comments', async (route) => {
      await route.fulfill({ json: { message: 'not authorized' }, status: 403 })
    })
    await navigateToDashboard(page)

    await expect(ledgerItems(page)).toHaveCount(1)
    await expect(ledgerItems(page).first().getByTestId('business-ledger-item-header-details-btn')).not.toBeAttached()
  })

  test('a failed document download opens the error dialog', async ({ page }) => {
    await setupDashboard(page, { ledgerItems: [ledgerItem('changeOfAddress')] })
    const item = ledgerItems(page).first()
    await openLedgerItem(item)
    await page.route('**/api/v2/businesses/**/filings/*/documents/receipt', async (route) => {
      await route.fulfill({ status: 500 })
    })

    await item.getByTestId('document-list').getByRole('button', { name: 'Receipt' }).click()

    await expect(page.getByRole('dialog')).toContainText('Unable to Download Document')
  })
})

test.describe('Tombstone consent badges', () => {
  const consentItem = (expiry: string) => ledgerItem('consentContinuationOut', [{
    key: 'data', value: { consentContinuationOut: { country: 'CA', expiry, region: 'AB' } }
  }])

  test('authorized to continue out while the consent has not expired', async ({ page }) => {
    await setupDashboard(page, { ledgerItems: [consentItem('2099-01-01T08:00:00+00:00')] })

    await expect(page.getByTestId('connect-tombstone-wrapper')).toContainText('AUTHORIZED TO CONTINUE OUT')
  })

  test('no badge once the consent has expired', async ({ page }) => {
    await setupDashboard(page, { ledgerItems: [consentItem('2020-01-01T08:00:00+00:00')] })

    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (1)')
    await expect(page.getByTestId('connect-tombstone-wrapper')).not.toContainText('AUTHORIZED TO CONTINUE OUT')
  })
})

test.describe('Temporary registration history', () => {
  test('draft: nothing in the history yet', async ({ page }) => {
    await setupTempDashboard(page)

    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (0)')
    await expect(page.getByTestId('business-ledger-empty')).toContainText('Complete your filing to display')
    await expect(page.getByTestId('ledger-pending')).not.toBeAttached()
  })

  test('paid: the filing is the history', async ({ page }) => {
    await setupTempDashboard(page, { status: 'PAID' })

    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (1)')
    await expect(ledgerItems(page).first().getByTestId('business-ledger-item-header-title'))
      .toContainText('BC Benefit Company Incorporation Application')
    await expect(subtitle(ledgerItems(page).first())).toContainText('FILED AND PENDING')
  })

  test('a rejected continuation in is in the history with the reasons', async ({ page }) => {
    await setupTempDashboard(page, {
      filingType: 'continuationIn',
      headerOverrides: { latestReviewComment: 'The certificate is out of date.' },
      status: 'REJECTED'
    })

    const item = ledgerItems(page).first()
    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (1)')
    await expect(subtitle(item)).toContainText('REJECTED')
    await expect(subtitle(item)).not.toContainText('EFFECTIVE')
    await openLedgerItem(item)
    await expect(item).toContainText('Review the reasons your filing was rejected below')
    await expect(item).toContainText('The certificate is out of date.')
    await expect(page.getByTestId('todo-list-title')).toHaveText('To Do (0)')
  })

  test('continuation in awaiting review is listed as pending, with its details open', async ({ page }) => {
    await setupTempDashboard(page, { filingType: 'continuationIn', status: 'AWAITING_REVIEW' })

    const pending = page.getByTestId('ledger-pending')
    await expect(pending.getByTestId('ledger-pending-title')).toHaveText('Pending (1)')
    await expect(pending.getByTestId('ledger-pending-item-subtitle')).toContainText('PENDING STAFF REVIEW')
    await expect(pending.getByTestId('ledger-pending-item-subtitle')).toContainText('Submitted by')
    await expect(pending.getByTestId('ledger-pending-item-subtitle')).toContainText('Name Request APPROVED')
    await expect(pending.getByTestId('ledger-pending-item-body')).toContainText('within 5 business days')
    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (0)')

    await pending.getByTestId('ledger-pending-item-toggle').click()
    await expect(pending.getByTestId('ledger-pending-item-body')).not.toBeVisible()
    await expect(pending.getByTestId('ledger-pending-item-toggle')).toHaveText('View Details')
  })

  test.describe('Retrieve Business Information is only for a completed filing', () => {
    const retrieveLink = (page: Page) => page.getByRole('link', { name: 'Retrieve Business Information' })

    test('withdrawn', async ({ page }) => {
      await setupTempDashboard(page, { status: 'WITHDRAWN' })

      const item = ledgerItems(page).first()
      await expect(subtitle(item)).toContainText('WITHDRAWN')
      await openLedgerItem(item)
      await expect(item).not.toContainText('Incorporation Complete')
      await expect(retrieveLink(page)).not.toBeAttached()
    })

    test('future effective', async ({ page }) => {
      await setupTempDashboard(page, { navigate: false, status: 'PAID' })
      const filing = getTempFilingMock('PAID')
      filing.isFutureEffective = true
      filing.filing.header.effectiveDate = '2099-01-01T08:00:00+00:00'
      await page.route(tempFilingsUrl, async (route) => {
        await route.fulfill({ json: filing })
      })
      await navigateToDashboard(page, TEMP_IDENTIFIER)

      const item = ledgerItems(page).first()
      await openLedgerItem(item)
      await expect(item).toContainText('Future Effective Date')
      await expect(retrieveLink(page)).not.toBeAttached()
    })
  })
})
