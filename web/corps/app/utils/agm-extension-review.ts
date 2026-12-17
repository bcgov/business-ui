// the order the reasons the extension rules give are listed in
const RULE_DECLINE_REASONS = [
  AgmExtensionDeclineReason.REQUEST_PERIOD_EXPIRED,
  AgmExtensionDeclineReason.MAXIMUM_EXTENSION_REACHED
]

/**
 * What the review page suggests for an AGM extension request: the result the extension rules gave when the
 * request was submitted, plus the standing of the business as it is now.
 *
 * @param meta the review meta, undefined when the review has none
 * @param goodStanding the current standing of the business (the standing saved on the review when unknown)
 * @param isPrevExtension whether an extension was already granted for this AGM
 * @returns the recommendation, or undefined when the review has no rule result
 */
export function getAgmExtensionRecommendation(
  meta: AgmExtensionReviewMeta | undefined,
  goodStanding: boolean | undefined,
  isPrevExtension: boolean | null
): AgmExtensionRecommendation | undefined {
  const eligibility = meta?.eligibility
  if (!eligibility) {
    return undefined
  }

  const inGoodStanding = goodStanding ?? meta.goodStanding
  const declineReasons = [
    ...(inGoodStanding === false ? [AgmExtensionDeclineReason.NOT_IN_GOOD_STANDING] : []),
    ...RULE_DECLINE_REASONS.filter(reason => eligibility.reasons?.includes(reason))
  ]
  const approve = eligibility.eligible === true && inGoodStanding !== false

  let scenario: AgmExtensionApproveScenario | undefined
  if (approve && !isPrevExtension) {
    scenario = AgmExtensionApproveScenario.FIRST
  } else if (approve) {
    scenario = (eligibility.extensionDuration ?? 6) < 6
      ? AgmExtensionApproveScenario.ADDITIONAL_PARTIAL
      : AgmExtensionApproveScenario.ADDITIONAL
  }

  return {
    approve,
    scenario,
    extensionDate: eligibility.eligible ? eligibility.expireDateApprovedExt : undefined,
    declineReasons
  }
}

/** The decline reason suggested to staff: one sentence for one reason, a numbered list for several. */
export function getAgmExtensionDeclineText(reasons: AgmExtensionDeclineReason[]): string {
  const t = useNuxtApp().$i18n.t
  const prefix = 'page.agmExtension.staffReview.notEligible'

  if (reasons.length < 2) {
    return reasons[0] ? t(`${prefix}.declineText.${reasons[0]}`) : ''
  }

  return [
    t(`${prefix}.titleSeveral`),
    ...reasons.map((reason, index) => `${index + 1}. ${t(`${prefix}.reason.${reason}`)}`)
  ].join('\n')
}

/** A decision can be recorded until the request is approved: a declined request can still be approved. */
export function isAgmExtensionReviewOpen(status?: ReviewStatus): boolean {
  return !!status && [
    ReviewStatus.AWAITING_REVIEW,
    ReviewStatus.RESUBMITTED,
    ReviewStatus.REJECTED
  ].includes(status)
}

/**
 * Staff pick the extension date themselves when they approve a request the rules would decline,
 * or when they change a recorded decline to an approval.
 */
export function isAgmExtensionDateRequired(
  recommendation: AgmExtensionRecommendation | undefined,
  status?: ReviewStatus
): boolean {
  return status === ReviewStatus.REJECTED || !recommendation?.approve
}

/** The AGM deadline as it is before this request: the current extension when there is one. */
export function getAgmExtensionCurrentDeadline(
  isPrevExtension: boolean | null,
  prevExpiryDate: string,
  originalDeadline?: string
): string | undefined {
  return isPrevExtension ? prevExpiryDate || undefined : originalDeadline
}
