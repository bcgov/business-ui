export type LedgerItemAction = 'amalgamationOut' | 'continuationOut' | 'correction' | 'detail' | 'withdrawal'

export interface LedgerItemActionState {
  action: LedgerItemAction
  disabled: boolean
}

export interface LedgerItemActionContext {
  /** the business may file the action now (action table) */
  can: (action: DashboardAction) => boolean
  /** where the filing type is filed and corrected */
  getFilingsConfig: (filingType: string, filingSubType?: string) => FilingTargetConfig
  /** a business, not a temporary registration */
  hasBusiness: boolean
  /** the `supported-ar-correction-entities` flag lists the business's legal type */
  isArCorrectionListed: boolean
  isAuthorized: (action: AuthorizedAction) => boolean
  isBaseCompany: boolean
  isCoop: boolean
  isFirm: boolean
  isManagedInColin: boolean
  /** the action applies to this business (action table) */
  isVisible: (action: DashboardAction) => boolean
  /** the `enable-withdrawal-action` flag */
  isWithdrawalEnabled: boolean
  now?: Date
}

type EntityRule = (ctx: LedgerItemActionContext) => boolean

// filing types only some kinds of business can correct
const CORRECTABLE_BY: Partial<Record<FilingType, EntityRule>> = {
  [FilingType.AMALGAMATION_APPLICATION]: ctx => ctx.isBaseCompany,
  [FilingType.ANNUAL_REPORT]: ctx => ctx.isArCorrectionListed,
  [FilingType.CHANGE_OF_REGISTRATION]: ctx => ctx.isFirm,
  [FilingType.CONTINUATION_IN]: ctx => ctx.isBaseCompany,
  [FilingType.CORRECTION]: ctx => ctx.isFirm || ctx.isBaseCompany || ctx.isCoop,
  [FilingType.INCORPORATION_APPLICATION]: ctx => ctx.isBaseCompany || ctx.isCoop,
  [FilingType.REGISTRATION]: ctx => ctx.isFirm
}

// the action a consent filing leads to
const CONSENTED_OUT_ACTIONS: Partial<Record<FilingType, 'amalgamationOut' | 'continuationOut'>> = {
  [FilingType.CONSENT_AMALGAMATION_OUT]: 'amalgamationOut',
  [FilingType.CONSENT_CONTINUATION_OUT]: 'continuationOut'
}

const isOff = (target?: FilingSystemTarget) => !target || target === 'off'

/** Paid, future effective and not yet effective. */
export const isFutureEffectiveFiling = (filing: BusinessLedgerItem, now = new Date()) =>
  filing.status === FilingStatus.PAID
  && filing.isFutureEffective
  && !!filing.effectiveDate
  && new Date(filing.effectiveDate) > now

/** Where the correction is filed: a correction of a correction goes where the correction type is filed. */
export const getCorrectionTarget = (filing: BusinessLedgerItem, config: FilingTargetConfig) =>
  filing.name === FilingType.CORRECTION ? config.filing : config.correction

export const isCorrectionDisabled = (filing: BusinessLedgerItem, ctx: LedgerItemActionContext): boolean => {
  const config = ctx.getFilingsConfig(filing.name, filing.filingSubType)
  if (isOff(config.correction) || isOff(getCorrectionTarget(filing, config)) || !ctx.can('correction')) {
    return true
  }
  // waiting on staff, or declined: nothing was changed, so there is nothing to correct
  if ([FilingStatus.AWAITING_REVIEW, FilingStatus.REJECTED].includes(filing.status)) {
    return true
  }
  // future effective: only once it has taken effect
  if (filing.isFutureEffective && ![FilingStatus.COMPLETED, FilingStatus.CORRECTED].includes(filing.status)) {
    return true
  }
  const isCorrectable = CORRECTABLE_BY[filing.name]
  return !!isCorrectable && !isCorrectable(ctx)
}

export const isWithdrawalDisabled = (filing: BusinessLedgerItem, ctx: LedgerItemActionContext) =>
  !(
    ctx.isWithdrawalEnabled
    && ctx.isAuthorized(AuthorizedAction.NOTICE_WITHDRAWAL_FILING)
    && isFutureEffectiveFiling(filing, ctx.now)
    && !filing.withdrawalPending
  )

/** The consent filing's follow-up action, when the business can file it at all. */
const getConsentedOutAction = (
  filing: BusinessLedgerItem,
  ctx: LedgerItemActionContext
): LedgerItemActionState | undefined => {
  const action = CONSENTED_OUT_ACTIONS[filing.name]
  return action && ctx.isVisible(action) ? { action, disabled: !ctx.can(action) } : undefined
}

/**
 * The drop-down actions for a filing in the history.
 * - managed in COLIN: none
 * - temporary registration: no Add Detail
 * - every action disabled: none
 */
export const getLedgerItemActions = (
  filing: BusinessLedgerItem,
  ctx: LedgerItemActionContext
): LedgerItemActionState[] => {
  if (ctx.isManagedInColin) {
    return []
  }
  const consentedOut = getConsentedOutAction(filing, ctx)
  const actions: LedgerItemActionState[] = [
    { action: 'correction', disabled: isCorrectionDisabled(filing, ctx) },
    ...(ctx.hasBusiness
      ? [{ action: 'detail' as const, disabled: !ctx.isAuthorized(AuthorizedAction.DETAIL_COMMENTS) }]
      : []),
    { action: 'withdrawal', disabled: isWithdrawalDisabled(filing, ctx) },
    ...(consentedOut ? [consentedOut] : [])
  ]
  return actions.some(({ disabled }) => !disabled) ? actions : []
}
