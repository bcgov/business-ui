import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { getBusinessAddressesMock, getCommentsMock, getPermissionsMock } from '#test-mocks'
import type { BusinessOverride } from '#test-mocks'
import {
  allowedActions, businessUrl, getBusinessOfficeMock, mockFilingApp, mockFilingPost, setupDashboard,
  waitForFilingPost, withoutPermissions
} from '../test-utils'

const staffPermissions = getPermissionsMock().authorizedPermissions

/** The business's allowed actions: the filings it may file now, plus any other allowed action. */
const voluntaryDissolution: ActionFiling = { name: 'dissolution', type: 'voluntary' }
const goodStanding: BusinessOverride = { key: 'goodStanding', value: true }

const link = (page: Page, name: string) => page.getByTestId(`tombstone-${name}`)
const menuItem = (page: Page, name: string) => page.getByTestId(`tombstone-menu-${name}`)

async function openMenu(page: Page) {
  await link(page, 'more-actions-btn').click()
  await expect(page.getByRole('menu')).toBeVisible()
}

test.describe('Tombstone links', () => {
  test('active business: business information, summary and more actions; no COLIN link', async ({ page }) => {
    await setupDashboard(page)

    await expect(link(page, 'business-info-btn')).toHaveText('View and Change Business Information')
    await expect(link(page, 'summary-btn')).toHaveText('Business Summary')
    await expect(link(page, 'more-actions-btn')).toHaveText('More Actions')
    await expect(link(page, 'colin-link')).not.toBeAttached()
  })

  test('a business managed in COLIN only links to Corporate Online', async ({ page }) => {
    await setupDashboard(page, { flags: { 'businesses-to-manage-in-colin': 'BC1234567' } })

    await expect(link(page, 'colin-link')).toHaveText('Manage this business in Corporate Online')
    await expect(link(page, 'colin-link')).toHaveAttribute('href', 'https://www.corporateonline.gov.bc.ca/')
    await link(page, 'colin-link').hover()
    await expect(page.getByRole('tooltip')).toContainText('BC Limited Companies are managed in Corporate Online.')
    for (const name of ['comments-btn', 'business-info-btn', 'summary-btn', 'more-actions-btn']) {
      await expect(link(page, name)).not.toBeAttached()
    }
  })

  test('historical business: no business information, the menu only offers view access', async ({ page }) => {
    await setupDashboard(page, {
      allowable: [],
      businessOverrides: [
        { key: 'state', value: 'HISTORICAL' },
        // @ts-expect-error the override type does not cover nested objects
        { key: 'amalgamatedInto', value: { amalgamationDate: '2026-08-13T07:00:00+00:00', identifier: 'BC7654321' } }
      ],
      flags: { 'enable-view-access': true }
    })

    await expect(link(page, 'summary-btn')).toBeVisible()
    await expect(link(page, 'business-info-btn')).not.toBeAttached()
    await openMenu(page)
    await expect(page.getByRole('menuitem')).toHaveText(['View Access'])
  })

  test.describe('View and Change Business Information', () => {
    test('disabled when the business may not change its information', async ({ page }) => {
      await setupDashboard(page)

      await expect(link(page, 'business-info-btn')).toBeDisabled()
    })

    for (const [legalType, filing, path] of [
      ['BEN', 'alteration', /BC1234567\/alteration\?/],
      ['CP', 'specialResolution', /BC1234567\/special-resolution\?/],
      ['SP', 'changeOfRegistration', /BC1234567\/change\?/]
    ] as const) {
      test(`${legalType} goes to its ${filing}`, async ({ page }) => {
        await mockFilingApp(page, path)
        await setupDashboard(page, {
          businessOverrides: [{ key: 'legalType', value: legalType }, allowedActions([{ name: filing }])],
          flags: { 'special-resolution-ui-enabled': true }
        })

        await link(page, 'business-info-btn').click()

        await expect(page).toHaveURL(path)
      })
    }
  })

  test.describe('Business Summary', () => {
    test('downloads the summary pdf', async ({ page }) => {
      await setupDashboard(page)
      await page.route(`${businessUrl()}/documents/summary`, async (route) => {
        await route.fulfill({ body: 'summary', contentType: 'application/pdf' })
      })

      const download = page.waitForEvent('download')
      await link(page, 'summary-btn').click()

      expect((await download).suggestedFilename()).toMatch(/^BC1234567 Summary - \d{4}-\d{2}-\d{2}\.pdf$/)
    })

    test('shows the download error when the summary cannot be fetched', async ({ page }) => {
      await setupDashboard(page)
      await page.route(`${businessUrl()}/documents/summary`, async (route) => {
        await route.fulfill({ json: { message: 'failed' }, status: 500 })
      })

      await link(page, 'summary-btn').click()

      await expect(page.getByRole('dialog')).toContainText('Unable to Download Documents')
    })

    test('disabled, with the coming soon tooltip, when not enabled for the legal type', async ({ page }) => {
      await setupDashboard(page, { flags: { 'enabled-business-summary-entities': 'SP' } })

      await expect(link(page, 'summary-btn')).toBeDisabled()
      await link(page, 'summary').hover()
      await expect(page.getByRole('tooltip')).toContainText('Business Summaries are coming soon.')
    })

    test('hidden when the legal type is not supported', async ({ page }) => {
      await setupDashboard(page, { flags: { 'supported-business-summary-entities': 'SP' } })

      await expect(link(page, 'business-info-btn')).toBeVisible()
      await expect(link(page, 'summary-btn')).not.toBeAttached()
    })
  })

  test.describe('Staff comments', () => {
    test('staff see the count, and a saved comment is listed first without a refetch', async ({ page }) => {
      const saved = { comment: 'Test comment', submitterDisplayName: 'Staff', timestamp: new Date().toISOString() }
      let fetches = 0
      await setupDashboard(page, { navigate: false })
      await page.route(`${businessUrl()}/comments`, async (route) => {
        await route.fulfill(route.request().method() === 'POST'
          ? { json: { comment: saved } }
          : { json: getCommentsMock() })
        fetches += route.request().method() === 'POST' ? 0 : 1
      })
      await page.goto('./en-CA/BC1234567')

      await expect(link(page, 'comments-btn')).toHaveText('Comment (1)')
      await link(page, 'comments-btn').click()
      await expect(page.getByTestId('comment-modal')).toBeVisible()
      await expect(page.getByTestId('comment-list')).toContainText('Testing')
      await expect(page.getByTestId('comment-modal').getByRole('button', { name: /^(Cancel|Save)$/ }))
        .toHaveText(['Cancel', 'Save'])

      await page.getByTestId('comment-textarea').fill('Test comment')
      const post = page.waitForRequest(request =>
        request.method() === 'POST' && request.url().endsWith('/businesses/BC1234567/comments'))
      await page.getByTestId('comment-save-btn').click()

      expect((await post).postDataJSON()).toEqual({ comment: { businessId: 'BC1234567', comment: 'Test comment' } })
      await expect(page.getByTestId('comment-modal')).not.toBeAttached()
      await expect(link(page, 'comments-btn')).toHaveText('Comments (2)')
      await link(page, 'comments-btn').click()
      await expect(page.getByTestId('comment-list').getByRole('listitem').first()).toContainText('Test comment')
      expect(fetches).toBe(1)
    })

    test('an empty comment is not saved, the text stops at the limit, and X closes the panel', async ({ page }) => {
      const posts: string[] = []
      page.on('request', (request) => {
        if (request.method() === 'POST' && request.url().endsWith('/businesses/BC1234567/comments')) {
          posts.push(request.url())
        }
      })
      await setupDashboard(page)
      await link(page, 'comments-btn').click()
      const panel = page.getByTestId('comment-modal')

      await page.getByTestId('comment-save-btn').click()
      await expect(panel).toContainText('Enter a comment.')

      await expect(panel).toBeVisible()
      expect(posts).toEqual([])

      // the text box stops at the limit
      await page.getByTestId('comment-textarea').fill('a'.repeat(2002))
      await expect(panel).not.toContainText('Enter a comment.')
      await expect(page.getByTestId('comment-textarea')).toHaveValue('a'.repeat(2000))
      await expect(panel).toContainText('2000 / 2000')

      await panel.getByRole('button', { name: 'Close' }).click()
      await expect(panel).not.toBeAttached()
    })

    test('no button, and no comments request, without STAFF_COMMENTS', async ({ page }) => {
      const commentRequests: string[] = []
      page.on('request', (request) => {
        if (request.url().endsWith('/businesses/BC1234567/comments')) {
          commentRequests.push(request.url())
        }
      })

      await setupDashboard(page, { permissions: withoutPermissions('STAFF_COMMENTS') })

      await expect(link(page, 'business-info-btn')).toBeVisible()
      await expect(link(page, 'comments-btn')).not.toBeAttached()
      expect(commentRequests).toEqual([])
    })
  })
})

test.describe('Tombstone More Actions', () => {
  test('Digital Business Cards goes to the digital credentials page', async ({ page }) => {
    await mockFilingApp(page, /BC1234567\/digital-credentials\//)
    await setupDashboard(page, {
      businessOverrides: [{ key: 'legalType', value: 'SP' }, allowedActions([], { digitalBusinessCard: true })]
    })

    await openMenu(page)
    await expect(menuItem(page, 'digitalCredentials')).toHaveText('Digital Business Cards')
    await menuItem(page, 'digitalCredentials').click()

    await expect(page).toHaveURL(/BC1234567\/digital-credentials\//)
  })

  test('no Digital Business Cards when the business has none', async ({ page }) => {
    await setupDashboard(page, { flags: { 'enable-view-access': true } })

    await openMenu(page)
    await expect(menuItem(page, 'digitalCredentials')).not.toBeAttached()
  })

  for (const { filing, label, name, path } of [
    {
      filing: { name: 'consentContinuationOut' },
      label: 'Consent to Continue Out',
      name: 'consentContinuationOut',
      path: /BC1234567\/consent-continuation-out\?.*filingId=0/
    },
    {
      filing: { name: 'consentAmalgamationOut' },
      label: 'Consent to Amalgamate Out',
      name: 'consentAmalgamationOut',
      path: /BC1234567\/consent-amalgamation-out\?.*filingId=0/
    },
    {
      filing: { name: 'agmExtension' },
      label: 'Request AGM Extension',
      name: 'agmExtension',
      path: /BC1234567\/agm-extension\?.*filingId=0/
    },
    {
      filing: { name: 'agmLocationChange' },
      label: 'Request AGM Location Change',
      name: 'agmLocationChange',
      path: /BC1234567\/agm-location-chg\?.*filingId=0/
    },
    {
      filing: { name: 'dissolution', type: 'delay' },
      label: 'Delay Dissolution',
      name: 'delayDissolution',
      path: /dissolution\/BC1234567\/delay\?/
    }
  ]) {
    test(`"${label}" goes to its filing`, async ({ page }) => {
      await mockFilingApp(page, path)
      await setupDashboard(page, { businessOverrides: [allowedActions([filing])] })

      await openMenu(page)
      await expect(menuItem(page, name)).toHaveText(label)
      await menuItem(page, name).click()

      await expect(page).toHaveURL(path)
    })
  }

  test('Request AGM Location Change goes to the corps app when migrated', async ({ page }) => {
    const path = /agm-location-change\/BC1234567\?/
    await mockFilingApp(page, path)
    await setupDashboard(page, {
      businessOverrides: [allowedActions([{ name: 'agmLocationChange' }])],
      flags: { 'enable-new-feature': 'migrated-agm-location-change' }
    })

    await openMenu(page)
    await menuItem(page, 'agmLocationChange').click()

    await expect(page).toHaveURL(path)
  })

  test('Request AGM Extension goes to the corps app when migrated', async ({ page }) => {
    const path = /agm-extension\/BC1234567\?/
    await mockFilingApp(page, path)
    await setupDashboard(page, {
      businessOverrides: [allowedActions([{ name: 'agmExtension' }])],
      flags: { 'enable-new-feature': 'migrated-agm-extension' }
    })

    await openMenu(page)
    await menuItem(page, 'agmExtension').click()

    await expect(page).toHaveURL(path)
  })

  test('a filing the business cannot file now is disabled, the AGM ones say why', async ({ page }) => {
    await setupDashboard(page, {
      allowable: [{ name: 'agmExtension' }],
      businessOverrides: [allowedActions([])]
    })

    await openMenu(page)
    await expect(page.getByRole('menuitem', { name: 'Request AGM Extension' })).toHaveAttribute('aria-disabled', 'true')
    await menuItem(page, 'agmExtension').hover()
    await expect(page.getByRole('tooltip'))
      .toContainText('The business must be in good standing to request an AGM extension.')
  })

  test.describe('Dissolve this Business', () => {
    for (const { addresses, legalType, office, path, title } of [
      {
        addresses: getBusinessAddressesMock(),
        legalType: 'BEN',
        office: 'registeredOffice',
        path: /dissolution-define-dissolution\?/,
        title: 'Voluntary Dissolution'
      },
      {
        addresses: getBusinessOfficeMock(),
        legalType: 'SP',
        office: 'businessOffice',
        path: /\/define-dissolution\?/,
        title: 'Dissolution'
      }
    ] as const) {
      test(`${legalType}: confirm saves a draft with the ${office}, then opens the dissolution`, async ({ page }) => {
        await mockFilingApp(page, path)
        await setupDashboard(page, {
          addresses,
          businessOverrides: [{ key: 'legalType', value: legalType }, allowedActions([voluntaryDissolution])]
        })
        await mockFilingPost(page, { draft: true })

        await openMenu(page)
        await expect(menuItem(page, 'voluntaryDissolution')).toHaveText('Dissolve this Business')
        await menuItem(page, 'voluntaryDissolution').click()
        await expect(page.getByTestId('dissolution-modal-icon')).toBeVisible()
        await expect(page.getByTestId('dissolution-modal-title')).toHaveText(title)
        await expect(page.getByTestId('dissolution-modal-description')).toContainText('TEST DASHBOARD LTD.')

        const post = waitForFilingPost(page, { draft: true })
        await page.getByTestId('dissolution-modal-confirm-btn').click()

        expect((await post).postDataJSON().filing.dissolution).toEqual({
          custodialOffice: addresses[office],
          dissolutionType: 'voluntary'
        })
        await expect(page).toHaveURL(path)
      })
    }

    test('a failed draft shows an error and stays on the dashboard', async ({ page }) => {
      await setupDashboard(page, { businessOverrides: [allowedActions([voluntaryDissolution])] })
      await mockFilingPost(page, { draft: true, status: 500 })

      await openMenu(page)
      await menuItem(page, 'voluntaryDissolution').click()
      await page.getByTestId('dissolution-modal-confirm-btn').click()

      await expect(page.getByTestId('dissolution-modal-error'))
        .toHaveText('The dissolution could not be started. Try again.')
      await expect(page.getByTestId('business-dashboard')).toBeVisible()
    })

    test('not in good standing: explains why, with the contact details', async ({ page }) => {
      await setupDashboard(page, {
        businessOverrides: [{ key: 'goodStanding', value: false }, allowedActions([voluntaryDissolution])],
        permissions: withoutPermissions('OVERRIDE_NIGS')
      })

      await openMenu(page)
      await menuItem(page, 'voluntaryDissolution').click()

      await expect(page.getByTestId('dissolution-modal-title')).toHaveText('Business is not in good standing')
      await expect(page.getByTestId('business-help-contact')).toBeVisible()
      await expect(page.getByTestId('dissolution-modal-confirm-btn')).not.toBeAttached()
      await page.getByTestId('dissolution-modal-ok-btn').click()
      await expect(page.getByTestId('dissolution-modal')).not.toBeAttached()
    })
  })

  test('Amalgamate warns first, then goes to the amalgamation selection', async ({ page }) => {
    const path = /BC1234567\/amalgamation-selection\?/
    await mockFilingApp(page, path)
    await setupDashboard(page, { businessOverrides: [allowedActions([{ name: 'amalgamationApplication' }])] })

    await openMenu(page)
    await expect(menuItem(page, 'amalgamation')).toHaveText('Amalgamate')
    await menuItem(page, 'amalgamation').click()
    await expect(page.getByTestId('amalgamation-modal-icon')).toBeVisible()
    await expect(page.getByTestId('amalgamation-modal-title')).toHaveText('Amalgamation')
    const description = page.getByTestId('amalgamation-modal-description')
    await expect(description)
      .toContainText('You are about to amalgamate TEST DASHBOARD LTD. with one or more companies')
    await expect(description.locator('strong')).toHaveText([
      'TEST DASHBOARD LTD.',
      'a new company will be created',
      'the amalgamating companies will become historical',
      'permanently ceasing'
    ])
    await expect(description.locator('em')).toHaveText('Business Corporations Act')
    await page.getByTestId('amalgamation-modal-continue-btn').click()

    await expect(page).toHaveURL(path)
  })

  test.describe('Annual Report Reminders', () => {
    const arReminderSetup = (permissions = [...staffPermissions, 'AR_REMINDER_OPT_OUT'], arReminder = true) => ({
      businessOverrides: [goodStanding, allowedActions([], { arReminder })],
      flags: { 'enable-annual-report-reminders': true },
      permissions
    })
    const arReminderUrl = `${businessUrl()}/ar-reminder`

    test('toggling saves immediately and swaps the email for the warning', async ({ page }) => {
      await setupDashboard(page, arReminderSetup())
      await page.route(arReminderUrl, async (route) => {
        await route.fulfill({ json: route.request().method() === 'PUT' ? {} : { arReminder: true } })
      })

      await openMenu(page)
      await expect(menuItem(page, 'arReminders')).toHaveText('Annual Report Reminders')
      await menuItem(page, 'arReminders').click()
      const modal = page.getByTestId('ar-reminders-modal')
      await expect(modal).toContainText('Annual Report Reminders')
      await expect(page.getByTestId('ar-reminders-email')).toContainText('fake.email@gov.bc.ca')

      const put = page.waitForRequest(request => request.method() === 'PUT' && request.url().endsWith('/ar-reminder'))
      await page.getByTestId('ar-reminders-switch').click()

      expect((await put).postDataJSON()).toEqual({ arReminder: false })
      await expect(page.getByTestId('ar-reminders-warning')).toBeVisible()
      await expect(page.getByTestId('ar-reminders-email')).not.toBeAttached()
      await page.getByTestId('ar-reminders-close-btn').click()
      await expect(modal).not.toBeAttached()
    })

    test('a failed save reverts the switch and shows the error', async ({ page }) => {
      await setupDashboard(page, arReminderSetup())
      await page.route(arReminderUrl, async (route) => {
        await route.fulfill(route.request().method() === 'PUT'
          ? { json: { message: 'failed' }, status: 500 }
          : { json: { arReminder: true } })
      })

      await openMenu(page)
      await menuItem(page, 'arReminders').click()
      await expect(page.getByTestId('ar-reminders-switch')).toHaveAttribute('aria-checked', 'true')
      await page.getByTestId('ar-reminders-switch').click()

      await expect(page.getByTestId('ar-reminders-save-error')).toHaveText('Unable to save your change')
      await expect(page.getByTestId('ar-reminders-switch')).toHaveAttribute('aria-checked', 'true')
    })

    test('hidden when the business does not allow it', async ({ page }) => {
      await setupDashboard(page, { ...arReminderSetup(undefined, false), flags: {
        'enable-annual-report-reminders': true,
        'enable-view-access': true
      } })

      await openMenu(page)
      await expect(menuItem(page, 'viewAccess')).toBeVisible()
      await expect(menuItem(page, 'arReminders')).not.toBeAttached()
    })

    test('hidden without AR_REMINDER_OPT_OUT', async ({ page }) => {
      await setupDashboard(page, { ...arReminderSetup(staffPermissions), flags: {
        'enable-annual-report-reminders': true,
        'enable-view-access': true
      } })

      await openMenu(page)
      await expect(menuItem(page, 'viewAccess')).toBeVisible()
      await expect(menuItem(page, 'arReminders')).not.toBeAttached()
    })
  })

  test('View Access goes to the business registry dashboard', async ({ page }) => {
    const path = /business\/BC1234567\/viewAccess\?/
    await mockFilingApp(page, path)
    await setupDashboard(page, { flags: { 'enable-view-access': true } })

    await openMenu(page)
    await expect(page.getByRole('menuitem').last()).toHaveText('View Access')
    await menuItem(page, 'viewAccess').click()

    await expect(page).toHaveURL(path)
  })
})
