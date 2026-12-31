import { test, expect } from '@playwright/test'

import { FilingStatus } from '../../../../../app/enums/filing-status'
import { FilingType } from '../../../../../app/enums/filing-type'
import { mockApiCallsForLedger } from '../../../../mocks/mock-helpers'

const comment = 'The request was late.\nThe maximum extension was reached.'

test.describe('Business Ledger Tests (AGM Extension)', () => {
  for (const { status, overrides, subtitle, text } of [
    {
      status: FilingStatus.AWAITING_REVIEW,
      overrides: [{ key: 'data', value: undefined }],
      subtitle: 'PENDING STAFF REVIEW',
      text: ['BC Registries staff will review your submission and email you the outcome within 5 business days.']
    },
    {
      status: FilingStatus.REJECTED,
      overrides: [{ key: 'data', value: undefined }, { key: 'latestReviewComment', value: comment }],
      subtitle: 'DECLINED',
      text: ['Review the reasons your AGM extension request was declined below:', comment]
    },
    {
      status: FilingStatus.COMPLETED,
      overrides: [],
      subtitle: 'APPROVED',
      text: ['AGM Detail: The AGM date has been extended to Jul 3, 2026.']
    }
  ]) {
    test(`${status} shows the state of the request`, async ({ page }) => {
      const identifier = 'BC1234567'
      await mockApiCallsForLedger(
        page,
        identifier,
        [{ type: FilingType.AGM_EXTENSION, overrides: [{ key: 'status', value: status }, ...overrides] }]
      )
      await page.goto('./examples/components/BusinessLedger')
      await page.waitForLoadState('networkidle')
      await page.getByTestId('identifier-input').fill(identifier)
      await page.getByRole('button', { name: 'Load Business Ledger' }).click()

      const item = page.getByTestId('business-ledger-item')
      await expect(item).toHaveCount(1)
      await expect(item.getByTestId('business-ledger-item-header-title'))
        .toHaveText('Annual General Meeting (AGM) Extension Request')
      const header = item.getByTestId('business-ledger-item-header-subtitle')
      await expect(header).toContainText(subtitle)
      await expect(header).toContainText('Submitted by Tester Testing on Jul 4, 2024')
      await expect(header).not.toContainText('EFFECTIVE')
      await expect(header).not.toContainText('FILED AND PAID')

      await item.getByTestId('business-ledger-item-header-dropdown-btn').getByRole('button').click()
      const body = item.getByTestId('business-ledger-item-body-text')
      for (const line of text) {
        // innerText keeps the line breaks that are shown
        await expect.poll(() => body.innerText()).toContain(line)
      }
      await expect(body).not.toContainText('[unknown]')
    })
  }
})
