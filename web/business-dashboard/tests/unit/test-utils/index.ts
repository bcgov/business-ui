/** A completed ledger filing from the past. */
export const ledgerFiling = (overrides: Partial<BusinessLedgerItem> = {}) => ({
  effectiveDate: 'Thu, 21 Oct 2021 07:00:00 GMT',
  filingId: 112985,
  isFutureEffective: false,
  name: FilingType.CHANGE_OF_DIRECTORS,
  paymentDate: 'Thu, 21 Oct 2021 20:12:08 GMT',
  status: FilingStatus.COMPLETED,
  submittedDate: 'Thu, 21 Oct 2021 20:12:06 GMT',
  withdrawalPending: false,
  ...overrides
}) as BusinessLedgerItem

/** A paid ledger filing that takes effect in the future. */
export const futureEffectiveFiling = (overrides: Partial<BusinessLedgerItem> = {}) => ledgerFiling({
  effectiveDate: 'Fri, 01 Jan 2100 08:00:00 GMT',
  isFutureEffective: true,
  status: FilingStatus.PAID,
  ...overrides
})

export const missingInfoWarning = (data?: BusinessWarning['data']): BusinessWarning =>
  ({ code: '', data, message: '', warningType: ApiWarningType.MISSING_REQUIRED_BUSINESS_INFO })
