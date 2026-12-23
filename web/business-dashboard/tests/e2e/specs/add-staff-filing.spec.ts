import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import {
  allowedActions, DEFAULT_BUSINESS_NAME, DRAFT_FILING_ID, mockFilingApp, mockFilingPost, setupDashboard,
  waitForFilingPost
} from '../test-utils'

const STAFF_FILINGS: ActionFiling[] = [
  { name: 'adminFreeze' },
  { name: 'courtOrder' },
  { name: 'dissolution', type: 'administrative' },
  { name: 'registrarsNotation' },
  { name: 'registrarsOrder' }
]

const item = (page: Page, id: string) => page.getByTestId(`staff-filing-${id}`)
const dialog = (page: Page) => page.getByRole('dialog')

async function openMenu(page: Page) {
  await page.getByTestId('add-staff-filing-btn').click()
  await expect(page.getByRole('menu')).toBeVisible()
}

async function expectEnabled(page: Page, ids: string[]) {
  for (const id of ids) {
    await expect(item(page, id)).toBeVisible()
    await expect(item(page, id)).not.toHaveAttribute('aria-disabled')
  }
}

async function expectAbsent(page: Page, ids: string[]) {
  for (const id of ids) {
    await expect(item(page, id)).not.toBeAttached()
  }
}

/** Opens a group's sub-menu and checks it lists the items. */
async function expectGroup(page: Page, group: string, ids: string[]) {
  await item(page, group).click()
  for (const id of ids) {
    await expect(item(page, id)).toBeVisible()
  }
}

const RECEIVER_ITEMS = ['appointReceiver', 'ceaseReceiver', 'amendReceiver', 'changeAddressReceiver']
const LIQUIDATOR_ITEMS = [
  'appointLiquidator', 'ceaseLiquidator', 'changeAddressLiquidator', 'intentToLiquidate', 'liquidationReport'
]

test.describe('Add Staff Filing menu', () => {
  test('not shown to a user without staff permissions', async ({ page }) => {
    await setupDashboard(page, { permissions: ['ADDRESS_CHANGE_FILING', 'ANNUAL_REPORT_FILING'] })

    await expect(page.getByTestId('ledger-history')).toHaveAttribute('aria-busy', 'false')
    await expect(page.getByTestId('add-staff-filing')).not.toBeAttached()
  })

  test('not shown for a business managed in COLIN', async ({ page }) => {
    await setupDashboard(page, { flags: { 'businesses-to-manage-in-colin': 'BC1234567' } })

    await expect(page.getByTestId('ledger-history')).toHaveAttribute('aria-busy', 'false')
    await expect(page.getByTestId('add-staff-filing')).not.toBeAttached()
  })

  test('active BEN company: staff filings plus the receiver and liquidator groups', async ({ page }) => {
    await setupDashboard(page, { businessOverrides: [{ key: 'legalType', value: 'BEN' }] })

    await openMenu(page)

    await expectEnabled(page, [
      'freezeUnfreeze', 'administrativeDissolution', 'registrarsNotation', 'registrarsOrder', 'courtOrder'
    ])
    await expect(item(page, 'freezeUnfreeze')).toHaveText('Freeze Business')
    await expectAbsent(page, ['recordConversion', 'restoration', 'putBackOn'])
    await expectGroup(page, 'receiverFilings', RECEIVER_ITEMS)
    await expectGroup(page, 'liquidatorFilings', LIQUIDATOR_ITEMS)
  })

  test('active sole proprietorship: record conversion, no receiver or liquidator groups', async ({ page }) => {
    await setupDashboard(page, {
      businessOverrides: [
        { key: 'legalType', value: 'SP' },
        allowedActions([...STAFF_FILINGS, { name: 'conversion' }])
      ]
    })

    await openMenu(page)

    await expectEnabled(page, [
      'freezeUnfreeze', 'administrativeDissolution', 'registrarsNotation', 'registrarsOrder', 'courtOrder',
      'recordConversion'
    ])
    await expectAbsent(page, ['restoration', 'putBackOn', 'receiverFilings', 'liquidatorFilings'])
  })

  test('historical company: restore and put back on, no freeze or dissolution', async ({ page }) => {
    await setupDashboard(page, {
      businessOverrides: [
        { key: 'state', value: 'HISTORICAL' },
        allowedActions([
          { name: 'courtOrder' },
          { name: 'putBackOn' },
          { name: 'registrarsNotation' },
          { name: 'registrarsOrder' },
          { name: 'restoration', type: 'fullRestoration' },
          { name: 'restoration', type: 'limitedRestoration' }
        ])
      ]
    })

    await openMenu(page)

    await expectEnabled(page, ['registrarsNotation', 'registrarsOrder', 'courtOrder', 'restoration', 'putBackOn'])
    await expectAbsent(page, ['freezeUnfreeze', 'administrativeDissolution', 'recordConversion'])
    await expectGroup(page, 'receiverFilings', RECEIVER_ITEMS)
    await expectGroup(page, 'liquidatorFilings', LIQUIDATOR_ITEMS)
  })

  test('a receiver filing opens in person-roles with its sub-type', async ({ page }) => {
    await mockFilingApp(page, /manage-receivers\/BC1234567\/appointReceiver/)
    await setupDashboard(page)

    await openMenu(page)
    await item(page, 'receiverFilings').click()
    await item(page, 'appointReceiver').click()

    await expect(page).toHaveURL(/manage-receivers\/BC1234567\/appointReceiver/)
  })

  test('an item the business cannot file now is disabled', async ({ page }) => {
    await setupDashboard(page, {
      allowable: STAFF_FILINGS,
      businessOverrides: [allowedActions(STAFF_FILINGS.filter(filing => filing.name !== 'courtOrder'))]
    })

    await openMenu(page)

    await expect(item(page, 'courtOrder')).toHaveAttribute('aria-disabled', 'true')
    await expect(item(page, 'registrarsOrder')).not.toHaveAttribute('aria-disabled')
  })

  test.describe('AGM Extension', () => {
    const AGM_EXTENSION: ActionFiling[] = [{ name: 'agmExtension' }]

    test('not listed until the feature is migrated', async ({ page }) => {
      await setupDashboard(page, { businessOverrides: [allowedActions([...STAFF_FILINGS, ...AGM_EXTENSION])] })

      await openMenu(page)

      await expectAbsent(page, ['staffAgmExtension'])
    })

    test('migrated: staff open the corps app, also for a legal type the public action is off for', async ({ page }) => {
      const path = /agm-extension\/BC1234567\?/
      await mockFilingApp(page, path)
      await setupDashboard(page, {
        businessOverrides: [allowedActions([...STAFF_FILINGS, ...AGM_EXTENSION])],
        flags: { 'enable-new-feature': 'migrated-agm-extension', 'supported-agm-extension-entities': 'BEN' }
      })

      await openMenu(page)
      await expect(item(page, 'staffAgmExtension')).toHaveText('AGM Extension')
      await item(page, 'staffAgmExtension').click()

      await expect(page).toHaveURL(path)
    })

    test('migrated: no menu for a user who holds only the client permission', async ({ page }) => {
      await setupDashboard(page, {
        businessOverrides: [allowedActions(AGM_EXTENSION)],
        flags: { 'enable-new-feature': 'migrated-agm-extension' },
        permissions: ['AGM_EXTENSION_FILING']
      })

      await expect(page.getByTestId('ledger-history')).toHaveAttribute('aria-busy', 'false')
      await expect(page.getByTestId('add-staff-filing')).not.toBeAttached()
    })

    test('migrated: disabled when the business cannot file it now', async ({ page }) => {
      await setupDashboard(page, {
        allowable: [...STAFF_FILINGS, ...AGM_EXTENSION],
        businessOverrides: [allowedActions(STAFF_FILINGS)],
        flags: { 'enable-new-feature': 'migrated-agm-extension' }
      })

      await openMenu(page)

      await expect(item(page, 'staffAgmExtension')).toHaveAttribute('aria-disabled', 'true')
    })
  })

  test.describe('More Actions duplicates', () => {
    test('no menu when delay of dissolution is all it would list', async ({ page }) => {
      await setupDashboard(page, { permissions: ['DELAY_DISSOLUTION_FILING'] })

      await expect(page.getByTestId('ledger-history')).toHaveAttribute('aria-busy', 'false')
      await expect(page.getByTestId('add-staff-filing')).not.toBeAttached()
    })

    test('left out beside up to two other items', async ({ page }) => {
      await setupDashboard(page, { permissions: ['COURT_ORDER_FILING', 'DELAY_DISSOLUTION_FILING'] })

      await openMenu(page)

      await expect(page.getByRole('menuitem')).toHaveText(['Add Court Order'])
    })
  })
})

test.describe('Freeze / unfreeze', () => {
  test('cancel closes the modal without filing', async ({ page }) => {
    await setupDashboard(page)
    let posted = false
    page.on('request', (request) => {
      posted ||= request.method() === 'POST' && request.url().includes('/filings')
    })

    await openMenu(page)
    await item(page, 'freezeUnfreeze').click()

    await expect(dialog(page)).toContainText('Freeze Business')
    await expect(page.getByTestId('freeze-modal')).toContainText('This filing will not appear in Filing History.')
    await expect(page.getByRole('dialog').locator('div').first()).toHaveCSS('background-color', 'rgb(0, 51, 102)')
    await expect(page.getByTestId('freeze-modal').getByRole('button')).toHaveText(['Cancel', 'File'])
    await page.getByTestId('freeze-cancel').click()

    await expect(dialog(page)).not.toBeAttached()
    expect(posted).toBe(false)
  })

  test('freezes an active business', async ({ page }) => {
    await setupDashboard(page)
    await mockFilingPost(page)

    await openMenu(page)
    await item(page, 'freezeUnfreeze').click()
    await expect(page.getByTestId('freeze-modal'))
      .toContainText(`You are about to freeze ${DEFAULT_BUSINESS_NAME}, BC1234567.`)
    const request = waitForFilingPost(page)
    await page.getByTestId('freeze-submit').click()

    const { filing } = (await request).postDataJSON()
    expect(filing.header.name).toBe('adminFreeze')
    expect(filing.adminFreeze).toEqual({ freeze: true })
    expect(filing.business).toMatchObject({ identifier: 'BC1234567', legalType: 'BC' })
    await expect(dialog(page)).not.toBeAttached()
  })

  test('unfreezes a frozen business', async ({ page }) => {
    await setupDashboard(page, { businessOverrides: [{ key: 'adminFreeze', value: true }] })
    await mockFilingPost(page)

    await openMenu(page)
    await expect(item(page, 'freezeUnfreeze')).toHaveText('Unfreeze Business')
    await item(page, 'freezeUnfreeze').click()
    await expect(dialog(page)).toContainText('Unfreeze Business')
    const request = waitForFilingPost(page)
    await page.getByTestId('freeze-submit').click()

    expect((await request).postDataJSON().filing.adminFreeze).toEqual({ freeze: false })
    await expect(dialog(page)).not.toBeAttached()
  })

  test('a failed filing keeps the modal open with an error', async ({ page }) => {
    await setupDashboard(page)
    await mockFilingPost(page, { status: 500 })

    await openMenu(page)
    await item(page, 'freezeUnfreeze').click()
    await page.getByTestId('freeze-submit').click()

    await expect(page.getByTestId('freeze-error')).toBeVisible()
    await expect(page.getByTestId('freeze-modal')).toBeVisible()
  })
})

test.describe('Staff filing form', () => {
  test('registrar\'s notation: fields, required notation, cancel', async ({ page }) => {
    await setupDashboard(page)

    await openMenu(page)
    await item(page, 'registrarsNotation').click()

    const modal = page.getByTestId('staff-filing-modal')
    await expect(dialog(page)).toContainText('Add Registrar\'s Notation')
    await expect(modal).toContainText('Enter a Registrar\'s Notation that will appear on the ledger for this entity')
    await expect(page.getByTestId('staff-filing-notation')).toBeVisible()
    await expect(page.getByTestId('staff-filing-court-order-number')).toBeVisible()
    await expect(page.getByTestId('staff-filing-plan-of-arrangement')).toBeVisible()
    await expect(modal.getByRole('button', { name: /^(Cancel|Save)$/ })).toHaveText(['Cancel', 'Save'])

    await page.getByTestId('staff-filing-submit').click()
    await expect(modal).toContainText('Enter a Registrar\'s Notation')

    await page.getByTestId('staff-filing-cancel').click()
    await expect(dialog(page)).not.toBeAttached()
  })

  test('a plan of arrangement needs the court order number', async ({ page }) => {
    await setupDashboard(page)

    await openMenu(page)
    await item(page, 'registrarsOrder').click()
    await page.getByTestId('staff-filing-notation').fill('An order')
    await page.getByTestId('staff-filing-plan-of-arrangement').click()
    await page.getByTestId('staff-filing-submit').click()

    await expect(page.getByTestId('staff-filing-modal')).toContainText('Court order number is required.')
  })

  test('files a registrar\'s order with its court order', async ({ page }) => {
    await setupDashboard(page)
    await mockFilingPost(page)

    await openMenu(page)
    await item(page, 'registrarsOrder').click()
    await page.getByTestId('staff-filing-notation').fill('An order')
    await page.getByTestId('staff-filing-court-order-number').fill('S-12345')
    await page.getByTestId('staff-filing-plan-of-arrangement').click()
    const request = waitForFilingPost(page)
    await page.getByTestId('staff-filing-submit').click()

    const { filing } = (await request).postDataJSON()
    expect(filing.header.name).toBe('registrarsOrder')
    expect(filing.registrarsOrder).toEqual({
      effectOfOrder: 'planOfArrangement',
      fileNumber: 'S-12345',
      orderDetails: 'An order'
    })
    await expect(dialog(page)).not.toBeAttached()
  })

  test('files an administrative dissolution', async ({ page }) => {
    await setupDashboard(page)
    await mockFilingPost(page)

    await openMenu(page)
    await item(page, 'administrativeDissolution').click()
    await expect(page.getByTestId('staff-filing-modal'))
      .toContainText(`You are about to dissolve ${DEFAULT_BUSINESS_NAME}, BC1234567.`)
    await page.getByTestId('staff-filing-notation').fill('Dissolved by the registrar')
    const request = waitForFilingPost(page)
    await page.getByTestId('staff-filing-submit').click()

    expect((await request).postDataJSON().filing.dissolution).toEqual({
      details: 'Dissolved by the registrar',
      dissolutionDate: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      dissolutionType: 'administrative'
    })
    await expect(dialog(page)).not.toBeAttached()
  })

  test('a failed filing keeps the modal and the input', async ({ page }) => {
    await setupDashboard(page)
    await mockFilingPost(page, { status: 500 })

    await openMenu(page)
    await item(page, 'registrarsNotation').click()
    const notation = page.getByTestId('staff-filing-notation')
    await notation.fill('A notation')
    await page.getByTestId('staff-filing-submit').click()

    await expect(page.getByTestId('staff-filing-error')).toBeVisible()
    await expect(notation).toHaveValue('A notation')
  })
})

test.describe('Court order', () => {
  test('opens the court order in the filings app', async ({ page }) => {
    await mockFilingApp(page, /BC1234567\/court-order\?/)
    await setupDashboard(page)

    await openMenu(page)
    await item(page, 'courtOrder').click()

    await expect(page).toHaveURL(/BC1234567\/court-order\?.*filingId=0/)
  })

  test('migrated: a base company\'s court order starts from a draft in the corps app', async ({ page }) => {
    await mockFilingApp(page, new RegExp(`court-order/BC1234567/${DRAFT_FILING_ID}`))
    await setupDashboard(page, { flags: { 'enable-new-feature': 'migrated-court-order' } })
    await mockFilingPost(page, { draft: true })

    await openMenu(page)
    const request = waitForFilingPost(page, { draft: true })
    await item(page, 'courtOrder').click()

    const { filing } = (await request).postDataJSON()
    expect(filing.header.name).toBe('courtOrder')
    expect(filing.courtOrder).toEqual({})
    await expect(page).toHaveURL(new RegExp(`court-order/BC1234567/${DRAFT_FILING_ID}`))
  })

  test('a failed draft shows the error modal', async ({ page }) => {
    await setupDashboard(page, { flags: { 'enable-new-feature': 'migrated-court-order' } })
    await mockFilingPost(page, { draft: true, status: 500 })

    await openMenu(page)
    await item(page, 'courtOrder').click()

    await expect(dialog(page)).toContainText('Unable to Start Filing')
  })
})

test('restore company: a restoration draft without a type, then the create app', async ({ page }) => {
  await mockFilingApp(page, /restoration-business-name\?/)
  const restorations = [
    { name: 'restoration', type: 'fullRestoration' },
    { name: 'restoration', type: 'limitedRestoration' }
  ]
  await setupDashboard(page, {
    businessOverrides: [{ key: 'state', value: 'HISTORICAL' }, allowedActions(restorations)],
    permissions: ['RESTORATION_REINSTATEMENT_FILING']
  })
  await mockFilingPost(page, { draft: true })

  await openMenu(page)
  const request = waitForFilingPost(page, { draft: true })
  await item(page, 'restoration').click()

  expect((await request).postDataJSON().filing.restoration).toEqual({ type: null })
  await expect(page).toHaveURL(/restoration-business-name\?.*id=BC1234567/)
})
