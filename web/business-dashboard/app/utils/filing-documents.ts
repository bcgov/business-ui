const SUPPORTING_DOCUMENT = 'supporting_document'

/** A filing's document urls as the dashboard lists them: receipt last, supporting documents only when allowed. */
export const arrangeFilingDocuments = (
  urls: BusinessFilingDocumentUrls,
  supportingShown: boolean
): BusinessFilingDocumentUrls => Object.fromEntries(
  Object.entries(urls || {})
    .sort(([a], [b]) => Number(a === 'receipt') - Number(b === 'receipt'))
    .map(([group, value]) => [
      group,
      group === 'staticDocuments' && Array.isArray(value) && !supportingShown
        ? value.filter(document => document.documentType !== SUPPORTING_DOCUMENT)
        : value
    ])
)
