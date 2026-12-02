// @vitest-environment node
import { describe, expect, it } from 'vitest'

const urls = {
  receipt: 'receipt-url',
  legalFilings: [{ courtOrder: 'court-order-url' }],
  staticDocuments: [
    { documentType: 'court_order', name: 'Court Order', url: 'static-1' },
    { documentType: 'supporting_document', name: 'Supporting Document 1', url: 'static-2' }
  ],
  noticeOfArticles: 'noa-url'
} as unknown as BusinessFilingDocumentUrls

describe('arrangeFilingDocuments', () => {
  it('moves the receipt last, keeping the other groups in order', () => {
    expect(Object.keys(arrangeFilingDocuments(urls, true)))
      .toEqual(['legalFilings', 'staticDocuments', 'noticeOfArticles', 'receipt'])
  })

  it('keeps supporting documents when they may be shown', () => {
    expect(arrangeFilingDocuments(urls, true).staticDocuments).toHaveLength(2)
  })

  it('drops supporting documents otherwise', () => {
    expect(arrangeFilingDocuments(urls, false).staticDocuments)
      .toEqual([{ documentType: 'court_order', name: 'Court Order', url: 'static-1' }])
  })

  it('handles a filing without documents', () => {
    expect(arrangeFilingDocuments(undefined as unknown as BusinessFilingDocumentUrls, false)).toEqual({})
  })
})
