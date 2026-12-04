/** The comments from newest to oldest. */
export const sortNewestFirst = (comments: BusinessComment[]): BusinessComment[] =>
  [...comments].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
