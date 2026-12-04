import { DateTime } from 'luxon'

const PACIFIC = 'America/Vancouver'

/** Calendar days (Pacific) until the name request expires (0: today); undefined when expired or unknown. */
export const getNrExpiryDays = (expirationDate?: string, now = new Date()): number | undefined => {
  const expiry = DateTime.fromISO(expirationDate || '', { zone: PACIFIC })
  if (!expiry.isValid) {
    return undefined
  }
  const today = DateTime.fromJSDate(now, { zone: PACIFIC }).startOf('day')
  const days = Math.round(expiry.startOf('day').diff(today, 'days').days)
  return days < 0 ? undefined : days
}

/** "Name Request APPROVED - Expires in N days" (or "Expired"). */
export const getNrApprovedText = (
  expirationDate: string | undefined,
  t: (key: string, named?: Record<string, unknown>, plural?: number) => string
): string => {
  const days = getNrExpiryDays(expirationDate)
  const expiry = days === undefined ? t('text.nrExpired') : t('text.nrExpires', { days }, days)
  return t('text.nrApproved', { expiry })
}
