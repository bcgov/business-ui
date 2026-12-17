export const useAgmExtensionReviewStore = defineStore('agm-extension-review-store', () => {
  const service = useBusinessService()
  const businessStore = useBusinessStore()
  const agmExtensionStore = useAgmExtensionStore()
  const modal = useFilingModals()
  const { setFilingDefault } = useBusinessTombstone()

  const { formState, initialFormState, initializing, snapshotInitialState, resetFormState } = useFilingFormState(
    () => getAgmExtensionReviewSchema().parse({}) as AgmExtensionReviewSchema
  )
  const review = shallowRef<AgmExtensionReview>()
  const filing = shallowRef<FilingGetByIdResponse<AgmExtensionFiling>>()

  /** What the page suggests staff do: the rule result saved with the request and the business as it is now. */
  const recommendation = computed(() => getAgmExtensionRecommendation(
    review.value?.meta,
    businessStore.business?.goodStanding,
    agmExtensionStore.formState.isPrevExtension
  ))

  const canDecide = computed(() => isAgmExtensionReviewOpen(review.value?.status))

  const extensionDateRequired = computed(() =>
    isAgmExtensionDateRequired(recommendation.value, review.value?.status)
  )

  const currentDeadline = computed(() => getAgmExtensionCurrentDeadline(
    agmExtensionStore.formState.isPrevExtension,
    agmExtensionStore.formState.prevExpiryDate,
    agmExtensionStore.originalDeadline
  ))

  const submitter = computed(() => review.value?.submitter ?? filing.value?.filing.header.submitter)

  /**
   * Loads a submitted AGM extension request and its staff review.
   *
   * Note: useFilingPageWatcher calls init(businessId, draftId), so the filing id is the second parameter.
   *
   * @param businessId - the business identifier
   * @param filingId - the id of the submitted AGM extension filing (route param `filingId`)
   */
  async function init(businessId: string, filingId?: string) {
    initializing.value = true
    // reset any previous state (ex: user switches accounts)
    $reset()

    try {
      if (businessId === 'undefined' || !filingId) {
        throw createError({ statusCode: 404 })
      }

      // the request is reviewed against the business as it is now - defeat the query cache
      // a user without access gets a 403 from some requests and a 401 from others: the 403 is the one to report
      const [_tombstoneInit, _businessInit, filingResp, reviewsResp] = await allOrForbidden([
        setFilingDefault(businessId, false),
        businessStore.init(businessId, false, false, true, true),
        service.getFiling<AgmExtensionFiling>(businessId, filingId, false, true),
        // reviews are looked up by business, there is no lookup by filing
        service.getReviews<AgmExtensionReviewMeta>({
          filingType: FilingType.AGM_EXTENSION,
          identifier: businessId,
          sortBy: 'submissionDate',
          sortDesc: true,
          limit: 100
        })
      ])

      const submittedFiling = filingResp as FilingGetByIdResponse<AgmExtensionFiling>
      const filingReview = reviewsResp.reviews.find(item => item.filingId === Number(filingId))
      if (!submittedFiling.filing?.agmExtension || !filingReview) {
        throw createError({ statusCode: 404 })
      }

      // the single review also has who submitted the request
      review.value = await service.getReview<AgmExtensionReviewMeta>(filingReview.id)
      filing.value = submittedFiling
      agmExtensionStore.$reset()
      agmExtensionStore.setFormStateFromFiling(submittedFiling.filing.agmExtension)

      setDecisionDefaults()
    } catch (error) {
      modal.openInitFilingErrorModal(error)
    } finally {
      await snapshotInitialState()
    }
  }

  /** Starts the decision from the recommendation or, for a declined request, from the recorded decline. */
  function setDecisionDefaults() {
    formState.extensionDate = recommendation.value?.extensionDate ?? ''

    if (review.value?.status === ReviewStatus.REJECTED) {
      const decline = [...review.value.results]
        .sort((a, b) => b.creationDate.localeCompare(a.creationDate))
        .find(result => result.status === ReviewStatus.REJECTED)
      formState.decision = ReviewStatus.REJECTED
      formState.comment = decline?.comments ?? ''
      return
    }

    if (recommendation.value) {
      formState.decision = recommendation.value.approve ? ReviewStatus.APPROVED : ReviewStatus.REJECTED
      formState.comment = getAgmExtensionDeclineText(recommendation.value.declineReasons)
    }
  }

  async function submit() {
    if (!review.value || !formState.decision) {
      throw new Error('The AGM extension review is unavailable.')
    }

    const body: ReviewDecisionBody = formState.decision === ReviewStatus.REJECTED
      ? { status: ReviewStatus.REJECTED, comment: formState.comment.trim() }
      : {
        status: ReviewStatus.APPROVED,
        // without a date the API grants the extension the rules give
        ...(extensionDateRequired.value ? { agmExtensionDate: formState.extensionDate } : {})
      }

    await service.postReview(review.value.id, body)
  }

  function $reset() {
    resetFormState()
    review.value = undefined
    filing.value = undefined
  }

  return {
    canDecide,
    currentDeadline,
    extensionDateRequired,
    filing,
    formState,
    initialFormState,
    initializing,
    recommendation,
    review,
    submitter,
    init,
    submit,
    $reset
  }
})
