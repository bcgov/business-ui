import { DateTime } from 'luxon'
import { z } from 'zod'

const DATE_ZONE = 'America/Vancouver'

/** Base schema for store defaults and type inference. */
export function getAgmExtensionSchema() {
  return z.object({
    isFirstAgm: z.boolean().nullable().default(null),
    year: z.string().default(''),
    prevAgmDate: z.string().default(''),
    isPrevExtension: z.boolean().nullable().default(null),
    prevExpiryDate: z.string().default(''),
    authorization: getConfirmAuthorizationSchema().default(getConfirmAuthorizationDefaults),
    ...getFolioSectionShape()
  })
}

export type AgmExtensionFormSchema = z.output<ReturnType<typeof getAgmExtensionSchema>>

export function getAgmExtensionYearRange(foundingDate?: string, currentDate = getToday()) {
  const currentYear = DateTime.fromISO(currentDate, { zone: DATE_ZONE }).year
  const foundingYear = foundingDate
    ? DateTime.fromISO(foundingDate, { zone: DATE_ZONE }).year
    : currentYear - 2

  return {
    currentYear,
    foundingYear,
    minYear: foundingYear,
    maxYear: currentYear
  }
}

export function getAgmExtensionValidationSchema(
  foundingDate?: string,
  currentDate = getToday(),
  originalDeadline?: string
) {
  const t = useNuxtApp().$i18n.t
  const { currentYear, foundingYear, minYear, maxYear } = getAgmExtensionYearRange(foundingDate, currentDate)

  return z.object({
    isFirstAgm: z.boolean().nullable(),
    year: z.string(),
    prevAgmDate: z.string(),
    isPrevExtension: z.boolean().nullable(),
    prevExpiryDate: z.string()
  }).superRefine((form, ctx) => {
    if (form.isFirstAgm === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['isFirstAgm'],
        message: t('validation.agmExtension.firstAgmRequired')
      })
    }

    if (form.isFirstAgm === false && !/^\d{4}$/.test(form.year)) {
      ctx.addIssue({
        code: 'custom',
        path: ['year'],
        message: t('validation.agmExtension.yearRequired')
      })
    } else if (form.isFirstAgm === false && (
      Number(form.year) < minYear
      || Number(form.year) > maxYear
      || Number(form.year) < foundingYear
      || Number(form.year) > currentYear
    )) {
      ctx.addIssue({
        code: 'custom',
        path: ['year'],
        message: t('validation.agmExtension.yearRange', { minYear, maxYear })
      })
    }

    if (form.isFirstAgm === false) {
      const previousDate = DateTime.fromISO(form.prevAgmDate, { zone: DATE_ZONE })
      const incorporationDate = DateTime.fromISO(foundingDate || '', { zone: DATE_ZONE })
      const today = DateTime.fromISO(currentDate, { zone: DATE_ZONE })
      const outsideAllowedRange = previousDate < incorporationDate || previousDate > today
      if (!previousDate.isValid || !incorporationDate.isValid || outsideAllowedRange) {
        ctx.addIssue({
          code: 'custom',
          path: ['prevAgmDate'],
          message: t('validation.agmExtension.previousAgmDate')
        })
      }
    }

    if (form.isPrevExtension === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['isPrevExtension'],
        message: t('validation.agmExtension.previousExtensionRequired')
      })
    }

    if (form.isPrevExtension === true) {
      const expiry = DateTime.fromISO(form.prevExpiryDate, { zone: DATE_ZONE })
      const deadline = DateTime.fromISO(originalDeadline || '', { zone: DATE_ZONE })
      const latestExpiryDate = deadline.plus({ months: 12 })

      if (
        !expiry.isValid
        || !deadline.isValid
        || expiry < deadline
        || expiry > latestExpiryDate
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['prevExpiryDate'],
          message: t('validation.agmExtension.previousExpiryDate')
        })
      }
    }
  })
}
