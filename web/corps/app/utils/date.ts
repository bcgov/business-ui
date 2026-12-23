/**
 * Converts an API date-time string in UTC to its pacific time date string (YYYY-MM-DD).
 * @example "2019-10-30T05:00:00+00:00" -> "2019-10-29"
 */
export function toPacificDateStr(dateTime?: ApiDateTimeUtc): IsoDatePacific | undefined {
  const date = dateTime ? toDate(dateTime) : undefined
  return date ? toDateStr(date) : undefined
}
