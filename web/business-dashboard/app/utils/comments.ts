import { z } from 'zod'

export const COMMENT_MAX_LENGTH = 2000

/** The comments from newest to oldest. */
export const sortNewestFirst = (comments: BusinessComment[]): BusinessComment[] =>
  [...comments].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

/** The comment form's rules. */
export function getCommentSchema(requiredMessage: string) {
  const t = useNuxtApp().$i18n.t

  return z.object({
    comment: z.string()
      .max(COMMENT_MAX_LENGTH, t('connect.validation.maxChars', { count: COMMENT_MAX_LENGTH }))
      .refine(value => !!value.trim(), requiredMessage)
  })
}
