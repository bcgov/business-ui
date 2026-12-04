import { DateTime } from 'luxon'

/** Migrated entity types with no annual reports in LEAR: the goodStanding flag does not apply to them */
const GOOD_STANDING_EXEMPT_TYPES = [
  CorpTypeCd.CEMETERY,
  CorpTypeCd.LIBRARY,
  CorpTypeCd.PARISHES,
  CorpTypeCd.PENSION_FUND_SOCIETY,
  CorpTypeCd.RAILWAYS,
  CorpTypeCd.SOCIETY_BRANCH,
  CorpTypeCd.TRAMWAYS,
  CorpTypeCd.XPRO_COOP
]

/** Manages business data */
export const useBusinessStore = defineStore('business-store', () => {
  const service = useBusinessService()

  const business = shallowRef<BusinessDataPublic | BusinessData | undefined>(undefined)
  const businessContact = shallowRef<ContactPoint | undefined>(undefined)
  const businessFolio = ref('')

  const businessIdentifier = computed(() => business.value?.identifier)

  const businessName = computed(() => {
    if (!business.value) {
      return undefined
    }
    const isSolePropOrGp = (
      business.value.legalType === CorpTypeCd.SOLE_PROP
      || business.value.legalType === CorpTypeCd.PARTNERSHIP
    )
    if (business.value.alternateNames && isSolePropOrGp) {
      const alternateName = business.value.alternateNames
        .find(alternateName => alternateName.identifier === businessIdentifier.value)
      return alternateName?.name || business.value.legalName
    }
    return business.value.legalName
  })

  const { t } = useNuxtApp().$i18n
  const unknownText = `[${t('text.unknown')}]`

  const businessAlerts = computed(() => {
    const allWarnings = business.value?.warnings || []
    const alertList: BusinessAlertItem[] = []

    if (business.value?.adminFreeze) {
      alertList.push({
        alertType: BusinessAlert.FROZEN,
        contentExtra: [{ path: 'default' }],
        icon: 'i-mdi-alert',
        label: t(`businessAlert.${BusinessAlert.FROZEN}.label`),
        showContact: true,
        ui: { leadingIcon: 'text-warning' }
      })
    }

    const liquidationWarning = allWarnings.find(item => item.warningType === ApiWarningType.LIQUIDATION)
    const liquidationNextReportDate = liquidationWarning?.data?.nextLiquidationReportMinDate
      ? new Date(liquidationWarning.data.nextLiquidationReportMinDate)
      : undefined
    const isLiquidationOverdue = !!liquidationNextReportDate
      && !Number.isNaN(liquidationNextReportDate.getTime())
      && new Date() > liquidationNextReportDate

    const hasLiquidationWarning = liquidationWarning || business.value?.inLiquidation
    if (hasLiquidationWarning) {
      const nextReportDate = liquidationNextReportDate
      const date = nextReportDate ? toFormattedDateStr(nextReportDate, DateTime.DATE_FULL) : undefined
      const entityType = isBaseCompany()
        ? t('businessConfig.corp.entityTitle')
        : t(`businessConfig.${business.value?.legalType}.entityTitle`, unknownText)
      alertList.push({
        alertType: BusinessAlert.LIQUIDATION,
        contentExtra: [{ path: 'default' }],
        date: date || unknownText,
        entityType,
        icon: 'i-mdi-alert',
        label: t(`businessAlert.${BusinessAlert.LIQUIDATION}.label`, { entityType }),
        showContact: true,
        ui: { leadingIcon: 'text-error' }
      })
    }

    if (
      !hasLiquidationWarning
      && (allWarnings.some(item => item.warningType === ApiWarningType.INVOLUNTARY_DISSOLUTION)
        || business.value?.inDissolution)
    ) {
      const warning = allWarnings.find(item =>
        item.warningType?.includes(ApiWarningType.INVOLUNTARY_DISSOLUTION)
      )
      const dissolutionDate = toDate(warning?.data?.targetDissolutionDate || '')
      const date = dissolutionDate ? toFormattedDateStr(dissolutionDate, DateTime.DATE_FULL) : undefined

      const maxUserDelaysReached = (warning?.data?.userDelays || 0) > 1
      const contentExtra = [{
        path: maxUserDelaysReached ? 'maxDelaysReached' : 'default',
        link: { path: 'emailLink', to: 'emailTo' }
      }]
      alertList.push({
        alertType: BusinessAlert.DISSOLUTION,
        contentExtra,
        contentPath: warning?.data?.overdueTransition ? 'content.ta' : 'content.ars',
        date: date || unknownText,
        icon: 'i-mdi-alert',
        label: t(`businessAlert.${BusinessAlert.DISSOLUTION}.label`),
        showContact: false,
        ui: { leadingIcon: 'text-error' }
      })
    }

    // NOTES: The API will only return 1 good standing warning even if there are multiple reasons for it
    const canShowGoodStanding = !hasLiquidationWarning || isLiquidationOverdue
    const goodStandingWarning = allWarnings.find(item => item.warningType === ApiWarningType.NOT_IN_GOOD_STANDING)
    const hasGoodStandingFlag = business.value?.goodStanding === false && !isLegalType(GOOD_STANDING_EXEMPT_TYPES)
    const hasGoodStandingWarning = hasGoodStandingFlag || !!goodStandingWarning
    if (canShowGoodStanding && hasGoodStandingWarning) {
      const hasTransitionCode = [
        ApiWarningCode.TRANSITION_NOT_FILED,
        ApiWarningCode.TRANSITION_NOT_FILED_AFTER_12_MONTH_RESTORATION
      ].includes(goodStandingWarning?.code as ApiWarningCode)
      const alertType = hasTransitionCode && !hasLiquidationWarning
        ? BusinessAlert.TRANSITIONREQUIRED
        : BusinessAlert.GOODSTANDING
      const contentPath = hasLiquidationWarning
        ? 'standingDueToLiquidation'
        : undefined
      alertList.push({
        alertType,
        contentExtra: [{ path: 'default' }],
        contentPath,
        icon: 'i-mdi-alert',
        label: t(`businessAlert.${alertType}.label`),
        showContact: true,
        ui: { leadingIcon: 'text-warning' }
      })
    }

    if (allWarnings.some(item => item.warningType === ApiWarningType.COMPLIANCE)) {
      alertList.push({
        alertType: BusinessAlert.COMPLIANCE,
        contentExtra: [],
        icon: 'i-mdi-alert',
        label: t(`businessAlert.${BusinessAlert.COMPLIANCE}.label`),
        showContact: true,
        ui: { leadingIcon: 'text-warning' }
      })
    }

    const amalgWarning = allWarnings.find(
      item => item.warningType?.includes(ApiWarningType.FUTURE_EFFECTIVE_AMALGAMATION))
    if (amalgWarning) {
      const amalDate = amalgWarning.data?.amalgamationDate
        ? new Date(amalgWarning.data.amalgamationDate)
        : undefined
      const displayDate = amalDate ? toFormattedDateStr(amalDate, DateTime.DATE_FULL) : unknownText
      const amalgData = amalgWarning.data || {}
      alertList.push({
        alertType: BusinessAlert.AMALGAMATION,
        amalgamation: {
          businesses: (amalgData.amalgamatingBusinesses || []).map(({ identifier, legalName, name }) => ({
            identifier,
            isCurrent: identifier === business.value?.identifier,
            name: name || legalName
          })),
          filingId: amalgData.filingId,
          resultingIdentifier: amalgData.resultingBusinessIdentifier,
          resultingName: amalgData.resultingBusinessName
        },
        contentExtra: [],
        icon: 'i-mdi-alert',
        label: t(`businessAlert.${BusinessAlert.AMALGAMATION}.label`, { date: displayDate }),
        showContact: true,
        ui: { leadingIcon: 'text-warning' }
      })
    }

    if (allWarnings.some(item => item.warningType === ApiWarningType.MISSING_REQUIRED_BUSINESS_INFO)) {
      alertList.push({
        alertType: BusinessAlert.MISSINGINFO,
        contentExtra: [{ path: 'default' }],
        icon: 'i-mdi-alert',
        label: t(`businessAlert.${BusinessAlert.MISSINGINFO}.label`),
        showContact: true,
        ui: { leadingIcon: 'text-warning' }
      })
    }

    return alertList
  })

  async function init(identifier: string, slim = false, publicData = false, force = false, includeContact = false) {
    const [
      businessResp,
      contactResp
    ] = await Promise.all([
      service.getBusiness(identifier, slim, publicData, force),
      includeContact ? service.getAuthInfo(identifier, force) : undefined
    ])

    business.value = businessResp
    businessContact.value = contactResp?.contacts[0]
    businessFolio.value = contactResp?.folioNumber || ''
  }

  function isAllowedFiling(filingType: FilingType, filingSubType?: string) {
    const allowedFilings = (business.value as BusinessData)?.allowedActions?.filing.filingTypes
    const allowedFiling = allowedFilings.find(f => f.name === filingType && f.type === filingSubType)
    const allowed = !!allowedFiling
    if (!allowed) {
      /* eslint-disable-next-line max-len */
      logDevOnly(`filingType: ${filingType}${filingSubType ? `, subType: ${filingSubType}` : ''} not in businesses allowedActions list.`)
    }
    return allowed
  }

  /** Whether the entity belongs to one of the passed-in legal types */
  function isLegalType(legalTypes: CorpTypeCd[]): boolean {
    return legalTypes.includes(business.value?.legalType as CorpTypeCd)
  }

  /** Whether the entity is a Sole Proprietorship or General Partnership. */
  function isFirm(): boolean {
    return isLegalType([CorpTypeCd.SOLE_PROP, CorpTypeCd.PARTNERSHIP])
  }

  /** Whether the entity is a base company (BC/BEN/CC/ULC or C/CBEN/CCC/CUL). */
  function isBaseCompany(): boolean {
    return isLegalType([
      CorpTypeCd.BC_COMPANY,
      CorpTypeCd.BENEFIT_COMPANY,
      CorpTypeCd.BC_CCC,
      CorpTypeCd.BC_ULC_COMPANY,
      CorpTypeCd.CONTINUE_IN,
      CorpTypeCd.BEN_CONTINUE_IN,
      CorpTypeCd.CCC_CONTINUE_IN,
      CorpTypeCd.ULC_CONTINUE_IN
    ])
  }

  function $reset() {
    business.value = undefined
    businessContact.value = undefined
  }

  return {
    business,
    businessAlerts,
    businessContact,
    businessFolio,
    businessIdentifier,
    businessName,
    init,
    isAllowedFiling,
    isLegalType,
    isFirm,
    isBaseCompany,
    $reset
  }
})
