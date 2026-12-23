export interface ActionFiling {
  name: string
  /** the filing sub-type; any sub-type when omitted */
  type?: string
}

export interface ActionRule {
  authAction: AuthorizedAction
  /** list flag that must list the business's legal type */
  entityFlag?: LDFlag
  /** the business must be able to file one of these */
  filings: ActionFiling[]
  /** flag that must be on */
  flag?: LDFlag
}

export interface ActionContext {
  isAuthorized: (action: AuthorizedAction) => boolean
  isFlagOn: (flag: LDFlag) => boolean
  /** whether the list flag lists the business's legal type */
  isLegalTypeListed: (flag: LDFlag) => boolean
}

const rule = (
  authAction: AuthorizedAction,
  name: FilingType,
  types: Array<FilingSubType | undefined> = [undefined],
  flags: Pick<ActionRule, 'entityFlag' | 'flag'> = {}
): ActionRule => ({ authAction, filings: types.map(type => ({ name, type })), ...flags })

const receiverRule = (type: FilingSubType) =>
  rule(AuthorizedAction.STAFF_FILINGS, FilingType.CHANGE_OF_RECEIVERS, [type])
const liquidatorRule = (type: FilingSubType) =>
  rule(AuthorizedAction.STAFF_FILINGS, FilingType.CHANGE_OF_LIQUIDATORS, [type])

/** What each dashboard action needs: the filing, the permission and any LaunchDarkly flag. */
export const ACTION_TABLE = {
  addressChange: rule(AuthorizedAction.ADDRESS_CHANGE_FILING, FilingType.CHANGE_OF_ADDRESS),
  administrativeDissolution: rule(
    AuthorizedAction.ADMIN_DISSOLUTION_FILING,
    FilingType.DISSOLUTION,
    [FilingSubType.DISSOLUTION_ADMINISTRATIVE],
    { entityFlag: LDFlag.SupportedDissolutionEntities }
  ),
  agmExtension: rule(AuthorizedAction.AGM_EXTENSION_FILING, FilingType.AGM_EXTENSION, undefined, {
    entityFlag: LDFlag.SupportedAgmExtensionEntities
  }),
  agmLocationChange: rule(AuthorizedAction.AGM_CHG_LOCATION_FILING, FilingType.AGM_LOCATION_CHANGE, undefined, {
    entityFlag: LDFlag.SupportedAgmLocationChgEntities
  }),
  alteration: rule(AuthorizedAction.ALTERATION_FILING, FilingType.ALTERATION),
  amalgamation: rule(AuthorizedAction.AMALGAMATION_FILING, FilingType.AMALGAMATION_APPLICATION, undefined, {
    entityFlag: LDFlag.SupportedAmalgamationEntities
  }),
  amalgamationOut: rule(AuthorizedAction.STAFF_FILINGS, FilingType.AMALGAMATION_OUT, undefined, {
    entityFlag: LDFlag.SupportedAmalgamationOutEntities
  }),
  amendReceiver: receiverRule(FilingSubType.AMEND_RECEIVER),
  annualReport: rule(AuthorizedAction.ANNUAL_REPORT_FILING, FilingType.ANNUAL_REPORT),
  appointLiquidator: liquidatorRule(FilingSubType.APPOINT_LIQUIDATOR),
  appointReceiver: receiverRule(FilingSubType.APPOINT_RECEIVER),
  ceaseLiquidator: liquidatorRule(FilingSubType.CEASE_LIQUIDATOR),
  ceaseReceiver: receiverRule(FilingSubType.CEASE_RECEIVER),
  changeAddressLiquidator: liquidatorRule(FilingSubType.CHANGE_ADDRESS_LIQUIDATOR),
  changeAddressReceiver: receiverRule(FilingSubType.CHANGE_ADDRESS_RECEIVER),
  consentAmalgamationOut: rule(
    AuthorizedAction.CONSENT_AMALGAMATION_OUT_FILING,
    FilingType.CONSENT_AMALGAMATION_OUT,
    undefined,
    { entityFlag: LDFlag.SupportedConsentAmalgamationOutEntities }
  ),
  consentContinuationOut: rule(
    AuthorizedAction.CONSENT_CONTINUATION_OUT_FILING,
    FilingType.CONSENT_CONTINUATION_OUT,
    undefined,
    { entityFlag: LDFlag.SupportedConsentContinuationOutEntities }
  ),
  continuationOut: rule(AuthorizedAction.STAFF_FILINGS, FilingType.CONTINUATION_OUT, undefined, {
    entityFlag: LDFlag.SupportedContinuationOutEntities
  }),
  correction: rule(AuthorizedAction.CORRECTION_FILING, FilingType.CORRECTION, undefined, {
    entityFlag: LDFlag.SupportedCorrectionEntities
  }),
  courtOrder: rule(AuthorizedAction.COURT_ORDER_FILING, FilingType.COURT_ORDER),
  delayDissolution: rule(
    AuthorizedAction.DISSOLUTION_DELAY_FILING,
    FilingType.DISSOLUTION,
    [FilingSubType.DISSOLUTION_DELAY]
  ),
  directorChange: rule(AuthorizedAction.DIRECTOR_CHANGE_FILING, FilingType.CHANGE_OF_DIRECTORS),
  firmChange: rule(AuthorizedAction.FIRM_CHANGE_FILING, FilingType.CHANGE_OF_REGISTRATION),
  // covers both freeze and unfreeze
  freezeUnfreeze: rule(AuthorizedAction.STAFF_FILINGS, FilingType.ADMIN_FREEZE),
  intentToLiquidate: liquidatorRule(FilingSubType.INTENT_TO_LIQUIDATE),
  limitedRestorationExtension: rule(
    AuthorizedAction.RESTORATION_REINSTATEMENT_FILING,
    FilingType.RESTORATION,
    [FilingSubType.LIMITED_RESTORATION_EXTENSION],
    { entityFlag: LDFlag.SupportedRestorationEntities }
  ),
  limitedRestorationToFull: rule(
    AuthorizedAction.RESTORATION_REINSTATEMENT_FILING,
    FilingType.RESTORATION,
    [FilingSubType.LIMITED_RESTORATION_TO_FULL],
    { entityFlag: LDFlag.SupportedRestorationEntities }
  ),
  liquidationReport: liquidatorRule(FilingSubType.LIQUIDATION_REPORT),
  putBackOn: rule(AuthorizedAction.STAFF_FILINGS, FilingType.PUT_BACK_ON, undefined, {
    entityFlag: LDFlag.SupportedPutBackOnEntities
  }),
  recordConversion: rule(AuthorizedAction.FIRM_CONVERSION_FILING, FilingType.CONVERSION),
  registrarsNotation: rule(AuthorizedAction.STAFF_FILINGS, FilingType.REGISTRARS_NOTATION),
  registrarsOrder: rule(AuthorizedAction.STAFF_FILINGS, FilingType.REGISTRARS_ORDER),
  // full or limited restoration (not an extension or a conversion to full)
  restoration: rule(
    AuthorizedAction.RESTORATION_REINSTATEMENT_FILING,
    FilingType.RESTORATION,
    [FilingSubType.FULL_RESTORATION, FilingSubType.LIMITED_RESTORATION],
    { entityFlag: LDFlag.SupportedRestorationEntities }
  ),
  reviewImportedData: rule(AuthorizedAction.REVIEW_IMPORTED_DATA_FILING, FilingType.REVIEW_IMPORTED_DATA),
  specialResolution: rule(AuthorizedAction.SPECIAL_RESOLUTION_FILING, FilingType.SPECIAL_RESOLUTION, undefined, {
    flag: LDFlag.SpecialResolutionUIEnabled
  }),
  // the staff menu's entry: no entity flag, so staff keep it when the public action is off for the legal type
  staffAgmExtension: rule(AuthorizedAction.STAFF_FILINGS, FilingType.AGM_EXTENSION),
  transition: rule(AuthorizedAction.TRANSITION_FILING, FilingType.TRANSITION),
  voluntaryDissolution: rule(
    AuthorizedAction.VOLUNTARY_DISSOLUTION_FILING,
    FilingType.DISSOLUTION,
    [FilingSubType.DISSOLUTION_VOLUNTARY],
    { entityFlag: LDFlag.SupportedDissolutionEntities }
  )
} satisfies Record<string, ActionRule>

export type DashboardAction = keyof typeof ACTION_TABLE

/** Actions whose filing depends on the kind of business. */
export type EntityAction = 'businessInformation' | 'changeAddress' | 'changeDirectors'

/** The table action behind an entity-dependent one. */
export const resolveEntityAction = (action: EntityAction, isFirm: boolean, isCoop: boolean): DashboardAction => {
  if (isFirm) {
    return 'firmChange'
  }
  if (action === 'businessInformation') {
    return isCoop ? 'specialResolution' : 'alteration'
  }
  return action === 'changeAddress' ? 'addressChange' : 'directorChange'
}

export const isFilingListed = (filings: ActionFiling[], wanted: ActionFiling) =>
  filings.some(filing => filing.name === wanted.name && (wanted.type === undefined || filing.type === wanted.type))

/** Whether the action's flags, permission and filing (against the given filing list) all pass. */
export const isActionPermitted = (action: DashboardAction, filings: ActionFiling[], ctx: ActionContext): boolean => {
  const { authAction, entityFlag, filings: wanted, flag }: ActionRule = ACTION_TABLE[action]
  return (!flag || ctx.isFlagOn(flag))
    && (!entityFlag || ctx.isLegalTypeListed(entityFlag))
    && ctx.isAuthorized(authAction)
    && wanted.some(filing => isFilingListed(filings, filing))
}
