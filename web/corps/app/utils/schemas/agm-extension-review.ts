import { DateTime } from 'luxon'
import { z } from 'zod'

const DATE_ZONE = 'America/Vancouver'
const dateRegex = /^\d{4}-\d{2}-\d{2}$/

export const AGM_EXTENSION_DECLINE_REASON_MAX_LENGTH = 2000

/** Base schema for the staff decision defaults and type inference. */
export function getAgmExtensionReviewSchema() {
  return z.object({
    decision: z.enum([ReviewStatus.APPROVED, ReviewStatus.REJECTED]).nullable().default(null),
    comment: z.string().default(''),
    extensionDate: z.string().default('')
  })
}

export type AgmExtensionReviewSchema = z.output<ReturnType<typeof getAgmExtensionReviewSchema>>

export interface AgmExtensionReviewValidationOptions {
  // a decline is already recorded, so only an approval can be submitted
  approveOnly?: boolean
  // staff have to pick the extension date when they approve
  extensionDateRequired?: boolean
  // the AGM deadline the extension date has to be after
  currentDeadline?: string
}

export function getAgmExtensionReviewValidationSchema(options: AgmExtensionReviewValidationOptions = {}) {
  const t = useNuxtApp().$i18n.t

  return z.object({
    decision: z.enum([ReviewStatus.APPROVED, ReviewStatus.REJECTED]).nullable(),
    comment: z.string(),
    extensionDate: z.string()
  }).superRefine((form, ctx) => {
    if (form.decision === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['decision'],
        message: t('connect.validation.fieldRequired')
      })
      return
    }

    if (form.decision === ReviewStatus.REJECTED) {
      if (options.approveOnly) {
        ctx.addIssue({
          code: 'custom',
          path: ['decision'],
          message: t('page.agmExtension.staffReview.approveOnly')
        })
      } else if (!form.comment.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['comment'],
          message: t('connect.validation.fieldRequired')
        })
      } else if (form.comment.length > AGM_EXTENSION_DECLINE_REASON_MAX_LENGTH) {
        ctx.addIssue({
          code: 'custom',
          path: ['comment'],
          message: t('connect.validation.maxChars', { count: AGM_EXTENSION_DECLINE_REASON_MAX_LENGTH })
        })
      }
      return
    }

    if (!options.extensionDateRequired) {
      return
    }

    if (!form.extensionDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['extensionDate'],
        message: t('connect.validation.fieldRequired')
      })
      return
    }

    if (!dateRegex.test(form.extensionDate)) {
      ctx.addIssue({
        code: 'custom',
        path: ['extensionDate'],
        message: t('validation.date.invalidFormat')
      })
      return
    }

    const extensionDate = DateTime.fromISO(form.extensionDate, { zone: DATE_ZONE })
    if (!extensionDate.isValid) {
      ctx.addIssue({
        code: 'custom',
        path: ['extensionDate'],
        message: t('validation.date.invalid')
      })
      return
    }

    const deadline = DateTime.fromISO(options.currentDeadline || '', { zone: DATE_ZONE })
    if (deadline.isValid && extensionDate <= deadline) {
      ctx.addIssue({
        code: 'custom',
        path: ['extensionDate'],
        message: t('validation.agmExtension.extensionDateAfterDeadline')
      })
    }
  })
}
