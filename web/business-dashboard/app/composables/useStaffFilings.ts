/** The Add Staff Filing menu: its entries, what each one does and the staff modal it opens. */
export const useStaffFilings = () => {
  const businessStore = useBusinessStore()
  const { business } = storeToRefs(businessStore)
  const permissionsStore = useBusinessPermissionsStore()
  const { can, isManagedInColin, isVisible } = useDashboardActions()
  const { goToFiling, isMigrated } = useFilingRoutes()
  const { errorModal } = useModal()
  const { createDraftFiling } = useDashboardService()

  const openFormType = ref<StaffModalType | undefined>(undefined)

  const menu = computed<StaffMenuEntry[]>(() => isManagedInColin.value || !business.value
    ? []
    : getStaffFilingMenu({
      can,
      isFrozen: !!business.value.adminFreeze,
      isMigrated,
      isVisible,
      showGroups: permissionsStore.isAuthorized(AuthorizedAction.STAFF_FILINGS) && businessStore.isBaseCompany()
    })
  )

  /** Saves a draft, then opens its route; a failed draft shows the error modal. */
  async function startFromDraft(
    filingType: FilingType,
    data: Record<string, unknown>,
    open: (filingId: number) => unknown
  ) {
    let filingId: number
    try {
      filingId = await createDraftFiling(business.value as BusinessData, filingType, data)
    } catch (error) {
      console.error(`Failed to create the ${filingType} draft`, error)
      await errorModal.open({ error, i18nPrefix: 'modal.staffFiling.draftError' })
      return
    }
    await open(filingId)
  }

  /** Migrated base company court orders start from a draft in corps; the rest in the filings app. */
  const startCourtOrder = () => businessStore.isBaseCompany() && isMigrated('migrated-court-order')
    ? startFromDraft(FilingType.COURT_ORDER, {}, filingId =>
      goToFiling('courtOrder', { filingId, isMigrated: true }))
    : goToFiling('courtOrder')

  // full / limited: the restoration app picks the type, so the draft has none
  const startRestoration = (subType: FilingSubType | null, route: FilingRouteName) =>
    startFromDraft(FilingType.RESTORATION, { type: subType }, filingId => goToFiling(route, { filingId }))

  const groupRuns = Object.fromEntries(STAFF_FILING_GROUPS.flatMap(group =>
    group.items.map(item => [item.id, () => goToFiling(group.route, { subType: item.subType })])
  )) as Record<StaffFilingGroupAction, () => unknown>

  const runs: Record<StaffFilingAction, () => unknown> = {
    ...groupRuns,
    administrativeDissolution: () => { openFormType.value = FilingType.DISSOLUTION },
    consentAmalgamationOut: () => goToFiling('consentAmalgamationOut'),
    consentContinuationOut: () => goToFiling('consentContinuationOut'),
    courtOrder: startCourtOrder,
    delayDissolution: () => goToFiling('delayDissolution'),
    freezeUnfreeze: () => { openFormType.value = FilingType.ADMIN_FREEZE },
    limitedRestorationExtension: () =>
      startRestoration(FilingSubType.LIMITED_RESTORATION_EXTENSION, 'limitedRestorationExtension'),
    limitedRestorationToFull: () =>
      startRestoration(FilingSubType.LIMITED_RESTORATION_TO_FULL, 'limitedRestorationToFull'),
    putBackOn: () => { openFormType.value = FilingType.PUT_BACK_ON },
    recordConversion: () => goToFiling('recordConversion'),
    registrarsNotation: () => { openFormType.value = FilingType.REGISTRARS_NOTATION },
    registrarsOrder: () => { openFormType.value = FilingType.REGISTRARS_ORDER },
    restoration: () => startRestoration(null, 'restoration'),
    // only listed once migrated, so always the corps page
    staffAgmExtension: () => goToFiling('agmExtension', { isMigrated: true })
  }

  const run = (id: StaffFilingAction) => runs[id]()

  return { menu, openFormType, run }
}
