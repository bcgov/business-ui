import { BusinessHelpContact, ModalConfirm } from '#components'

/** The To Do list: unfinished filings, filings the business must make and other accounts' access requests. */
export const useDashboardTodos = () => {
  const t = useNuxtApp().$i18n.t
  const rtc = useRuntimeConfig().public
  const route = useRoute()
  const overlay = useOverlay()
  const { errorModal } = useModal()
  const accountStore = useConnectAccountStore()
  const businessStore = useBusinessStore()
  const { business, businessIdentifier } = storeToRefs(businessStore)
  const bootstrapStore = useBusinessBootstrapStore()
  const permissionsStore = useBusinessPermissionsStore()
  const businessService = useBusinessService()
  const service = useDashboardService()
  const dashboardQuery = useDashboardQuery()
  const { can, isManagedInColin } = useDashboardActions()
  const { getFlag, isFlagListed } = useDashboardFlags()
  const { isDirectorChangeMigrated, isMigrated, toUrl } = useFilingRoutes()
  const { getFilingName } = useFiling()
  const refresh = useDashboardRefresh()

  const confirmModal = overlay.create(ModalConfirm)
  const identifier = () => businessIdentifier.value || ''
  const tempIdentifier = route.params.businessId as string

  const { data: taskData, isPending: isTasksPending } = useBusinessQuery().tasks(
    identifier,
    { enabled: () => !!businessIdentifier.value }
  )

  // the ledger is already loaded for the history
  const { data: ledger } = useBusinessQuery().ledger(
    identifier,
    undefined,
    { enabled: () => !!businessIdentifier.value }
  )

  const isAgmExtensionInReview = computed(() => !!ledger.value?.filings?.some(({ name, status }) =>
    name === FilingType.AGM_EXTENSION && status === FilingStatus.AWAITING_REVIEW
  ))

  // a temp registration has no tasks: its own filing is the to-do, or once filed, a withdrawal started on it
  const tasks = computed<TaskItem[]>(() => {
    if (businessIdentifier.value) {
      return taskData.value?.tasks || []
    }
    const bootstrapFiling = bootstrapStore.bootstrapFiling?.filing
    const filing = bootstrapStore.isTodo
      ? bootstrapFiling as TaskTodo | undefined
      : getUnfiledWithdrawal(bootstrapFiling)
    return filing ? [{ enabled: true, order: 0, task: { filing } }] : []
  })

  const payErrorCodes = computed(() => getPayErrorCodes(tasks.value))
  const { data: payErrors, isPending: isPayErrorsPending } = dashboardQuery.payErrors(payErrorCodes)

  const {
    data: affiliationRequests,
    error: affiliationRequestsError,
    refetch: refetchAffiliationRequests
  } = dashboardQuery.affiliationRequests(identifier, () => accountStore.currentAccount.id)

  const isBaseCompany = computed(() => !!businessIdentifier.value && businessStore.isBaseCompany())
  const legalType = computed(() => business.value?.legalType || bootstrapStore.bootstrapLegalType)

  const context = computed<TodoContext>(() => ({
    business: businessIdentifier.value ? business.value as BusinessData : undefined,
    can,
    corpDescription: getCorpFullDescription(legalType.value as CorpTypeCd),
    // a filing with no name gets its type in words
    filingName: (type, subType, year, status) => getFilingName(type, subType, year, status) || camelCaseToWords(type),
    isAgmExtensionInReview: isAgmExtensionInReview.value,
    isAuthorized: permissionsStore.isAuthorized,
    isAuthorizedForFiling: type => permissionsStore.isAuthorizedByFilingType(type),
    isBaseCompany: isBaseCompany.value,
    isCourtOrderMigrated: isBaseCompany.value && isMigrated('migrated-court-order'),
    isFirm: !!businessIdentifier.value && businessStore.isFirm(),
    isManagedInColin: isManagedInColin.value,
    nameRequest: bootstrapStore.linkedNr,
    payErrors: payErrors.value || {},
    t
  }))

  const routeContext = computed<TodoRouteContext>(() => ({
    identifier: identifier(),
    isCorrectionMigrated: (filingType, filingSubType) => {
      if (!isBaseCompany.value || !filingType) {
        return false
      }
      const targets = getSupportedFilingsConfig(
        filingType,
        filingSubType,
        getFlag<SupportedFilingsConfig>(LDFlag.SupportedFilingsConfig)
      )
      // correcting a correction: where the correction itself is filed decides
      return (filingType === FilingType.CORRECTION ? targets.filing : targets.correction) === 'modern'
    },
    isLegalTypeListed: flag => isFlagListed(flag, legalType.value),
    migrated: {
      agmExtension: isMigrated('migrated-agm-extension'),
      agmLocationChange: isMigrated('migrated-agm-location-change'),
      annualReport: isBaseCompany.value && isMigrated('migrated-annual-report'),
      courtOrder: context.value.isCourtOrderMigrated,
      directorChange: isDirectorChangeMigrated.value
    },
    tempIdentifier
  }))

  const getRoute = (todo: DashboardTodo) => todo.button?.action === 'file' || todo.button?.action === 'resume'
    ? getTodoRoute(todo.button.action, todo, routeContext.value)
    : undefined

  /** A File / Resume button with nowhere to go is disabled. */
  const withRoute = (todo: DashboardTodo): DashboardTodo => {
    const opensFiling = todo.button?.action === 'file' || todo.button?.action === 'resume'
    return opensFiling && !getRoute(todo)
      ? { ...todo, button: { ...todo.button!, disabled: true } }
      : todo
  }

  const todos = computed<DashboardTodo[]>(() => [
    ...(affiliationRequests.value || []).map(invitation => buildAffiliationTodo(invitation, t)),
    ...buildTodos(tasks.value, context.value).map(withRoute)
  ])

  const isPending = computed(() => !!businessIdentifier.value
    && (isTasksPending.value || (!!payErrorCodes.value.length && isPayErrorsPending.value))
  )

  const showError = (i18nPrefix: string, error: unknown) => errorModal.open({
    buttons: [{ label: t('label.close'), shouldClose: true }],
    contactInfo: permissionsStore.isAuthorized(AuthorizedAction.NO_CONTACT_INFO) ? undefined : h(BusinessHelpContact),
    error,
    i18nPrefix
  })

  watch(affiliationRequestsError, (error) => {
    if (error) {
      console.error('Failed to load the affiliation requests.', error)
      showError('modal.error.todo.loadAffiliations', error)
    }
  })

  /** Accepts or refuses another account's request to manage the business. */
  async function answerAffiliationRequest(todo: DashboardTodo, isAuthorized: boolean) {
    try {
      await service.answerAffiliationRequest(todo.affiliation!.id, isAuthorized)
      await refetchAffiliationRequests()
    } catch (error) {
      console.error('Failed to answer the affiliation request.', error)
      showError('modal.error.todo.answerAffiliation', error)
    }
  }

  function resumePayment(todo: DashboardTodo) {
    const { origin, pathname } = window.location
    const returnUrl = encodeURIComponent(`${origin}${pathname}?filing_id=${todo.filingId}`)
    return navigateTo(`${rtc.authWebUrl}makepayment/${todo.paymentToken}/${returnUrl}`, { external: true })
  }

  async function deleteDraft(todo: DashboardTodo) {
    await businessService.deleteFiling(identifier() || tempIdentifier, todo.filingId!)
    // the temp registration is gone with its draft: leave for the list of businesses
    if (!businessIdentifier.value && todo.name !== FilingType.NOTICE_OF_WITHDRAWAL) {
      await navigateTo(toUrl({ app: 'brd', path: '' }), { external: true })
      return
    }
    confirmModal.close()
    await refresh()
  }

  async function cancelPayment(todo: DashboardTodo) {
    await service.cancelPayment(identifier() || tempIdentifier, todo.filingId!)
    confirmModal.close()
    await refresh()
  }

  const confirm = (group: 'cancelPayment' | 'deleteDraft', todo: DashboardTodo, action: () => Promise<void>) =>
    confirmModal.open({
      cancelLabel: t(`modal.todo.${group}.cancel`),
      confirm: action,
      confirmLabel: t(`modal.todo.${group}.confirm`),
      description: t(`modal.todo.${group}.description`, { name: todo.displayName }),
      errorText: t(`modal.todo.${group}.error`),
      name: group,
      title: t(`modal.todo.${group}.title`)
    })

  /** Runs the to-do's button or its drop-down item. */
  function run(todo: DashboardTodo, action: TodoAction) {
    switch (action) {
      case 'cancelPayment':
        return confirm('cancelPayment', todo, () => cancelPayment(todo))
      case 'delete':
        return confirm('deleteDraft', todo, () => deleteDraft(todo))
      case 'refresh':
        return refresh()
      case 'resumePayment':
        return resumePayment(todo)
      default: {
        const filingRoute = getRoute(todo)
        return filingRoute ? navigateTo(toUrl(filingRoute), { external: true }) : undefined
      }
    }
  }

  return { answerAffiliationRequest, isPending, run, todos }
}
