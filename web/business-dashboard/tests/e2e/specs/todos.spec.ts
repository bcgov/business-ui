import { test, expect } from '@playwright/test'
import type { Locator, Page, Request } from '@playwright/test'
import { getPermissionsMock } from '#test-mocks'
import type { DashboardSetup } from '../test-utils'
import {
  allowedActions, DEFAULT_BUSINESS_NAME, DEFAULT_IDENTIFIER, getFilingTask, getNewTask, getPendingPaidTask, ledgerItem,
  mockFilingApp, setupDashboard, setupTempDashboard, TEMP_IDENTIFIER, withoutPermissions
} from '../test-utils'

const FILING_ID = 9001

const title = (page: Page) => page.getByTestId('todo-list-title')
const items = (page: Page) => page.getByTestId('todo-list-items').locator(':scope > div')
const item = (page: Page, name: string) => page.getByTestId(`todo-item-${name}`)
const button = (page: Page) => page.getByTestId('todo-item-btn')
const status = (page: Page) => page.getByTestId('todo-item-status')
const toggle = (page: Page) => page.getByTestId('todo-item-toggle')

const company = (...filings: string[]) => [
  { key: 'legalType', value: 'BEN' },
  { key: 'goodStanding', value: true },
  { key: 'warnings', value: [] },
  allowedActions(filings.map(name => ({ name })))
]

const isFilingRequest = (request: Request, method: string, identifier = DEFAULT_IDENTIFIER) =>
  request.method() === method
  && new URL(request.url()).pathname.endsWith(`/businesses/${identifier}/filings/${FILING_ID}`)

/** Answers the DELETE / PATCH on the to-do's filing. */
async function mockFilingChange(page: Page, method: string, status = 200, identifier = DEFAULT_IDENTIFIER) {
  await page.route(`**/api/v2/businesses/${identifier}/filings/${FILING_ID}`, async (route) => {
    if (route.request().method() !== method) {
      return route.fallback()
    }
    await route.fulfill({ json: {}, status })
  })
}

/** Opens the button's drop-down and picks its item. */
async function pickMenuItem(page: Page, action: string, label: string) {
  await page.getByTestId('todo-item-menu-btn').click()
  const menuItem = page.getByTestId(`todo-item-menu-${action}`)
  await expect(menuItem).toHaveText(label)
  await menuItem.click()
}

test.describe('To Do list', () => {
  test('empty list', async ({ page }) => {
    await setupDashboard(page)

    await expect(title(page)).toHaveText('To Do (0)')
    await expect(page.getByTestId('todo-list-empty')).toContainText("You don't have anything to do yet")
    await expect(page.getByTestId('todo-list-empty'))
      .toContainText('Filings that require your attention will appear here')
  })

  test('a paid filing waiting on the filer is not a to-do', async ({ page }) => {
    await setupDashboard(page, { tasks: [getPendingPaidTask('changeOfAddress')] })

    await expect(title(page)).toHaveText('To Do (0)')
    await expect(page.getByTestId('ledger-history-title')).toContainText('(1)')
  })

  test('hidden for a Competent Authority account, which cannot change the contact either', async ({ page }) => {
    await setupDashboard(page, { isCompetentAuthority: true, tasks: [getFilingTask('changeOfAddress')] })

    await expect(page.getByTestId('ledger-history')).toBeVisible()
    await expect(page.getByTestId('todo-list')).not.toBeAttached()
    await page.getByTestId('side-detail-email').hover()
    await expect(page.getByTestId('side-detail-change-email')).not.toBeAttached()
  })

  test.describe('annual report', () => {
    const task = getNewTask('annualReport', { ARFilingYear: 2025, arDueDate: '2025-04-09' })

    test('a company sees the due date beside the title and files straight away', async ({ page }) => {
      await mockFilingApp(page, /BC1234567\/annual-report\?/)
      await setupDashboard(page, { businessOverrides: company('annualReport'), tasks: [task] })

      await expect(title(page)).toHaveText('To Do (1)')
      const todo = item(page, 'annualReport')
      await expect(todo.getByTestId('todo-item-title')).toHaveText('File 2025 Annual Report')
      await expect(todo.getByTestId('todo-item-due-date')).toHaveText('Due: April 9, 2025')
      await expect(todo.getByTestId('todo-item-checkbox')).not.toBeAttached()
      await expect(todo.getByTestId('todo-item-description')).not.toBeAttached()
      await expect(button(page)).toHaveText('File Annual Report')

      await button(page).click()

      await expect(page).toHaveURL(/BC1234567\/annual-report\?.*arFilingYear=2025/)
      await expect(page).toHaveURL(/filingId=0/)
    })

    test('goes to the corps app when migrated', async ({ page }) => {
      await mockFilingApp(page, /annual-report\/BC1234567/)
      await setupDashboard(page, {
        businessOverrides: company('annualReport'),
        flags: { 'enable-new-feature': 'migrated-annual-report' },
        tasks: [task]
      })

      await button(page).click()

      await expect(page).toHaveURL(/annual-report\/BC1234567/)
    })

    test('a later report is disabled until the earlier one is filed, and says so', async ({ page }) => {
      const laterTask = getNewTask('annualReport', { ARFilingYear: 2026, arDueDate: '2026-04-09' }, false)
      await setupDashboard(page, { businessOverrides: company('annualReport'), tasks: [task, laterTask] })

      await expect(title(page)).toHaveText('To Do (2)')
      const [first, later] = [item(page, 'annualReport').first(), item(page, 'annualReport').last()]
      await expect(first.getByTestId('todo-item-description')).not.toBeAttached()
      await expect(first.getByTestId('todo-item-btn')).toBeEnabled()
      await expect(later.getByTestId('todo-item-title')).toHaveText('File 2026 Annual Report')
      await expect(later.getByTestId('todo-item-due-date')).toHaveText('Due: April 9, 2026')
      await expect(later.getByTestId('todo-item-description')).toHaveText(
        'Available after your 2025 Annual Report is filed.'
      )
      await expect(later.getByTestId('todo-item-btn')).toBeDisabled()
    })

    test('is disabled while an AGM extension is in review, and says so', async ({ page }) => {
      await setupDashboard(page, {
        businessOverrides: company('annualReport'),
        ledgerItems: [ledgerItem('agmExtension', [{ key: 'status', value: 'AWAITING_REVIEW' }])],
        tasks: [{ ...task, enabled: false }]
      })

      const todo = item(page, 'annualReport')
      await expect(todo.getByTestId('todo-item-description')).toHaveText(
        'Available after your AGM extension request is reviewed.'
      )
      await expect(button(page)).toBeDisabled()
    })

    test('each to-do is its own card, a title-only one centred on its button', async ({ page }) => {
      const laterTask = getNewTask('annualReport', { ARFilingYear: 2026, arDueDate: '2026-04-09' }, false)
      await setupDashboard(page, { businessOverrides: company('annualReport'), tasks: [task, laterTask] })

      const [first, later] = [item(page, 'annualReport').first(), item(page, 'annualReport').last()]
      const box = async (locator: Locator) => (await locator.boundingBox())!
      const middle = async (locator: Locator) => {
        const { height, y } = await box(locator)
        return y + height / 2
      }
      const [firstCard, laterCard] = [await box(first), await box(later)]
      expect(laterCard.y - (firstCard.y + firstCard.height)).toBe(6)

      const titleOnly = await middle(first.getByTestId('todo-item-title'))
      expect(Math.abs(titleOnly - await middle(first.getByTestId('todo-item-btn')))).toBeLessThan(1)
      // with a description the title stays at the top
      const withDescription = await middle(later.getByTestId('todo-item-title'))
      expect(await middle(later.getByTestId('todo-item-btn')) - withDescription).toBeGreaterThan(5)
    })

    test('a coop has the subtitle and no due date', async ({ page }) => {
      await setupDashboard(page, {
        businessOverrides: [...company('annualReport'), { key: 'legalType', value: 'CP' }],
        tasks: [task]
      })

      await expect(status(page)).toHaveText('(including Address and/or Director Change)')
      await expect(page.getByTestId('todo-item-due-date')).not.toBeAttached()
      await expect(button(page)).toBeEnabled()
    })

    test('disabled when the business may not file it', async ({ page }) => {
      await setupDashboard(page, { businessOverrides: company(), tasks: [task] })

      await expect(button(page)).toBeDisabled()
    })
  })

  test.describe('record conversion', () => {
    const firm = [
      { key: 'legalType', value: 'SP' },
      { key: 'warnings', value: [{ code: 'X', message: 'A start date is required.', warningType: 'MISSING_INFO' }] },
      allowedActions([{ name: 'conversion' }])
    ]

    test('staff see it, with what is missing in the details', async ({ page }) => {
      await mockFilingApp(page, /BC1234567\/conversion/)
      await setupDashboard(page, { accountType: 'STAFF', businessOverrides: firm, tasks: [getNewTask('conversion')] })

      const todo = item(page, 'conversion')
      await expect(todo.getByTestId('todo-item-title')).toHaveText('Record Conversion')
      await expect(toggle(page)).toHaveText('View Details')
      await toggle(page).click()
      await expect(toggle(page)).toHaveText('Hide Details')
      await expect(page.getByTestId('todo-expansion-conversion'))
        .toContainText('BC Registries is missing information about this business.')
      await expect(page.getByTestId('todo-expansion-conversion')).toContainText('A start date is required.')

      await expect(button(page)).toHaveText('File Record Conversion')
      await button(page).click()
      await expect(page).toHaveURL(/BC1234567\/conversion/)
    })

    test('a draft keeps the details of what is missing', async ({ page }) => {
      await setupDashboard(page, {
        accountType: 'STAFF', businessOverrides: firm, tasks: [getFilingTask('conversion')]
      })

      await toggle(page).click()
      await expect(page.getByTestId('todo-expansion-conversion')).toContainText('A start date is required.')
      await expect(button(page)).toHaveText('Resume')
    })

    test('other users do not', async ({ page }) => {
      await setupDashboard(page, {
        businessOverrides: firm,
        permissions: withoutPermissions('FIRM_CONVERSION_FILING'),
        tasks: [getNewTask('conversion')]
      })

      await expect(title(page)).toHaveText('To Do (0)')
    })
  })

  test('review imported data lists the missing addresses and opens the corps app', async ({ page }) => {
    const warnings = [
      { code: 'A', data: { partyId: 1 }, message: 'x', warningType: 'MISSING_REQUIRED_BUSINESS_INFO' },
      { code: 'B', data: { officeType: 'recordsOffice' }, message: 'y', warningType: 'MISSING_REQUIRED_BUSINESS_INFO' }
    ]
    await mockFilingApp(page, /review-imported-data\/BC1234567/)
    await setupDashboard(page, {
      businessOverrides: [...company('reviewImportedData'), { key: 'warnings', value: warnings }],
      permissions: [...getPermissionsMock().authorizedPermissions, 'REVIEW_IMPORTED_DATA_FILING'],
      tasks: [getNewTask('reviewImportedData')]
    })

    const todo = item(page, 'reviewImportedData')
    await expect(todo.getByTestId('todo-item-title')).toHaveText('Review your migrated information')
    await expect(todo.getByTestId('todo-item-title-icon')).toBeVisible()
    await expect(todo.getByRole('listitem')).toHaveText(['Office address', 'Director address'])
    await expect(toggle(page)).not.toBeAttached()
    // the to-do covers these warnings, so there is no Missing Information alert
    await expect(page.getByTestId('dashboard-main')).not.toContainText('Missing Information')

    await expect(button(page)).toHaveText('Review now')
    await button(page).click()
    await expect(page).toHaveURL(/review-imported-data\/BC1234567/)
  })

  test('transition application is confirmed, then begun in the corps app', async ({ page }) => {
    await mockFilingApp(page, /transition\/BC1234567/)
    await setupDashboard(page, { businessOverrides: company('transition'), tasks: [getNewTask('transition')] })

    const todo = item(page, 'transition')
    await expect(todo.getByTestId('todo-item-title')).toHaveText('Post Restoration Transition Application')
    await expect(todo.getByTestId('todo-item-checkbox-text').locator('em')).toHaveText('Business Corporations Act')
    await expect(button(page)).toHaveText('Begin Application')
    await expect(button(page)).toBeDisabled()

    await todo.getByTestId('todo-item-checkbox').click()
    await button(page).click()
    await expect(page).toHaveURL(/transition\/BC1234567/)
  })

  test.describe('draft', () => {
    const draft = getFilingTask('changeOfRegistration')
    const firm = [{ key: 'legalType', value: 'SP' }]

    test('is resumed in its app', async ({ page }) => {
      await mockFilingApp(page, /BC1234567\/change\//)
      await setupDashboard(page, { businessOverrides: firm, tasks: [draft] })

      await expect(item(page, 'changeOfRegistration').getByTestId('todo-item-title'))
        .toHaveText('Change to BC Sole Proprietorship Registration')
      await expect(status(page)).toHaveText('DRAFT')
      await expect(toggle(page)).not.toBeAttached()
      await expect(button(page)).toHaveText('Resume')

      await button(page).click()
      await expect(page).toHaveURL(new RegExp(`BC1234567/change/\\?.*change-id=${FILING_ID}`))
    })

    test('is deleted after confirming', async ({ page }) => {
      await mockFilingChange(page, 'DELETE')
      await setupDashboard(page, { businessOverrides: firm, tasks: [draft] })

      await pickMenuItem(page, 'delete', 'Delete draft')
      const modal = page.getByTestId('deleteDraft-modal')
      await expect(modal).toContainText('Delete Draft')
      await expect(modal.getByTestId('deleteDraft-modal-description')).toHaveText(
        'This action will permanently delete the application and all associated information. '
        + 'You will need to start a new application to complete the Change of Registration.'
      )
      await expect(modal.getByTestId('deleteDraft-modal-cancel-btn')).toHaveText('Go Back')

      const deleted = page.waitForRequest(request => isFilingRequest(request, 'DELETE'))
      const reloaded = page.waitForRequest(request => request.url().endsWith(`${DEFAULT_IDENTIFIER}/tasks`))
      await modal.getByTestId('deleteDraft-modal-confirm-btn').click()
      await deleted
      await reloaded
      await expect(modal).not.toBeAttached()
    })

    test('stays, with an error, when the delete fails', async ({ page }) => {
      await mockFilingChange(page, 'DELETE', 500)
      await setupDashboard(page, { businessOverrides: firm, tasks: [draft] })

      await pickMenuItem(page, 'delete', 'Delete draft')
      await page.getByTestId('deleteDraft-modal-confirm-btn').click()

      await expect(page.getByTestId('deleteDraft-modal-error')).toHaveText(
        'We were unable to delete your filing. Try again.'
      )
      await page.getByTestId('deleteDraft-modal-cancel-btn').click()
      await expect(page.getByTestId('deleteDraft-modal')).not.toBeAttached()
      await expect(title(page)).toHaveText('To Do (1)')
    })

    test('a voluntary dissolution names itself in the delete item', async ({ page }) => {
      await setupDashboard(page, {
        businessOverrides: company(),
        tasks: [getFilingTask('dissolution', {}, { dissolutionType: 'voluntary' })]
      })

      await expect(item(page, 'dissolution').getByTestId('todo-item-title')).toHaveText('Voluntary Dissolution')
      await pickMenuItem(page, 'delete', 'Delete Voluntary Dissolution')
      await expect(page.getByTestId('deleteDraft-modal-description')).toContainText(
        'to complete the Voluntary Dissolution.'
      )
    })

    test('a filing with no name is titled by its type in words', async ({ page }) => {
      await setupDashboard(page, {
        businessOverrides: company(),
        tasks: [getFilingTask('dissolution', {}, { dissolutionType: 'voluntaryLiquidation' })]
      })

      await expect(item(page, 'dissolution').getByTestId('todo-item-title')).toHaveText('Dissolution')
    })

    test('with a payment status the pay api has no description for is a plain draft', async ({ page }) => {
      await setupDashboard(page, {
        businessOverrides: company(),
        tasks: [getFilingTask('changeOfAddress', { paymentStatusCode: 'APPROVED' })]
      })

      await expect(status(page)).toHaveText('DRAFT')
      await expect(toggle(page)).not.toBeAttached()
    })

    test('with a payment problem shows the pay api description', async ({ page }) => {
      await setupDashboard(page, {
        businessOverrides: company(),
        payErrors: {
          BCOL_ACCOUNT_CLOSED: {
            detail: '<p>Your BC Online account is closed. <a href="https://example.com">Contact us</a>.</p>',
            title: 'BC Online Account Closed',
            type: 'BCOL_ACCOUNT_CLOSED'
          }
        },
        tasks: [getFilingTask('changeOfAddress', { paymentStatusCode: 'BCOL_ACCOUNT_CLOSED' })]
      })

      await expect(status(page)).toHaveText('PAYMENT INCOMPLETE')
      await toggle(page).click()
      const details = page.getByTestId('todo-expansion-paymentIncomplete')
      await expect(details).toContainText('Payment Incomplete - BC Online Account Closed')
      await expect(details.getByRole('link', { name: 'Contact us' })).toBeVisible()
    })

    test('a correction shows its detail comment', async ({ page }) => {
      await setupDashboard(page, {
        accountType: 'STAFF',
        businessOverrides: company(),
        tasks: [getFilingTask(
          'correction',
          { correctedFilingType: 'changeOfAddress', priority: true },
          { comment: 'Fix the delivery address', correctedFilingId: 123 }
        )]
      })

      await expect(item(page, 'correction').getByTestId('todo-item-title'))
        .toHaveText('Priority Correction - Address Change')
      await toggle(page).click()
      const details = page.getByTestId('todo-expansion-correction')
      await expect(details).toContainText('This filing is in review and has been saved as a draft.')
      await expect(details).toContainText('Fix the delivery address')
    })

    test('a migrated court order is resumed in the corps app', async ({ page }) => {
      await mockFilingApp(page, /court-order\/BC1234567/)
      await setupDashboard(page, {
        accountType: 'STAFF',
        businessOverrides: [{ key: 'legalType', value: 'BC' }],
        flags: { 'enable-new-feature': 'migrated-court-order' },
        tasks: [getFilingTask('courtOrder')]
      })

      await expect(button(page)).toHaveText('Resume')
      await button(page).click()
      await expect(page).toHaveURL(new RegExp(`court-order/BC1234567/${FILING_ID}`))
    })

    test('a court order that is not migrated can only be deleted', async ({ page }) => {
      await setupDashboard(page, { accountType: 'STAFF', tasks: [getFilingTask('courtOrder')] })

      await expect(button(page)).toHaveText('Delete draft')
      await expect(page.getByTestId('todo-item-menu-btn')).not.toBeAttached()
    })
  })

  test.describe('pending payment', () => {
    const pending = (overrides: Record<string, unknown> = {}) => getFilingTask('changeOfAddress', {
      paymentStatusCode: 'CREATED', paymentToken: '4321', status: 'PENDING', ...overrides
    })

    test('is resumed on the payment page, returning to the dashboard', async ({ page }) => {
      await mockFilingApp(page, /makepayment\/4321\//)
      await setupDashboard(page, { businessOverrides: company(), tasks: [pending()] })

      await expect(item(page, 'changeOfAddress').getByTestId('todo-item-title')).toHaveText('File Address Change')
      await expect(status(page)).toHaveText(/PENDING\s*PAYMENT INCOMPLETE/)
      await toggle(page).click()
      await expect(page.getByTestId('todo-expansion-paymentPending')).toContainText(
        'This Address Change is pending payment. The payment may still be in progress or may have been interrupted.'
      )

      await expect(button(page)).toHaveText('Resume Payment')
      await button(page).click()
      await expect(page).toHaveURL(new RegExp(`makepayment/4321/.*${DEFAULT_IDENTIFIER}.*filing_id%3D${FILING_ID}`))
    })

    test('is cancelled after confirming', async ({ page }) => {
      await mockFilingChange(page, 'PATCH')
      await setupDashboard(page, { businessOverrides: company(), tasks: [pending()] })

      await pickMenuItem(page, 'cancelPayment', 'Cancel Payment')
      const modal = page.getByTestId('cancelPayment-modal')
      await expect(modal).toContainText('Cancel Payment?')
      await expect(modal.getByTestId('cancelPayment-modal-description'))
        .toHaveText('Cancel payment for your Address Change?')
      await expect(modal.getByTestId('cancelPayment-modal-cancel-btn')).toHaveText("Don't Cancel")

      const cancelled = page.waitForRequest(request => isFilingRequest(request, 'PATCH'))
      await modal.getByTestId('cancelPayment-modal-confirm-btn').click()
      await cancelled
      await expect(modal).not.toBeAttached()
    })

    test('shows an error when the cancel fails', async ({ page }) => {
      await mockFilingChange(page, 'PATCH', 500)
      await setupDashboard(page, { businessOverrides: company(), tasks: [pending()] })

      await pickMenuItem(page, 'cancelPayment', 'Cancel Payment')
      await page.getByTestId('cancelPayment-modal-confirm-btn').click()

      await expect(page.getByTestId('cancelPayment-modal-error'))
        .toHaveText('We were unable to cancel your payment. Try again.')
    })

    test('by online banking explains how to pay, with the account number', async ({ page }) => {
      await page.route(url => /\/accounts\/\d+$/.test(url.pathname), async (route) => {
        await route.fulfill({ json: { cfsAccount: { cfsAccountNumber: '998877' } } })
      })
      await setupDashboard(page, {
        businessOverrides: company(),
        tasks: [pending({ paymentMethod: 'ONLINE_BANKING' })]
      })

      await expect(status(page)).toHaveText(/PENDING\s*ONLINE BANKING PAYMENT PENDING/)
      await expect(button(page)).toHaveText('Change Payment Type')
      await toggle(page).click()
      const details = page.getByTestId('todo-expansion-onlineBanking')
      await expect(details).toContainText('Online Banking Payment Pending')
      await expect(details).toContainText('This Address Change is pending payment and/or processing at your bank.')
      await expect(details.getByTestId('todo-expansion-cfs-account')).toHaveText('998877')
      await expect(details.locator('strong', { hasText: 'use a credit card to pay' })).toBeVisible()
    })

    test('that failed is retried', async ({ page }) => {
      await mockFilingApp(page, /makepayment\/4321\//)
      await setupDashboard(page, { businessOverrides: company(), tasks: [pending({ status: 'ERROR' })] })

      await expect(status(page)).toHaveText(/PENDING\s*PAYMENT INCOMPLETE/)
      await toggle(page).click()
      await expect(page.getByTestId('todo-expansion-paymentUnsuccessful')).toContainText('Payment Unsuccessful')
      await expect(page.getByTestId('todo-item-menu-btn')).not.toBeAttached()

      await expect(button(page)).toHaveText('Retry Payment')
      await button(page).click()
      await expect(page).toHaveURL(/makepayment\/4321\//)
    })
  })

  test.describe('affiliation requests', () => {
    const request = (id: number, name: string, additionalMessage = ''): AffiliationInvitation =>
      ({ additionalMessage, fromOrg: { id, name }, id, status: 'PENDING', type: 'REQUEST' })
    const requests = [request(11, 'First Account', 'Please let us in'), request(12, 'Second Account')]

    const isAnswer = (req: Request, id: number, answer: string) => req.method() === 'PATCH'
      && req.url().endsWith(`/affiliationInvitations/${id}/authorization/${answer}`)

    test('are listed first, with what authorizing allows', async ({ page }) => {
      await setupDashboard(page, { affiliationRequests: requests, tasks: [getFilingTask('changeOfAddress')] })

      await expect(title(page)).toHaveText('To Do (3)')
      await expect(items(page).nth(0)).toContainText('Request for authorization to manage this business')
      await expect(items(page).nth(0)).toContainText('From: First Account')
      await expect(items(page).nth(1)).toContainText('From: Second Account')

      await items(page).nth(0).getByTestId('todo-item-toggle').click()
      const details = page.getByTestId('todo-expansion-affiliation')
      await expect(details).toContainText(
        'The following account is requesting authorization to manage Registries activities for '
        + `${DEFAULT_BUSINESS_NAME}:`
      )
      await expect(details.getByRole('listitem')).toHaveCount(5)
      await expect(details.getByTestId('todo-expansion-affiliation-message')).toHaveText('Please let us in')

      // one row open at a time
      await items(page).nth(1).getByTestId('todo-item-toggle').click()
      await expect(page.getByTestId('todo-expansion-affiliation')).toHaveCount(1)
      await expect(page.getByTestId('todo-expansion-affiliation-message')).not.toBeAttached()
    })

    for (const [testId, answer] of [['authorize-btn', 'accept'], ['refuse-btn', 'refuse']] as const) {
      test(`${answer}: the request is answered and leaves the list`, async ({ page }) => {
        let pendingRequests = requests
        await setupDashboard(page, { tasks: [] })
        await page.route('**/affiliationInvitations?*', async (route) => {
          await route.fulfill({ json: { affiliationInvitations: pendingRequests } })
        })
        await page.route('**/affiliationInvitations/11/authorization/*', async (route) => {
          pendingRequests = [requests[1]!]
          await route.fulfill({ json: { ...requests[0], status: 'ACCEPTED' } })
        })
        await page.reload()
        await expect(title(page)).toHaveText('To Do (2)')

        const answered = page.waitForRequest(req => isAnswer(req, 11, answer))
        await items(page).nth(0).getByTestId(`todo-item-${testId}`).click()
        await answered

        await expect(title(page)).toHaveText('To Do (1)')
        await expect(items(page).nth(0)).toContainText('From: Second Account')
      })
    }

    test('an answer that fails says so', async ({ page }) => {
      await setupDashboard(page, { affiliationRequests: requests })
      await page.route('**/affiliationInvitations/11/authorization/*', async (route) => {
        await route.fulfill({ json: {}, status: 500 })
      })

      await items(page).nth(0).getByTestId('todo-item-authorize-btn').click()

      await expect(page.getByRole('dialog')).toContainText('Error updating affiliation invitation.')
      await expect(title(page)).toHaveText('To Do (2)')
    })

    test('a failed load says so and leaves the rest of the list', async ({ page }) => {
      await setupDashboard(page, { navigate: false, tasks: [getFilingTask('changeOfAddress')] })
      await page.route('**/affiliationInvitations?*', async (route) => {
        await route.fulfill({ json: {}, status: 500 })
      })
      await page.goto(`./en-CA/${DEFAULT_IDENTIFIER}`)

      await expect(page.getByRole('dialog')).toContainText('Error fetching affiliation invitation.')
      await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click()
      await expect(title(page)).toHaveText('To Do (1)')
    })
  })

  test.describe('legal obligations', () => {
    const application = [ledgerItem('incorporationApplication')]

    test('shown to a new company with nothing to do, until dismissed', async ({ page }) => {
      await setupDashboard(page, { businessOverrides: company(), ledgerItems: application })

      const notice = page.getByTestId('legal-obligations')
      await expect(notice.getByTestId('legal-obligations-statement')).toHaveText(
        'Legal Obligations: You are required by the Business Corporations Act to keep the information about your '
        + 'corporation up to date with the Registrar: For example, you must file annual reports, director changes '
        + 'and address changes.'
      )
      await expect(notice.getByTestId('legal-obligations-details')).not.toBeAttached()

      await notice.getByTestId('legal-obligations-toggle').click()
      await expect(notice.getByRole('listitem')).toHaveCount(3)
      await expect(notice.getByRole('listitem').first()).toContainText('Annual Reports - file an annual report')
      await expect(notice.getByTestId('legal-obligations-link'))
        .toHaveAttribute('href', /incorporated-companies#manage/)
      await expect(notice.getByTestId('legal-obligations-toggle')).toHaveText('Read less')

      await notice.getByTestId('legal-obligations-dismiss').click()
      await expect(notice).not.toBeAttached()
      await expect(page.getByTestId('todo-list-empty')).toBeVisible()
    })

    test('a firm has its own wording', async ({ page }) => {
      await setupDashboard(page, {
        businessOverrides: [...company(), { key: 'legalType', value: 'SP' }],
        ledgerItems: application
      })

      const notice = page.getByTestId('legal-obligations')
      await expect(notice).toContainText('Obligations: You are required by the Partnership Act')
      await notice.getByTestId('legal-obligations-toggle').click()
      await expect(notice.getByRole('listitem')).toHaveCount(6)
    })

    const notShown: Array<[string, DashboardSetup]> = [
      ['there is something to do', { ledgerItems: application, tasks: [getFilingTask('changeOfAddress')] }],
      ['the business has made other filings', { ledgerItems: [...application, ledgerItem('changeOfAddress')] }],
      ['the legal type has no notice', {
        businessOverrides: [{ key: 'legalType', value: 'CP' }],
        ledgerItems: application
      }]
    ]
    for (const [name, setup] of notShown) {
      test(`not shown when ${name}`, async ({ page }) => {
        await setupDashboard(page, { businessOverrides: company(), ...setup })

        await expect(page.getByTestId('ledger-history-title')).toContainText(/\(\d\)/)
        await expect(page.getByTestId('legal-obligations')).not.toBeAttached()
      })
    }
  })
})

test.describe('To Do list of a temp registration', () => {
  test('an untouched draft with a name request starts from it', async ({ page }) => {
    await mockFilingApp(page, /incorporation-define-company/)
    await setupTempDashboard(page, { filingData: { nameRequest: { nrNumber: 'NR 6452242' } } })

    await expect(title(page)).toHaveText('To Do (1)')
    const todo = item(page, 'incorporationApplication')
    await expect(todo.getByTestId('todo-item-title')).toHaveText('Incorporation Application')
    await expect(status(page)).toHaveText(/Name Request APPROVED - Expire/)

    await toggle(page).click()
    const details = page.getByTestId('todo-expansion-nameRequest')
    await expect(details.getByTestId('todo-expansion-nr-entity-type')).toContainText('BC Benefit Company')
    await expect(details.getByTestId('todo-expansion-nr-request-type')).toContainText('New Business')
    await expect(details.getByTestId('todo-expansion-nr-consent')).toContainText('Condition/Consent:')
    await expect(details.getByTestId('todo-expansion-nr-applicant')).toContainText('Name Request Applicant')

    await expect(button(page)).toHaveText('Incorporate using this NR')
    await button(page).click()
    await expect(page).toHaveURL(new RegExp(`incorporation-define-company\\?.*id=${TEMP_IDENTIFIER}`))
  })

  test('a started draft is resumed', async ({ page }) => {
    await setupTempDashboard(page)

    await expect(button(page)).toHaveText('Resume')
  })

  test('deleting the draft leaves for the list of businesses', async ({ page }) => {
    await mockFilingApp(page, /brd-stub/)
    await setupTempDashboard(page, { headerOverrides: { filingId: FILING_ID } })
    await mockFilingChange(page, 'DELETE', 200, TEMP_IDENTIFIER)

    await pickMenuItem(page, 'delete', 'Delete Incorporation Application')
    const deleted = page.waitForRequest(request => isFilingRequest(request, 'DELETE', TEMP_IDENTIFIER))
    await page.getByTestId('deleteDraft-modal-confirm-btn').click()
    await deleted

    await expect(page).not.toHaveURL(new RegExp(TEMP_IDENTIFIER))
  })

  test('a filed registration has no legal obligations notice', async ({ page }) => {
    await setupTempDashboard(page, { status: 'PAID' })

    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (1)')
    await expect(page.getByTestId('todo-list-empty')).toBeVisible()
    await expect(page.getByTestId('legal-obligations')).not.toBeAttached()
  })

  test('a draft notice of withdrawal on a filed registration is deleted in place', async ({ page }) => {
    await setupTempDashboard(page, { status: 'PAID', withdrawalStatus: 'DRAFT' })
    await mockFilingChange(page, 'DELETE', 200, TEMP_IDENTIFIER)

    await expect(title(page)).toHaveText('To Do (1)')
    await expect(item(page, 'noticeOfWithdrawal').getByTestId('todo-item-title')).toHaveText('Notice of Withdrawal')
    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (1)')
    await expect(button(page)).toHaveText('Delete draft')

    await button(page).click()
    const deleted = page.waitForRequest(request => isFilingRequest(request, 'DELETE', TEMP_IDENTIFIER))
    const reloaded = page.waitForResponse(`**/api/v2/businesses/${TEMP_IDENTIFIER}/filings`)
    await page.getByTestId('deleteDraft-modal-confirm-btn').click()
    await deleted
    await reloaded

    await expect(page).toHaveURL(new RegExp(TEMP_IDENTIFIER))
  })

  test('a filed notice of withdrawal is not a to-do', async ({ page }) => {
    await setupTempDashboard(page, { status: 'PAID', withdrawalStatus: 'PAID' })

    await expect(title(page)).toHaveText('To Do (0)')
    await expect(page.getByTestId('ledger-history-title')).toHaveText('History (2)')
  })

  test('a continuation authorization with changes requested shows the request', async ({ page }) => {
    await setupTempDashboard(page, {
      filingType: 'continuationIn',
      headerOverrides: { latestReviewComment: 'Add the certificate of status.', submitter: 'A Filer' },
      status: 'CHANGE_REQUESTED'
    })

    await expect(item(page, 'continuationIn').getByTestId('todo-item-title')).toHaveText('Continuation Authorization')
    await expect(status(page)).toContainText('CHANGE REQUESTED')
    await expect(status(page)).toContainText('Submitted by A Filer on')
    await expect(button(page)).toHaveText('Make Changes')

    await toggle(page).click()
    const details = page.getByTestId('todo-expansion-changeRequested')
    await expect(details)
      .toContainText('Please make the following updates to your continuation authorization document.')
    await expect(details.getByTestId('todo-expansion-review-comment')).toHaveText('Add the certificate of status.')
  })

  test('an approved continuation authorization is resumed', async ({ page }) => {
    await setupTempDashboard(page, { filingType: 'continuationIn', status: 'APPROVED' })

    await expect(status(page)).toContainText('Continuation Authorization APPROVED')
    await expect(button(page)).toHaveText('Resume')
  })
})
