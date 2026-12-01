import { test, expect } from '@playwright/test'
import { mockApiCallsForSetAccount, mockLdarkly } from '#test-mocks'

test.describe('Registry home', () => {
  test('a token link keeps its token and returns to the invitation acceptance', async ({ page }) => {
    await mockLdarkly(page)
    await mockApiCallsForSetAccount(page)

    await page.goto('./en-CA?token=abc123')

    // logged out: login page; logged in: account selection
    await expect(page).toHaveURL(/\/en-CA\/auth\/(login|account\/select)\?/)
    const query = new URL(page.url()).searchParams
    expect(query.get('token')).toBe('abc123')
    expect(query.get('return')).toMatch(/affiliationInvitation\/acceptToken$/)
  })
})
