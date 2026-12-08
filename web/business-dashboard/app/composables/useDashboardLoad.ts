import type { RouteLocationRaw } from 'vue-router'

const OUTDATED_TOAST_ID = 'outdated-data'

/** Loads the business (or temp registration) behind the dashboard and watches it for outside changes. */
export const useDashboardLoad = () => {
  const t = useNuxtApp().$i18n.t
  const route = useRoute()
  const localePath = useLocalePath()
  const rtc = useRuntimeConfig().public
  const toast = useToast()
  const { errorModal } = useModal()
  const service = useBusinessService()
  const businessStore = useBusinessStore()
  const bootstrapStore = useBusinessBootstrapStore()
  const permissionsStore = useBusinessPermissionsStore()
  const queryCache = useQueryCache()
  const accountStore = useConnectAccountStore()
  const { base } = useBusinessQueryKeys()

  const businessId = route.params.businessId as string
  const isTempReg = isTempRegIdentifier(businessId)
  const loading = ref(true)

  const errorPage = (query: Record<string, string> = {}): RouteLocationRaw =>
    ({ path: localePath(`/errors/entity/${businessId}`), query })

  /** Loads the temp registration; returns where to go instead when the dashboard cannot show it. */
  async function loadTempReg(force: boolean): Promise<RouteLocationRaw | undefined> {
    try {
      await bootstrapStore.init(businessId, force)
    } catch (error) {
      if (!isNameRequestError(error)) {
        throw error
      }
      return errorPage({ invalidNr: 'true' })
    }
    if (bootstrapStore.linkedNrInvalid) {
      return errorPage({
        invalidNr: 'true',
        ...(bootstrapStore.linkedNrInvalidType ? { invalidNrType: bootstrapStore.linkedNrInvalidType } : {})
      })
    }
    // filing completed, the business exists: go to it (the marker makes its load retry a 401 or 403)
    const identifier = bootstrapStore.bootstrapIdentifier
    if (
      bootstrapStore.bootstrapFilingStatus === FilingStatus.COMPLETED
      && identifier
      && !isTempRegIdentifier(identifier)
    ) {
      return { path: localePath(`/${identifier}`), query: { ...route.query, [BOOTSTRAP_QUERY]: businessId } }
    }
  }

  async function loadBusiness(force: boolean): Promise<undefined> {
    const init = () => businessStore.init(businessId, false, false, force, true)
    await (route.query[BOOTSTRAP_QUERY] ? retryRefused(init) : init())
    // auth-web's business profile page reads the identifier from here
    sessionStorage.setItem('BUSINESS_ID', businessId)
  }

  async function checkForUpdates() {
    const latest = await service.getBusiness(businessId, true, false, true)
    const loadedAt = toDate(businessStore.business?.lastModified || '')
    const latestAt = toDate(latest.lastModified)
    if (loadedAt && latestAt && latestAt > loadedAt) {
      toast.add({
        actions: [{
          class: 'bg-default hover:bg-default active:bg-default',
          color: 'primary',
          label: t('label.refresh'),
          variant: 'outline',
          onClick: () => load(true)
        }],
        duration: 0,
        id: OUTDATED_TOAST_ID,
        orientation: 'horizontal',
        title: t('toast.outdatedData')
      })
    }
  }
  // FUTURE: detect changes to a temp registration after the dashboard loads
  const poll = useBackoffPoll(checkForUpdates)

  async function load(force = false) {
    loading.value = true
    poll.stop()
    toast.remove(OUTDATED_TOAST_ID)
    if (force) {
      // everything cached for this business: the side panel queries refetch when they next render
      queryCache.invalidateQueries({ key: [...base.value, businessId] })
    }

    const [permissions, entity] = await Promise.allSettled([
      permissionsStore.init(businessId),
      isTempReg ? loadTempReg(force) : loadBusiness(force)
    ])

    const entityError = entity.status === 'rejected' ? entity.reason : undefined
    const refusedStatus = REFUSED_STATUSES.find(status => status === getErrorStatus(entityError))
    const hasPermissions = permissions.status === 'fulfilled' && Array.isArray(permissionsStore.authorizedActions)
    // a refused entity load is reported first: an expired login fails the permissions too
    if (!hasPermissions && !refusedStatus) {
      await navigateTo(errorPage(), { replace: true })
      return
    }
    if (entity.status === 'rejected') {
      console.error('Failed to load the dashboard', entity.reason)
      loading.value = false
      await errorModal.open({
        buttons: getInitErrorButtons(getErrorStatus(entity.reason)) ?? [
          { external: true, label: t('label.exit'), to: `${rtc.registryHomeUrl}dashboard`, variant: 'outline' },
          { label: t('label.refreshPage'), onClick: () => window.location.reload() }
        ],
        error: entity.reason,
        i18nPrefix: 'modal.error.business.init'
      })
      return
    }
    // redirecting: the spinner stays up until the next page loads
    if (entity.value) {
      await navigateTo(entity.value, { replace: true })
      return
    }

    loading.value = false
    if (!isTempReg) {
      poll.start()
    }
  }

  // account switched: the stores still hold what the previous account was given (logging out clears the id)
  watch(() => accountStore.currentAccount.id, (accountId, previousId) => {
    if (accountId && previousId) {
      load()
    }
  })

  return { isTempReg, load, loading }
}
