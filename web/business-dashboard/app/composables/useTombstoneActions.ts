import type { DropdownMenuItem } from '@nuxt/ui'
import {
  BusinessHelpContact, ModalAmalgamation, ModalArReminders, ModalComment, ModalDissolution
} from '#components'

/** The tombstone's links and More Actions menu for the loaded business. */
export const useTombstoneActions = () => {
  const t = useNuxtApp().$i18n.t
  const rtc = useRuntimeConfig().public
  const overlay = useOverlay()
  const { errorModal } = useModal()
  const queryCache = useQueryCache()
  const businessStore = useBusinessStore()
  const { business, businessName } = storeToRefs(businessStore)
  const permissionsStore = useBusinessPermissionsStore()
  const businessService = useBusinessService()
  const dashboardService = useDashboardService()
  const dashboardQuery = useDashboardQuery()
  const { isFlagListed, isFlagOn } = useDashboardFlags()
  const { can, isManagedInColin, isVisible, resolve } = useDashboardActions()
  const { goToFiling, isMigrated, routeUrl } = useFilingRoutes()

  const commentModal = overlay.create(ModalComment)
  const arRemindersModal = overlay.create(ModalArReminders)
  const amalgamationModal = overlay.create(ModalAmalgamation)
  const dissolutionModal = overlay.create(ModalDissolution)

  const businessId = computed(() => business.value?.identifier || '')
  const legalType = computed(() => business.value?.legalType)
  const hasActions = computed(() => !!business.value && !isManagedInColin.value)

  // non-staff must not call /comments
  const isStaffCommenter = computed(() => permissionsStore.isAuthorized(AuthorizedAction.STAFF_COMMENTS))
  const { data: comments } = dashboardQuery.businessComments(businessId, isStaffCommenter)

  const hasComments = computed(() => hasActions.value && isStaffCommenter.value)
  const hasColinLink = computed(() => !!business.value && isManagedInColin.value)
  const hasBusinessInfo = computed(() => hasActions.value && business.value?.state !== EntityState.HISTORICAL)
  const hasSummary = computed(() =>
    hasActions.value && isFlagListed(LDFlag.SupportedBusinessSummaryEntities, legalType.value)
  )
  const isSummaryEnabled = computed(() => isFlagListed(LDFlag.EnabledBusinessSummaryEntities, legalType.value))

  async function openComments() {
    const id = businessId.value
    await commentModal.open({
      comments: comments.value || [],
      // the saved comment is added to the list: no refetch
      save: async (comment) => {
        const saved = await dashboardService.postBusinessComment(id, comment)
        queryCache.setQueryData(
          dashboardQuery.keys.businessComments(id),
          (current: BusinessComment[] = []) => [saved.comment, ...current]
        )
      }
    }).result
  }

  function goToBusinessInfo() {
    const action = resolve('businessInformation')
    return goToFiling(action === 'firmChange' || action === 'specialResolution' ? action : 'alteration')
  }

  async function downloadSummary() {
    const id = businessId.value
    try {
      const summary = await businessService.getDocument(
        `${rtc.businessApiUrl}${rtc.businessApiVersion}/businesses/${id}/documents/summary`
      )
      downloadFile(summary, getSummaryFilename(id, getToday()))
    } catch (e) {
      console.error('Failed to download the business summary.', e)
      errorModal.open({
        buttons: [{ label: t('label.close'), shouldClose: true }],
        contactInfo: h(BusinessHelpContact),
        error: { statusCode: 500 },
        i18nPrefix: 'modal.error.documentDownload'
      })
    }
  }

  /** Saves the voluntary dissolution draft, then opens it. */
  async function dissolve() {
    const current = business.value as BusinessData
    const offices = await businessService.getAddresses(current.identifier)
    await dashboardService.createDraftFiling(current, FilingType.DISSOLUTION, {
      custodialOffice: getCustodialOffice(offices, current.legalType),
      dissolutionType: FilingSubType.DISSOLUTION_VOLUNTARY
    })
    await goToFiling('voluntaryDissolution')
  }

  function openDissolution() {
    dissolutionModal.open({
      confirm: dissolve,
      legalType: legalType.value,
      name: businessName.value || '',
      notInGoodStanding: !business.value?.goodStanding
        && !permissionsStore.isAuthorized(AuthorizedAction.OVERRIDE_NIGS)
    })
  }

  function openAmalgamation() {
    amalgamationModal.open({ name: businessName.value || '', to: routeUrl('amalgamation') })
  }

  const onSelect: Record<TombstoneMenuAction, () => unknown> = {
    agmExtension: () => goToFiling('agmExtension', { isMigrated: isMigrated('migrated-agm-extension') }),
    agmLocationChange: () =>
      goToFiling('agmLocationChange', { isMigrated: isMigrated('migrated-agm-location-change') }),
    amalgamation: openAmalgamation,
    arReminders: () => arRemindersModal.open({ businessId: businessId.value }),
    consentAmalgamationOut: () => goToFiling('consentAmalgamationOut'),
    consentContinuationOut: () => goToFiling('consentContinuationOut'),
    delayDissolution: () => goToFiling('delayDissolution'),
    digitalCredentials: () => goToFiling('digitalCredentials'),
    viewAccess: () => goToFiling('viewAccess'),
    voluntaryDissolution: openDissolution
  }

  const menu = computed<DropdownMenuItem[][]>(() => {
    if (!hasActions.value) {
      return []
    }
    const groups = getTombstoneMenu({
      allowedActions: (business.value as BusinessData).allowedActions,
      can,
      isAdminFrozen: !!business.value?.adminFreeze,
      isAuthorized: permissionsStore.isAuthorized,
      isFlagOn,
      isVisible
    })
    return groups.map(group => group.map(({ disabled, name, tooltip }) => ({
      disabled,
      label: t(`tombstone.menu.${name}`),
      name,
      onSelect: onSelect[name],
      tooltip: t(tooltip)
    })))
  })

  return {
    comments,
    downloadSummary,
    goToBusinessInfo,
    hasBusinessInfo,
    hasColinLink,
    hasComments,
    hasSummary,
    isBusinessInfoEnabled: computed(() => can('businessInformation')),
    isSummaryEnabled,
    menu,
    openComments
  }
}
