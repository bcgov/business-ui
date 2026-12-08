export type MissingInfoCategory = 'directorAddress' | 'officeAddress'

/** What the Review Imported Data to-do lists: one category per kind of missing address, office first. */
export const getMissingInfoCategories = (warnings: BusinessWarning[] = []): MissingInfoCategory[] => {
  const missingInfo = warnings.filter(warning => warning.warningType === ApiWarningType.MISSING_REQUIRED_BUSINESS_INFO)
  const categories: MissingInfoCategory[] = []
  if (missingInfo.some(warning => warning.data?.officeType)) {
    categories.push('officeAddress')
  }
  if (missingInfo.some(warning => warning.data?.partyId)) {
    categories.push('directorAddress')
  }
  return categories
}

/**
 * Whether the business is missing information that the Review Imported Data to-do does not list.
 * - office / director address warnings (`data.officeType`, `data.partyId`): listed by the to-do
 * - anything else (e.g. a firm's start date): needs the Missing Information alert
 */
export const hasMissingInfoOutsideReviewTodo = (warnings: BusinessWarning[] = []): boolean =>
  warnings.some(warning =>
    warning.warningType === ApiWarningType.MISSING_REQUIRED_BUSINESS_INFO
    && !warning.data?.officeType
    && !warning.data?.partyId
  )
