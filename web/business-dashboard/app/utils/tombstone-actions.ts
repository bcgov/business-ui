/** Where a business still managed in COLIN is managed. */
export const COLIN_URL = 'https://www.corporateonline.gov.bc.ca/'

// filing actions, in menu order
const FILING_ACTIONS = [
  'delayDissolution',
  'voluntaryDissolution',
  'consentAmalgamationOut',
  'consentContinuationOut',
  'agmExtension',
  'agmLocationChange',
  'amalgamation'
] as const satisfies DashboardAction[]

/** An item in the tombstone's More Actions menu. */
export type TombstoneMenuAction = typeof FILING_ACTIONS[number] | 'arReminders' | 'digitalCredentials' | 'viewAccess'

export interface TombstoneMenuItem {
  disabled: boolean
  name: TombstoneMenuAction
  /** i18n key */
  tooltip: string
}

export interface TombstoneMenuContext {
  allowedActions?: Partial<AllowedActions>
  can: (action: DashboardAction) => boolean
  isAdminFrozen: boolean
  isAuthorized: (action: AuthorizedAction) => boolean
  isFlagOn: (flag: LDFlag) => boolean
  isVisible: (action: DashboardAction) => boolean
}

const tooltipKey = (name: TombstoneMenuAction, variant = '') => `tombstone.tooltip.${name}${variant}`

const filingTooltip = (name: typeof FILING_ACTIONS[number], ctx: TombstoneMenuContext) => {
  if ((name === 'agmExtension' || name === 'agmLocationChange') && !ctx.can(name)) {
    return tooltipKey(name, 'Requirements')
  }
  return name === 'amalgamation' && ctx.isAdminFrozen ? tooltipKey(name, 'Frozen') : tooltipKey(name)
}

const always = (name: TombstoneMenuAction): TombstoneMenuItem => ({ disabled: false, name, tooltip: tooltipKey(name) })

/** The More Actions menu: filing actions, then settings; empty groups left out. */
export const getTombstoneMenu = (ctx: TombstoneMenuContext): TombstoneMenuItem[][] => {
  const filings = FILING_ACTIONS
    .filter(name => ctx.isVisible(name))
    .map(name => ({ disabled: !ctx.can(name), name, tooltip: filingTooltip(name, ctx) }))
  const hasDigitalCredentials = !!ctx.allowedActions?.digitalBusinessCard
    && ctx.isFlagOn(LDFlag.EnableDigitalCredentials)
  const hasArReminders = ctx.isFlagOn(LDFlag.EnableAnnualReportReminders)
    && ctx.isAuthorized(AuthorizedAction.AR_REMINDER_OPT_OUT)
    && !!ctx.allowedActions?.arReminder

  return [
    [...(hasDigitalCredentials ? [always('digitalCredentials')] : []), ...filings],
    [
      ...(hasArReminders ? [always('arReminders')] : []),
      ...(ctx.isFlagOn(LDFlag.EnableViewAccess) ? [always('viewAccess')] : [])
    ]
  ].filter(group => group.length)
}

// legal types with their own dissolution wording; the rest use the company wording
const DISSOLUTION_WORDING_TYPES: string[] = [CorpTypeCd.COOP, CorpTypeCd.PARTNERSHIP, CorpTypeCd.SOLE_PROP]

/** The `modal.dissolution.confirm` wording group for the legal type. */
export const getDissolutionWording = (legalType?: string) =>
  legalType && DISSOLUTION_WORDING_TYPES.includes(legalType) ? legalType : 'default'

/** The office that becomes the custodial office on dissolution: the business office for a firm. */
export const getCustodialOffice = (offices: ApiEntityOfficeAddress | undefined, legalType?: string) =>
  legalType === CorpTypeCd.SOLE_PROP || legalType === CorpTypeCd.PARTNERSHIP
    ? offices?.businessOffice
    : offices?.registeredOffice

/** The business summary's download name: `<id> Summary - <yyyy-mm-dd>.pdf`. */
export const getSummaryFilename = (identifier: string, today: string) => `${identifier} Summary - ${today}.pdf`
