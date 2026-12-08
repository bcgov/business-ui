/** Competent Authority accounts only look businesses up: no to-dos, no contact changes. */
export const useCompetentAuthority = () => {
  const accountStore = useConnectAccountStore()
  const { data, isPending } = useDashboardQuery().competentAuthority(() => accountStore.currentAccount.id)

  const isCompetentAuthority = computed(() => !!data.value)

  return { isCompetentAuthority, isPending }
}
