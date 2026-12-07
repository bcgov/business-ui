import type { Page } from '@playwright/test'

/** Serves a stub page for the filing app urls matching the path, so navigating to them can be asserted. */
export async function mockFilingApp(page: Page, path: RegExp) {
  await page.route(path, async (route) => {
    await route.fulfill({ body: '<html><body>filing app</body></html>', contentType: 'text/html' })
  })
}
