/** The loaded business's offices and its paid, not yet effective, change of address. */
export const useDashboardOffices = () => {
  const { businessIdentifier } = storeToRefs(useBusinessStore())
  const query = useBusinessQuery()
  const businessId = () => businessIdentifier.value || ''
  const enabled = () => !!businessIdentifier.value

  const { data: offices, isPending } = query.addresses(businessId, undefined, { enabled })
  const { data: ledger } = query.ledger(businessId, undefined, { enabled })

  const pendingCoa = computed(() => ledger.value?.filings.find(filing =>
    filing.name === FilingType.CHANGE_OF_ADDRESS && filing.status === FilingStatus.PAID
  ))
  const pendingCoaEffective = computed(() =>
    pendingCoa.value ? toPacificDateTime(new Date(pendingCoa.value.effectiveDate)) : undefined
  )

  return { isPending, offices, pendingCoa, pendingCoaEffective }
}
