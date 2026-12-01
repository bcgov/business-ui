/** The loaded business's current parties. */
export const useDashboardParties = () => {
  const { businessIdentifier } = storeToRefs(useBusinessStore())

  const { data, isPending } = useBusinessQuery().parties(
    () => businessIdentifier.value || '',
    undefined,
    { enabled: () => !!businessIdentifier.value }
  )

  const withRole = (roleType: RoleType): OrgPerson[] =>
    (data.value?.parties || []).filter(party => hasActiveRole(party, roleType))

  return { isPending, withRole }
}
