/** Urls for the filings the dashboard starts in the other filing apps. */
export const useFilingRoutes = () => {
  const rtc = useRuntimeConfig().public
  const accountStore = useConnectAccountStore()
  const businessStore = useBusinessStore()
  const { isFlagListed } = useDashboardFlags()

  const baseUrls: Record<FilingRouteApp, string> = {
    brd: rtc.brdUrl,
    corps: rtc.businessCorpsUrl,
    create: rtc.businessCreateUrl,
    edit: rtc.businessEditUrl,
    filings: rtc.businessFilingsUrl,
    personRoles: rtc.personRolesUrl
  }
  const identifier = computed(() => businessStore.businessIdentifier || '')

  const toUrl = (route: FilingRoute) =>
    toFilingUrl(route, baseUrls[route.app], identifier.value, accountStore.currentAccount.id)

  /** Whether the `enable-new-feature` flag lists the migrated filing. */
  const isMigrated = (feature: string) => isFlagListed(LDFlag.EnableNewFeature, feature)

  const isDirectorChangeMigrated = computed(() => {
    if (businessStore.isBaseCompany()) {
      return isMigrated('migrated-director-change')
    }
    return businessStore.isLegalType([CorpTypeCd.COOP]) && isMigrated('migrated-director-change-coop')
  })

  const addressChangeUrl = computed(() => toUrl(getAddressChangeRoute(identifier.value, businessStore.isFirm())))
  const partyChangeUrl = computed(() =>
    toUrl(getPartyChangeRoute(identifier.value, businessStore.isFirm(), isDirectorChangeMigrated.value))
  )

  const routeUrl = (name: FilingRouteName, ctx: Partial<FilingRouteContext> = {}) =>
    toUrl(FILING_ROUTES[name]({ identifier: identifier.value, isFirm: businessStore.isFirm(), ...ctx }))

  /** Opens the filing's app in the same tab. */
  const goToFiling = (name: FilingRouteName, ctx?: Partial<FilingRouteContext>) =>
    navigateTo(routeUrl(name, ctx), { external: true })

  return { addressChangeUrl, goToFiling, isDirectorChangeMigrated, isMigrated, partyChangeUrl, routeUrl, toUrl }
}
