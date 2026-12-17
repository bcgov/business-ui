import { describe, expect, it } from 'vitest'

const eligibleMeta = (extensionDuration = 6): AgmExtensionReviewMeta => ({
  eligibility: {
    eligible: true,
    reasons: [],
    extensionDuration,
    totalApprovedExt: extensionDuration,
    expireDateApprovedExt: '2026-10-15'
  },
  warnings: [],
  goodStanding: true
})

const notEligibleMeta = (reasons: AgmExtensionDeclineReason[]): AgmExtensionReviewMeta => ({
  eligibility: { eligible: false, reasons },
  warnings: [],
  goodStanding: true
})

describe('getAgmExtensionRecommendation', () => {
  it('has nothing to recommend when the review has no rule result', () => {
    expect(getAgmExtensionRecommendation(undefined, true, false)).toBeUndefined()
  })

  it('recommends approving a first extension', () => {
    expect(getAgmExtensionRecommendation(eligibleMeta(), true, false)).toEqual({
      approve: true,
      scenario: AgmExtensionApproveScenario.FIRST,
      extensionDate: '2026-10-15',
      declineReasons: []
    })
  })

  it('recommends approving an additional six-month extension', () => {
    expect(getAgmExtensionRecommendation(eligibleMeta(), true, true)).toMatchObject({
      approve: true,
      scenario: AgmExtensionApproveScenario.ADDITIONAL
    })
  })

  it('recommends approving an additional extension of less than six months', () => {
    expect(getAgmExtensionRecommendation(eligibleMeta(3), true, true)).toMatchObject({
      approve: true,
      scenario: AgmExtensionApproveScenario.ADDITIONAL_PARTIAL
    })
  })

  it('recommends declining with the reason the rules gave', () => {
    const meta = notEligibleMeta([AgmExtensionDeclineReason.MAXIMUM_EXTENSION_REACHED])

    expect(getAgmExtensionRecommendation(meta, true, true)).toEqual({
      approve: false,
      scenario: undefined,
      extensionDate: undefined,
      declineReasons: [AgmExtensionDeclineReason.MAXIMUM_EXTENSION_REACHED]
    })
  })

  it('lists several reasons in the same order each time', () => {
    const meta = notEligibleMeta([
      AgmExtensionDeclineReason.MAXIMUM_EXTENSION_REACHED,
      AgmExtensionDeclineReason.REQUEST_PERIOD_EXPIRED
    ])

    expect(getAgmExtensionRecommendation(meta, false, true)?.declineReasons).toEqual([
      AgmExtensionDeclineReason.NOT_IN_GOOD_STANDING,
      AgmExtensionDeclineReason.REQUEST_PERIOD_EXPIRED,
      AgmExtensionDeclineReason.MAXIMUM_EXTENSION_REACHED
    ])
  })

  it('recommends declining when the business lost good standing after the request was submitted', () => {
    expect(getAgmExtensionRecommendation(eligibleMeta(), false, false)).toEqual({
      approve: false,
      scenario: undefined,
      // the date the rules worked out stays available for staff who approve anyway
      extensionDate: '2026-10-15',
      declineReasons: [AgmExtensionDeclineReason.NOT_IN_GOOD_STANDING]
    })
  })

  it('uses the standing saved with the request when the current standing is unknown', () => {
    const meta = { ...eligibleMeta(), goodStanding: false }

    expect(getAgmExtensionRecommendation(meta, undefined, false)).toMatchObject({
      approve: false,
      declineReasons: [AgmExtensionDeclineReason.NOT_IN_GOOD_STANDING]
    })
  })
})

describe('getAgmExtensionDeclineText', () => {
  it('is empty without a reason', () => {
    expect(getAgmExtensionDeclineText([])).toBe('')
  })

  it('is one sentence for one reason', () => {
    expect(getAgmExtensionDeclineText([AgmExtensionDeclineReason.REQUEST_PERIOD_EXPIRED]))
      .toBe('The extension cannot be granted because the request period for this AGM has expired.')
    expect(getAgmExtensionDeclineText([AgmExtensionDeclineReason.MAXIMUM_EXTENSION_REACHED])).toBe(
      'The extension cannot be granted because the business has reached the maximum extension period allowed '
      + 'for this AGM.'
    )
    expect(getAgmExtensionDeclineText([AgmExtensionDeclineReason.NOT_IN_GOOD_STANDING]))
      .toBe('The extension cannot be granted because the business is not in good standing.')
  })

  it('is a numbered list for several reasons', () => {
    expect(getAgmExtensionDeclineText([
      AgmExtensionDeclineReason.NOT_IN_GOOD_STANDING,
      AgmExtensionDeclineReason.REQUEST_PERIOD_EXPIRED
    ])).toBe([
      'The extension cannot be granted for the following reasons:',
      '1. The business is not in good standing.',
      '2. The request period for this AGM has expired.'
    ].join('\n'))
  })
})

describe('isAgmExtensionReviewOpen', () => {
  it.each([
    [ReviewStatus.AWAITING_REVIEW, true],
    [ReviewStatus.RESUBMITTED, true],
    [ReviewStatus.REJECTED, true],
    [ReviewStatus.APPROVED, false],
    [ReviewStatus.CHANGE_REQUESTED, false],
    [undefined, false]
  ])('%s -> %s', (status, expected) => {
    expect(isAgmExtensionReviewOpen(status)).toBe(expected)
  })
})

describe('isAgmExtensionDateRequired', () => {
  const approve = getAgmExtensionRecommendation(eligibleMeta(), true, false)
  const decline = getAgmExtensionRecommendation(
    notEligibleMeta([AgmExtensionDeclineReason.REQUEST_PERIOD_EXPIRED]),
    true,
    false
  )

  it('is not needed when staff follow a recommendation to approve', () => {
    expect(isAgmExtensionDateRequired(approve, ReviewStatus.AWAITING_REVIEW)).toBe(false)
  })

  it('is needed when the recommendation is to decline', () => {
    expect(isAgmExtensionDateRequired(decline, ReviewStatus.AWAITING_REVIEW)).toBe(true)
  })

  it('is needed when there is no recommendation', () => {
    expect(isAgmExtensionDateRequired(undefined, ReviewStatus.AWAITING_REVIEW)).toBe(true)
  })

  it('is needed to change a recorded decline, whatever the recommendation', () => {
    expect(isAgmExtensionDateRequired(approve, ReviewStatus.REJECTED)).toBe(true)
  })
})

describe('getAgmExtensionCurrentDeadline', () => {
  it('is the original deadline when no extension was granted for this AGM', () => {
    expect(getAgmExtensionCurrentDeadline(false, '', '2026-07-15')).toBe('2026-07-15')
    expect(getAgmExtensionCurrentDeadline(null, '', '2026-07-15')).toBe('2026-07-15')
  })

  it('is the expiry of the current extension when there is one', () => {
    expect(getAgmExtensionCurrentDeadline(true, '2026-10-15', '2026-07-15')).toBe('2026-10-15')
  })

  it('is unknown when the current extension has no expiry date', () => {
    expect(getAgmExtensionCurrentDeadline(true, '', '2026-07-15')).toBeUndefined()
  })
})
