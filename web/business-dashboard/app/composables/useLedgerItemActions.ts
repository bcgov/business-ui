import { ModalAddDetail, ModalCorrection } from '#components'

const ACTION_ITEMS: Record<LedgerItemAction, { icon: string, label: string }> = {
  amalgamationOut: { icon: 'i-mdi-call-merge', label: 'ledgerAction.amalgamateOut' },
  continuationOut: { icon: 'i-mdi-logout', label: 'ledgerAction.continueOut' },
  correction: { icon: 'i-mdi-file-document-edit-outline', label: 'ledgerAction.fileACorrection' },
  detail: { icon: 'i-mdi-comment-plus', label: 'label.addDetail' },
  withdrawal: { icon: 'i-mdi-undo', label: 'ledgerAction.fileAWithdrawal' }
}

/** The staff actions on a filing in the history (call during setup: it creates the modals). */
export const useLedgerItemActions = () => {
  const t = useNuxtApp().$i18n.t
  const businessStore = useBusinessStore()
  const bootstrapStore = useBusinessBootstrapStore()
  const permissionsStore = useBusinessPermissionsStore()
  const service = useDashboardService()
  const { can, isManagedInColin, isVisible } = useDashboardActions()
  const { getFlag, isFlagListed, isFlagOn } = useDashboardFlags()
  const { goToFiling } = useFilingRoutes()
  const overlay = useOverlay()
  const addDetailModal = overlay.create(ModalAddDetail)
  const correctionModal = overlay.create(ModalCorrection)

  const getFilingsConfig = (filingType: string, filingSubType?: string) => getSupportedFilingsConfig(
    filingType,
    filingSubType,
    getFlag<SupportedFilingsConfig>(LDFlag.SupportedFilingsConfig)
  )

  const getContext = (): LedgerItemActionContext => ({
    can,
    getFilingsConfig,
    hasBusiness: !!businessStore.businessIdentifier,
    isArCorrectionListed: isFlagListed(LDFlag.SupportedArCorrectionEntities, businessStore.business?.legalType),
    isAuthorized: permissionsStore.isAuthorized,
    isBaseCompany: businessStore.isBaseCompany(),
    isCoop: businessStore.isLegalType([CorpTypeCd.COOP]),
    isFirm: businessStore.isFirm(),
    isManagedInColin: isManagedInColin.value,
    isVisible,
    isWithdrawalEnabled: isFlagOn(LDFlag.EnableWithdrawalAction)
  })

  /** Saves a correction draft for the filing and opens it where corrections of its type are filed. */
  async function startCorrection(filing: BusinessLedgerItem, type: CorrectionType) {
    const business = businessStore.business as BusinessData | undefined
    if (!business) {
      throw new Error('No business to correct')
    }
    const draftId = await service.createDraftFiling(business, FilingType.CORRECTION, {
      comment: '',
      correctedFilingDate: toDateStr(new Date(filing.paymentDate || filing.submittedDate)),
      correctedFilingId: filing.filingId,
      correctedFilingSubType: filing.filingSubType,
      correctedFilingType: filing.name,
      type
    })
    const target = getCorrectionTarget(filing, getFilingsConfig(filing.name, filing.filingSubType))
    const isMigrated = target === 'modern' && businessStore.isBaseCompany()
    await goToFiling('correction', { filingId: draftId, isMigrated })
  }

  /** Opens the Add Detail modal for the filing; a saved detail is added to the item, with no reload. */
  async function addDetail(filing: BusinessLedgerItem) {
    const businessId = businessStore.businessIdentifier
    if (!businessId) {
      return
    }
    const { addComment, loadComments } = useBusinessLedger(filing)
    // loaded first: an item that already holds a comment does not fetch the earlier ones
    await loadComments()
    await addDetailModal.open({
      save: async comment => addComment((await service.postFilingComment(businessId, filing.filingId, comment)).comment)
    })
  }

  function goToWithdrawal(filing: BusinessLedgerItem) {
    // a temporary registration has no business: the filing is withdrawn under its own identifier
    const tempRegId = businessStore.businessIdentifier ? undefined : bootstrapStore.bootstrapIdentifier
    return goToFiling('noticeOfWithdrawal', {
      filingId: filing.filingId,
      ...(tempRegId ? { identifier: tempRegId } : {})
    })
  }

  const handlers: Record<LedgerItemAction, (filing: BusinessLedgerItem) => unknown> = {
    amalgamationOut: filing => goToFiling('amalgamationOut', { filingId: filing.filingId }),
    continuationOut: filing => goToFiling('continuationOut', { filingId: filing.filingId }),
    correction: filing => correctionModal.open({ start: type => startCorrection(filing, type) }),
    detail: addDetail,
    withdrawal: goToWithdrawal
  }

  const getItemActions: LedgerItemActionsFn = filing =>
    getLedgerItemActions(filing, getContext()).map(({ action, disabled }) => ({
      'data-testid': `ledger-action-${action}`,
      'disabled': disabled,
      'icon': ACTION_ITEMS[action].icon,
      'label': t(ACTION_ITEMS[action].label),
      'ui': { itemLeadingIcon: 'text-primary' },
      'onSelect': () => {
        handlers[action](filing)
      }
    }))

  /** Details are added to a business's filings, unless it is managed in COLIN. */
  const canAddDetail = computed(() => !!businessStore.businessIdentifier && !isManagedInColin.value)

  return { addDetail, canAddDetail, getItemActions }
}
