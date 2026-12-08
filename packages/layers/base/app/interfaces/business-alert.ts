import type { AccordionItem } from '@nuxt/ui'

/** What a future effective amalgamation joins, and into what. */
export interface BusinessAlertAmalgamation {
  businesses: { identifier: string, isCurrent: boolean, name?: string }[]
  /** staff only */
  filingId?: number
  /** staff only: the amalgamation's temp registration */
  resultingIdentifier?: string
  /** none: a numbered company */
  resultingName?: string
}

export interface BusinessAlertItem extends AccordionItem {
  alertType: BusinessAlert
  amalgamation?: BusinessAlertAmalgamation
  contentExtra?: { path: string, link?: { path: string, to: string } }[]
  contentPath?: string
  date?: string
  entityType?: string
  showContact?: boolean
}
