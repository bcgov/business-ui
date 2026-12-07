import type { Page, Request } from '@playwright/test'
import { DEFAULT_IDENTIFIER } from './dashboard'

export const DRAFT_FILING_ID = 12345

const filingsPath = (identifier: string) => `/api/v2/businesses/${identifier}/filings`

/** A filing POST for the business: a draft (`?draft=true`) or a submission (no query). */
const isFilingPost = (request: Request, draft: boolean, identifier: string) => {
  const url = new URL(request.url())
  return request.method() === 'POST'
    && url.pathname.endsWith(filingsPath(identifier))
    && (url.searchParams.get('draft') === 'true') === draft
}

/** Answers the filing POST (draft or submission) with the draft id, or an error for a status of 300 or more. */
export async function mockFilingPost(
  page: Page,
  { draft = false, identifier = DEFAULT_IDENTIFIER, status = 201 } = {}
) {
  await page.route(url => url.pathname.endsWith(filingsPath(identifier)), async (route) => {
    if (!isFilingPost(route.request(), draft, identifier)) {
      return route.fallback()
    }
    await route.fulfill(status < 300
      ? { json: { filing: { header: { filingId: DRAFT_FILING_ID } } }, status }
      : { json: { message: 'failed' }, status })
  })
}

/** Resolves with the next filing POST (draft or submission). */
export const waitForFilingPost = (page: Page, { draft = false, identifier = DEFAULT_IDENTIFIER } = {}) =>
  page.waitForRequest(request => isFilingPost(request, draft, identifier))
