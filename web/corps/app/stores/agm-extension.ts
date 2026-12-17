import { DateTime } from 'luxon'

export const useAgmExtensionStore = defineStore('agm-extension-store', () => {
  const { formatFilingPayloadApi, initFiling, saveOrSubmitFiling } = useFiling()
  const businessStore = useBusinessStore()
  const isStaff = useIsStaff()

  const { formState, initialFormState, initializing, snapshotInitialState, resetFormState } = useFilingFormState(
    () => getAgmExtensionSchema().parse({}) as AgmExtensionFormSchema
  )
  const draftFilingState = shallowRef<AgmExtensionDraftState>({} as AgmExtensionDraftState)
  const currentDate = ref(getToday())

  /**
   * The first-AGM question is only asked of businesses less than 30 months old.
   */
  const isFirstAgmQuestionVisible = computed(() => {
    const founded = DateTime.fromISO(businessStore.business?.foundingDate || '', { zone: 'America/Vancouver' })
    const today = DateTime.fromISO(currentDate.value, { zone: 'America/Vancouver' })
    return founded.isValid && today.isValid && today.diff(founded, 'months').months < 30
  })

  /**
   * The AGM deadline before any extension:
   * 18 months after incorporation for the first AGM;
   * otherwise, the earlier of the previous AGM reference date + 15 months
   * and December 31 of the AGM year.
   */
  const originalDeadline = computed(() => {
    if (formState.isFirstAgm === true) {
      const foundingDate = DateTime.fromISO(businessStore.business?.foundingDate || '', {
        zone: 'America/Vancouver'
      })

      return foundingDate.isValid
        ? foundingDate.plus({ months: 18 }).toISODate() ?? undefined
        : undefined
    }

    if (formState.isFirstAgm === false) {
      const previousAgmDate = DateTime.fromISO(formState.prevAgmDate, {
        zone: 'America/Vancouver'
      })

      if (!previousAgmDate.isValid) {
        return undefined
      }

      const fromRefDate = previousAgmDate.plus({ months: 15 })
      const yearEnd = formState.year?.length === 4
        ? DateTime.fromISO(`${formState.year}-12-31`, {
          zone: 'America/Vancouver'
        })
        : null

      return yearEnd?.isValid && yearEnd.toMillis() < fromRefDate.toMillis()
        ? yearEnd.toISODate() ?? undefined
        : fromRefDate.toISODate() ?? undefined
    }

    return undefined
  })

  /** Minimum expiry date: the original AGM deadline. */
  const prevExpiryDateMin = computed(() => originalDeadline.value)

  /** Maximum expiry date: 12 months after the original AGM deadline. */
  const prevExpiryDateMax = computed(() => {
    if (!originalDeadline.value) {
      return undefined
    }

    return DateTime.fromISO(originalDeadline.value, {
      zone: 'America/Vancouver'
    }).plus({ months: 12 }).toISODate() ?? undefined
  })

  /** Fills the extension answers from a saved AGM extension (a draft, or a submitted request). */
  function setFormStateFromFiling(agmExtension: AgmExtensionPayload) {
    formState.isFirstAgm = agmExtension.isFirstAgm ?? null
    formState.year = agmExtension.year ?? ''
    formState.prevAgmDate = typeof agmExtension.prevAgmRefDate === 'string'
      ? agmExtension.prevAgmRefDate.slice(0, 10)
      : ''

    formState.isPrevExtension = typeof agmExtension.extReqForAgmYear === 'boolean'
      ? agmExtension.extReqForAgmYear
      : null

    formState.prevExpiryDate = typeof agmExtension.expireDateCurrExt === 'string'
      ? agmExtension.expireDateCurrExt.slice(0, 10)
      : ''
  }

  async function init(businessId: string, draftId?: string) {
    initializing.value = true
    $reset()

    const { draftFiling } = await initFiling<AgmExtensionFiling>(
      businessId, FilingType.AGM_EXTENSION, { draftId }
    )
    currentDate.value = getToday()

    if (draftFiling?.filing?.agmExtension) {
      draftFilingState.value = draftFiling
      setFormStateFromFiling(draftFiling.filing.agmExtension)
    }
    formState.folio = {
      folioNumber: draftFiling?.filing.header.folioNumber || businessStore.businessFolio
    }

    // The first-AGM question isn't asked of older businesses, so its answer is fixed.
    // Set it before the snapshot so it isn't counted as a user change.
    if (businessStore.business?.foundingDate && !isFirstAgmQuestionVisible.value) {
      formState.isFirstAgm = false
    }

    await snapshotInitialState()
  }

  async function submit(isSubmission: boolean) {
    const business = businessStore.business
    if (!business || !businessStore.businessIdentifier) {
      throw new Error('Business information is unavailable for the AGM extension filing.')
    }

    const year = formState.isFirstAgm
      ? String(getAgmExtensionYearRange(business.foundingDate, currentDate.value).foundingYear)
      : formState.year

    const agmExtensionPayload: AgmExtensionPayload = {
      year,
      isFirstAgm: formState.isFirstAgm,
      extReqForAgmYear: formState.isPrevExtension,
      ...(formState.prevAgmDate ? { prevAgmRefDate: formState.prevAgmDate } : {}),
      ...(formState.prevExpiryDate ? { expireDateCurrExt: formState.prevExpiryDate } : {})
    }

    const filingPayload = formatFilingPayloadApi<AgmExtensionFiling>(
      business,
      FilingType.AGM_EXTENSION,
      { agmExtension: agmExtensionPayload },
      {
        authorizationReceived: Boolean(formState.authorization?.isAuthorized),
        folioNumber: formState.folio?.folioNumber || businessStore.businessFolio || undefined
      } as Record<string, unknown>
    )

    const completingParty = formState.authorization?.completingParty?.trim()
    if (isStaff.value && completingParty) {
      filingPayload.filing.header.certifiedBy = completingParty
    }
    if (!isSubmission) {
      delete (filingPayload.filing.header as Record<string, unknown>).authorizationReceived
    }

    const filingResp = await saveOrSubmitFiling<AgmExtensionFiling>(
      businessStore.businessIdentifier,
      filingPayload,
      {
        isSubmission,
        draftId: draftFilingState.value?.filing?.header?.filingId
      }
    )
    if (filingResp && 'filing' in filingResp) {
      draftFilingState.value = filingResp as AgmExtensionDraftState
    }
  }

  function $reset() {
    resetFormState()
    draftFilingState.value = {} as AgmExtensionDraftState
    currentDate.value = getToday()
  }

  return {
    currentDate,
    draftFilingState,
    formState,
    initialFormState,
    initializing,
    isStaff,
    isFirstAgmQuestionVisible,
    originalDeadline,
    prevExpiryDateMin,
    prevExpiryDateMax,
    init,
    setFormStateFromFiling,
    submit,
    $reset
  }
})
