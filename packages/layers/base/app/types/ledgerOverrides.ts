import type { DropdownMenuItem } from '@nuxt/ui'

export type OverrideGetFilingDocumentUrlsFn = (
  businessId: string,
  filingId: number | string
) => Promise<BusinessFilingDocumentUrls>

export type OverrideGetDocumentDownloadFn = (
  doc: BusinessDocument,
  businessId: string,
  filingId: number | string
) => Promise<Blob>

/** Extra drop-down items for a ledger item (e.g. staff actions). */
export type LedgerItemActionsFn = (filing: BusinessLedgerItem) => DropdownMenuItem[]

export type LedgerAddDetailFn = (filing: BusinessLedgerItem) => void
