import { z } from 'zod'

function getAnnualReportBaseSchema() {
  return z.object({
    authorization: getConfirmAuthorizationSchema().default(getConfirmAuthorizationDefaults)
  })
}

/**
 * Annual Report full form state.
 * Only the authorization confirmation and the payment details are collected.
 * Staff also enter the completing party name (validated by the staff FormConfirmAuthorization).
 */
export function getAnnualReportSchema(isStaff: boolean) {
  return withPaymentSection(getAnnualReportBaseSchema(), isStaff)
}

export type AnnualReportFormSchema = WithPaymentSections<ReturnType<typeof getAnnualReportBaseSchema>>
