type ConsentType = 'consentAmalgamationOut' | 'consentContinuationOut'

/** True when the latest consent of that type in the ledger has not expired. */
export const hasActiveConsent = (filings: BusinessLedgerItem[], type: ConsentType, now = new Date()): boolean => {
  const expiry = filings.find(filing => !!filing.data?.[type]?.expiry)?.data?.[type]?.expiry
  const expiryDate = expiry ? toDate(expiry) : undefined
  return !!expiryDate && expiryDate >= now
}
