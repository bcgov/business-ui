import type { Locator, Page } from '@playwright/test'
import { expect } from '@playwright/test'
import type { LedgerMockItem } from '#test-mocks'

/** A ledger mock item of the type, with key overrides. */
export const ledgerItem = (type: string, overrides: LedgerMockItem['overrides'] = []): LedgerMockItem =>
  ({ type: type as LedgerMockItem['type'], overrides })

export const ledgerItems = (page: Page) => page.getByTestId('business-ledger-item')

const itemButtons = (item: Locator) => item.getByTestId('business-ledger-item-header-dropdown-btn')

/** Opens the item with its main button. */
export async function openLedgerItem(item: Locator) {
  await itemButtons(item).getByRole('button').first().click()
  await expect(item.getByTestId('business-ledger-item-body')).toBeVisible()
}

/** The button that opens the item's actions drop-down. */
export const ledgerItemActionsButton = (item: Locator) => itemButtons(item).locator('[aria-haspopup="menu"]')
