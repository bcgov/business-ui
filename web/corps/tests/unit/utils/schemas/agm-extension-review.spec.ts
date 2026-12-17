import { describe, expect, it } from 'vitest'

describe('getAgmExtensionReviewSchema', () => {
  it('starts with no decision', () => {
    expect(getAgmExtensionReviewSchema().parse({})).toEqual({
      decision: null,
      comment: '',
      extensionDate: ''
    })
  })
})

describe('getAgmExtensionReviewValidationSchema', () => {
  const approval = { decision: ReviewStatus.APPROVED, comment: '', extensionDate: '' }
  const decline = {
    decision: ReviewStatus.REJECTED,
    comment: 'The extension cannot be granted because the request period for this AGM has expired.',
    extensionDate: ''
  }

  function getIssues(form: unknown, options?: AgmExtensionReviewValidationOptions) {
    const result = getAgmExtensionReviewValidationSchema(options).safeParse(form)
    return result.success
      ? []
      : result.error.issues.map(issue => ({ path: issue.path.join('.'), message: issue.message }))
  }

  it('requires a decision', () => {
    expect(getIssues({ ...approval, decision: null }))
      .toEqual([{ path: 'decision', message: 'This field is required' }])
  })

  it('does not accept a decision other than approve or decline', () => {
    expect(getIssues({ ...approval, decision: ReviewStatus.CHANGE_REQUESTED }).map(issue => issue.path))
      .toEqual(['decision'])
  })

  describe('decline', () => {
    it('is valid with a reason', () => {
      expect(getIssues(decline)).toEqual([])
    })

    it('requires a reason', () => {
      expect(getIssues({ ...decline, comment: '   ' }))
        .toEqual([{ path: 'comment', message: 'This field is required' }])
    })

    it('accepts a reason of 2000 characters and no more', () => {
      expect(getIssues({ ...decline, comment: 'a'.repeat(2000) })).toEqual([])
      expect(getIssues({ ...decline, comment: 'a'.repeat(2001) }))
        .toEqual([{ path: 'comment', message: 'Maximum 2000 characters' }])
    })

    it('does not look at the extension date', () => {
      expect(getIssues(decline, { extensionDateRequired: true, currentDeadline: '2026-07-15' })).toEqual([])
    })

    it('is not accepted again when a decline is already recorded', () => {
      expect(getIssues(decline, { approveOnly: true }))
        .toEqual([{ path: 'decision', message: 'Select Approve to change the decision.' }])
    })
  })

  describe('approve', () => {
    const options = { extensionDateRequired: true, currentDeadline: '2026-07-15' }

    it('is valid without a date when staff follow the recommendation', () => {
      expect(getIssues(approval)).toEqual([])
    })

    it('requires the date when staff have to pick it', () => {
      expect(getIssues(approval, options))
        .toEqual([{ path: 'extensionDate', message: 'This field is required' }])
    })

    it('rejects a date in the wrong format', () => {
      expect(getIssues({ ...approval, extensionDate: '15/10/2026' }, options).map(issue => issue.path))
        .toEqual(['extensionDate'])
    })

    it('rejects a date that does not exist', () => {
      expect(getIssues({ ...approval, extensionDate: '2026-02-30' }, options).map(issue => issue.path))
        .toEqual(['extensionDate'])
    })

    it('requires the date to be after the current AGM deadline', () => {
      const message = 'The AGM extension date must be after the current AGM deadline.'

      expect(getIssues({ ...approval, extensionDate: '2026-07-14' }, options))
        .toEqual([{ path: 'extensionDate', message }])
      expect(getIssues({ ...approval, extensionDate: '2026-07-15' }, options))
        .toEqual([{ path: 'extensionDate', message }])
      expect(getIssues({ ...approval, extensionDate: '2026-07-16' }, options)).toEqual([])
    })

    it('accepts any valid date when the current AGM deadline is unknown', () => {
      expect(getIssues({ ...approval, extensionDate: '2026-07-14' }, { extensionDateRequired: true }))
        .toEqual([])
    })

    it('can change a recorded decline', () => {
      expect(getIssues({ ...approval, extensionDate: '2026-10-15' }, { ...options, approveOnly: true }))
        .toEqual([])
    })
  })
})
