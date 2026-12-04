/** Whether the dashboard's actions are shown and enabled, from the one action table. */
export const useDashboardActions = () => {
  const businessStore = useBusinessStore()
  const { business } = storeToRefs(businessStore)
  const permissionsStore = useBusinessPermissionsStore()
  const { isFlagListed, isFlagOn } = useDashboardFlags()
  const { data: couldFileFilings } = useDashboardQuery().couldFile(
    () => business.value?.legalType || '',
    () => business.value?.state || ''
  )

  const ctx: ActionContext = {
    isAuthorized: permissionsStore.isAuthorized,
    isFlagOn,
    isLegalTypeListed: flag => isFlagListed(flag, business.value?.legalType)
  }

  const allowedFilings = computed<ActionFiling[]>(
    () => (business.value as BusinessData | undefined)?.allowedActions?.filing?.filingTypes || []
  )

  const resolve = (action: DashboardAction | EntityAction): DashboardAction => action in ACTION_TABLE
    ? action as DashboardAction
    : resolveEntityAction(action as EntityAction, businessStore.isFirm(), businessStore.isLegalType([CorpTypeCd.COOP]))

  /** The action applies to this kind of business in its state: show it. */
  const isVisible = (action: DashboardAction | EntityAction) =>
    isActionPermitted(resolve(action), couldFileFilings.value || [], ctx)

  /** This business may file it now: enable it. */
  const can = (action: DashboardAction | EntityAction) => isActionPermitted(resolve(action), allowedFilings.value, ctx)

  /** The business is still managed in COLIN: the dashboard offers no actions for it. */
  const isManagedInColin = computed(() =>
    isFlagListed(LDFlag.BusinessesToManageInColin, business.value?.identifier)
  )

  return { can, isManagedInColin, isVisible, resolve }
}
