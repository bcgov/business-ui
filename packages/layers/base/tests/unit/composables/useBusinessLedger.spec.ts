import { describe, test, expect, vi, beforeEach } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { CommentType } from '#imports'

const mockBusinessService = {
  getFilingComments: vi.fn(),
  getFilingDocumentUrls: vi.fn()
}
mockNuxtImport('useBusinessService', () => () => mockBusinessService)

/** Builds a comment of the given type. */
const buildComment = (
  commentType: CommentType | undefined,
  comment = 'text',
  timestamp = '2025-10-14T14:11:20.310185+00:00'
) => ({
  comment,
  commentType,
  submitterDisplayName: 'BC Registries Staff',
  timestamp
})

/** Builds a minimal ledger item; each test uses a unique filingId to keep them separate. */
const buildFiling = (filingId: number, comments: Array<ReturnType<typeof buildComment>>) =>
  ({ filingId, comments } as unknown as BusinessLedgerItem)

describe('useBusinessLedger - filing detail comments', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('splits FILING comments out of the detail comments', () => {
    const filing = buildFiling(1001, [
      buildComment(CommentType.STAFF, 'staff note'),
      buildComment(CommentType.FILING, 'filing detail'),
      buildComment(CommentType.STAFF, 'another staff note')
    ])

    const { filingDetailComments, detailComments } = useBusinessLedger(filing)

    expect(filingDetailComments.value.map(c => c.comment)).toEqual(['filing detail'])
    expect(detailComments.value.map(c => c.comment)).toEqual(['staff note', 'another staff note'])
  })

  test('returns every FILING comment (eg, a correction records two)', () => {
    const filing = buildFiling(1002, [
      buildComment(CommentType.FILING, 'This filing was corrected on 2025-10-14.'),
      buildComment(CommentType.FILING, 'Reason for the correction.')
    ])

    const { filingDetailComments, detailComments } = useBusinessLedger(filing)

    expect(filingDetailComments.value).toHaveLength(2)
    expect(detailComments.value).toHaveLength(0)
  })

  test('treats comments with no commentType as detail comments', () => {
    const filing = buildFiling(1003, [buildComment(undefined, 'legacy comment')])

    const { filingDetailComments, detailComments } = useBusinessLedger(filing)

    expect(filingDetailComments.value).toHaveLength(0)
    expect(detailComments.value.map(c => c.comment)).toEqual(['legacy comment'])
  })
})

describe('useBusinessLedger - adding a saved comment', () => {
  test('lists the detail comments newest first, the filing\'s own in the order given', () => {
    const filing = buildFiling(1005, [
      buildComment(CommentType.FILING, 'corrected on', '2025-01-01T00:00:00+00:00'),
      buildComment(CommentType.STAFF, 'older note', '2025-02-01T00:00:00+00:00'),
      buildComment(CommentType.FILING, 'reason', '2025-01-02T00:00:00+00:00'),
      buildComment(CommentType.STAFF, 'newer note', '2025-03-01T00:00:00+00:00')
    ])

    const { detailComments, filingDetailComments } = useBusinessLedger(filing)

    expect(detailComments.value.map(c => c.comment)).toEqual(['newer note', 'older note'])
    expect(filingDetailComments.value.map(c => c.comment)).toEqual(['corrected on', 'reason'])
  })

  test('adds the saved comment first and counts it, without fetching', () => {
    const filing = { ...buildFiling(1004, [buildComment(CommentType.STAFF, 'staff note')]), commentsCount: 1 }

    const { addComment, commentsCount, detailComments } = useBusinessLedger(filing)
    addComment(buildComment(CommentType.STAFF, 'new note', '2025-11-01T00:00:00+00:00'))

    expect(detailComments.value.map(c => c.comment)).toEqual(['new note', 'staff note'])
    expect(commentsCount.value).toBe(2)
    // shared with the other users of the same ledger item
    expect(useBusinessLedger(filing).commentsCount.value).toBe(2)
    expect(mockBusinessService.getFilingComments).not.toHaveBeenCalled()
  })
})

describe('useBusinessLedger - comments the user may not read', () => {
  const buildFilingWithLink = (filingId: number) =>
    ({ filingId, commentsCount: 2, commentsLink: 'comments-url' } as unknown as BusinessLedgerItem)

  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('marks the comments as denied after a 403 and does not fetch them again', async () => {
    mockBusinessService.getFilingComments.mockRejectedValue({ response: { status: 403 } })
    const { commentsDenied, comments, loadComments } = useBusinessLedger(buildFilingWithLink(2001))

    await loadComments()
    await loadComments()

    expect(commentsDenied.value).toBe(true)
    expect(comments.value).toEqual([])
    expect(mockBusinessService.getFilingComments).toHaveBeenCalledTimes(1)
  })

  test('keeps trying after any other failure', async () => {
    mockBusinessService.getFilingComments.mockRejectedValue({ response: { status: 500 } })
    const { commentsDenied, loadComments } = useBusinessLedger(buildFilingWithLink(2002))

    await loadComments()
    await loadComments()

    expect(commentsDenied.value).toBe(false)
    expect(mockBusinessService.getFilingComments).toHaveBeenCalledTimes(2)
  })
})
