/** Urls for the filings the dashboard starts in the other filing apps. */
export const useFilingRoutes = () => {
  const rtc = useRuntimeConfig().public
  const accountStore = useConnectAccountStore()
  const businessStore = useBusinessStore()
  const { isFlagListed } = useDashboardFlags()

  const baseUrls: Record<FilingRouteApp, string> = {
    edit: rtc.businessEditUrl,
    filings: rtc.businessFilingsUrl,
    personRoles: rtc.personRolesUrl
  }
  const identifier = computed(() => businessStore.businessIdentifier || '')

  const toUrl = (route: FilingRoute) =>
    toFilingUrl(route, baseUrls[route.app], identifier.value, accountStore.currentAccount.id)

  const isDirectorChangeMigrated = computed(() => {
    if (businessStore.isBaseCompany()) {
      return isFlagListed(LDFlag.EnableNewFeature, 'migrated-director-change')
    }
    return businessStore.isLegalType([CorpTypeCd.COOP])
      && isFlagListed(LDFlag.EnableNewFeature, 'migrated-director-change-coop')
  })

  const addressChangeUrl = computed(() => toUrl(getAddressChangeRoute(identifier.value, businessStore.isFirm())))
  const partyChangeUrl = computed(() =>
    toUrl(getPartyChangeRoute(identifier.value, businessStore.isFirm(), isDirectorChangeMigrated.value))
  )

  return { addressChangeUrl, partyChangeUrl }
}
