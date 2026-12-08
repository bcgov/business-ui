/** Marks the business calls cached under another account stale when the account is switched. */
export default defineNuxtPlugin(() => {
  const accountStore = useConnectAccountStore()
  const queryCache = useQueryCache()

  watch(() => accountStore.currentAccount.id, (accountId) => {
    // no refetch: an entry still on screen would be fetched again with the new account's header
    queryCache.invalidateQueries({ key: ['business'], predicate: entry => entry.key[1] !== accountId }, false)
  })
})
