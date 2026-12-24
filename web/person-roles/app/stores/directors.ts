import { cloneDeep } from 'es-toolkit'

export const useDirectorsStore = defineStore('directors-store', () => {
  const ld = useConnectLaunchDarkly()
  const modal = useFilingModals()
  const businessStore = useBusinessStore()
  const feeStore = useConnectFeeStore()
  const { tableState } = useManageParties()
  const { getBusinessParties } = useBusinessParty()
  const {
    formatFilingPayloadApi,
    hydratePaymentState,
    initFiling,
    saveOrSubmitFiling
  } = useFiling()

  const isStaff = useIsStaff()

  // corps configuration until init resolves the business legal type
  const config = ref<DirectorsConfig>(getDirectorsConfig())

  const { formState, initialFormState, initializing, snapshotInitialState, resetFormState } = useFilingFormState(
    () => getDirectorsSchema(isStaff.value, config.value.certify).parse({}) as DirectorsFormSchema
  )
  const initialDirectors = shallowRef<TableBusinessState<PartySchema>[]>([])
  const draftFilingState = shallowRef<CODDraftState>({} as CODDraftState)
  const businessId = ref<string>()
  const loadingDirectors = ref(false)
  let directorsRequestId = 0

  /**
   * The date the director changes take effect — required.
   * Lower bound per config.minDateSource: corps lastDirectorChangeDate (or founding when
   * `enable-backdated-cod` allows), coops latest(lastDirectorChangeDate, lastAnnualReportDate).
   * Upper bound is today.
   */
  const effectiveDate = ref<IsoDatePacific | ''>('')

  async function init(id: string, draftId?: string) {
    initializing.value = true
    // reset any previous state (ex: user switches accounts) and init loading state
    $reset()
    businessId.value = id

    const { draftFiling } = await initFiling<CODFiling>(
      id,
      FilingType.CHANGE_OF_DIRECTORS,
      { draftId, parties: { roleType: RoleType.DIRECTOR } }
    )

    if (!businessStore.business) {
      // rely on common error handling
      initializing.value = false
      return
    }

    const allowedBusinessTypes = (
      await ld.getFeatureFlag('supported-change-of-directors-entities', '', 'await')
    ).split(' ') as CorpTypeCd[]
    if (!allowedBusinessTypes.includes(businessStore.business.legalType)) {
      initializing.value = false
      await modal.openFilingNotAvailableModal()
      return
    }

    // the legal type decides the fee codes and certify convention
    config.value = getDirectorsConfig(businessStore.business.legalType)
    if (config.value.certify !== 'authorization') {
      delete formState.authorization
    }
    resetFormState()
    await syncConfiguredFee()

    if (draftFiling?.filing?.changeOfDirectors) {
      draftFilingState.value = draftFiling as CODDraftState
      hydratePaymentState(draftFiling.filing.header, formState)
      // restore the effective date from the draft header
      if (draftFiling.filing.header?.effectiveDate) {
        effectiveDate.value = (
          draftFiling.filing.header.effectiveDate.split('T')[0] ?? ''
        ) as IsoDatePacific
      }
    } else {
      // Wait for the user to select a date before loading directors.
      tableState.value = []
      initialDirectors.value = []
    }

    await snapshotInitialState()
  }

  /**
   * Load directors effective on the selected date.
   * Force a fresh request so changing the date retrieves the correct parties.
   */
  async function loadDirectorsForDate(date: IsoDatePacific) {
    if (!businessId.value || !date) {
      return
    }

    const requestId = ++directorsRequestId
    loadingDirectors.value = true

    try {
      const parties = await getBusinessParties(
        businessId.value,
        undefined,
        RoleType.DIRECTOR,
        false,
        date,
        true
      )

      // Ignore responses from earlier date selections.
      if (requestId !== directorsRequestId) {
        return
      }

      if (parties) {
        tableState.value = parties
        initialDirectors.value = cloneDeep(parties)
      }
    } finally {
      if (requestId === directorsRequestId) {
        loadingDirectors.value = false
      }
    }
  }

  /**
   * Clear the director list when the effective date is cleared.
   * Invalidate any pending requests so an earlier response cannot restore the list.
   */
  function clearDirectors() {
    directorsRequestId++
    loadingDirectors.value = false
    tableState.value = []
    initialDirectors.value = []
  }

  /**
   * initFiling resolves the fee from the i18n feeCode (the corps code) - swap in the
   * configured code when it differs (coops flow).
   */
  async function syncConfiguredFee() {
    const t = useNuxtApp().$i18n.t
    const { paidFeeCode } = config.value
    const defaultCode = t('page.changeOfDirectors.feeCode')
    if (paidFeeCode === defaultCode) {
      return
    }

    const label = t('page.changeOfDirectors.feeLabel')
    if (!feeStore.feesCached[paidFeeCode]) {
      await feeStore.initFees(
        [{ code: paidFeeCode, entityType: businessStore.business!.legalType, label }],
        { label }
      )
    }
    // the pay api lookup can fail, leaving the code uncached - keep the existing line
    if (feeStore.feesCached[paidFeeCode]) {
      feeStore.removeFee(defaultCode)
      feeStore.addReplaceFee(paidFeeCode)
    }
  }

  async function submit(isSubmission: boolean) {
    const codPayload: CODPayload = {
      relationships: formatChangeOfDirectorsRelationshipsApi(tableState.value, {
        removedCessationDate: effectiveDate.value as IsoDatePacific
      })
    }

    const headerPayload = {
      // NB: the validator requires an effective date and legal-api enforces the date-time format
      effectiveDate: toApiDateTime(effectiveDate.value as IsoDatePacific),
      ...(config.value.certify === 'authorization'
        ? { authorizationReceived: Boolean(formState.authorization?.isAuthorized) }
        : {}),
      ...formatPaymentHeaderApi(formState, isStaff.value)
    }

    const filingPayload = formatFilingPayloadApi<CODFiling>(
      businessStore.business!,
      FilingType.CHANGE_OF_DIRECTORS,
      { changeOfDirectors: codPayload },
      headerPayload
    )

    if (config.value.certify === 'authorization') {
      applyAuthorizationCertify(filingPayload.filing.header as Record<string, unknown>, isSubmission)
    }

    const filingResp = await saveOrSubmitFiling<CODFiling>(businessStore.businessIdentifier!, filingPayload, {
      isSubmission,
      draftId: draftFilingState.value?.filing?.header?.filingId
    })
    if (filingResp) {
      draftFilingState.value = filingResp as CODDraftState
    }
  }

  function $reset() {
    // invalidate any pending director requests
    directorsRequestId++
    loadingDirectors.value = false
    businessId.value = undefined

    // cleared before the reset snapshot - the sub form key is absent from the schema defaults
    formState.activeParty = undefined
    config.value = getDirectorsConfig()
    resetFormState()
    draftFilingState.value = {} as CODDraftState
    tableState.value = []
    initialDirectors.value = []
    effectiveDate.value = ''
  }

  return {
    config,
    directors: tableState,
    draftFilingState,
    effectiveDate,
    formState,
    initialDirectors,
    initialFormState,
    initializing,
    loadingDirectors,
    clearDirectors,
    isStaff,
    init,
    loadDirectorsForDate,
    submit,
    $reset
  }
})
