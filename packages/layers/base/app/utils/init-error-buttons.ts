/**
 * Error modal buttons for a refused or missing business; undefined for any other status (the caller's own buttons).
 * - 401, the login is no longer valid: Cancel / Log In
 * - 403, logged in without access: Go to Business Registry Dashboard
 * - 404, no business behind the link: Go to My Business Registry
 */
export function getInitErrorButtons(status?: number): ConnectModalButton[] | undefined {
  const t = useNuxtApp().$i18n.t
  const rtc = useRuntimeConfig().public

  if (status === 401) {
    return [
      { external: true, label: t('label.cancel'), to: `${rtc.authWebUrl}decide-business`, variant: 'outline' },
      // logging out returns here, where the login page takes over
      { label: t('label.logIn'), onClick: () => useConnectAuth().logout(window.location.href) }
    ]
  }
  if (status === 403) {
    return [{ external: true, label: t('label.goToBRD'), to: `${rtc.registryHomeUrl}dashboard` }]
  }
  if (status === 404) {
    const accountId = useConnectAccountStore().currentAccount.id
    return [{ external: true, label: t('label.goToMyBusinessRegistry'), to: `${rtc.brdUrl}account/${accountId}` }]
  }
}
