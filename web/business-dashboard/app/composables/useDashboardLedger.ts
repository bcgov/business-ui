/** The filing history: the business's ledger plus its paid filings the filer has not processed yet. */
export const useDashboardLedger = () => {
  const { businessIdentifier } = storeToRefs(useBusinessStore())
  const bootstrapStore = useBusinessBootstrapStore()
  const permissionsStore = useBusinessPermissionsStore()
  const service = useBusinessService()
  const query = useBusinessQuery()
  const { getFilingName } = useFiling()
  const businessId = () => businessIdentifier.value || ''
  const enabled = () => !!businessIdentifier.value

  const { data: ledger, isPending: isLedgerPending } = query.ledger(businessId, undefined, { enabled })
  const { data: tasks } = query.tasks(businessId, { enabled })

  // a temp registration has no ledger: its own filing is the history
  const isPending = computed(() => !!businessIdentifier.value && isLedgerPending.value)

  const pendingPaidFilings = computed(() => (tasks.value?.tasks || [])
    .filter(isPendingPaidTask)
    .map((task) => {
      const filing = (task.task as FilingTask).filing
      const { name, status } = filing.header
      return taskAsLedgerItem(filing, getFilingName(name, getTaskFilingSubType(filing), undefined, status) || '')
    })
  )

  const filings = computed(() => {
    if (!businessIdentifier.value) {
      return bootstrapStore.getBootstrapLedgerItems().filter(filing => filing.displayLedger)
    }
    const ledgerFilings = ledger.value?.filings || []
    const ledgerIds = new Set(ledgerFilings.map(filing => filing.filingId))
    return [
      ...pendingPaidFilings.value.filter(filing => !ledgerIds.has(filing.filingId)),
      ...ledgerFilings.filter(filing => filing.displayLedger)
    ]
  })

  const getFilingDocuments: OverrideGetFilingDocumentUrlsFn = async (businessId, filingId) => arrangeFilingDocuments(
    await service.getFilingDocumentUrls(businessId, String(filingId)),
    permissionsStore.isAuthorized(AuthorizedAction.COURT_ORDER_FILING)
  )

  return { filings, getFilingDocuments, isPending }
}
