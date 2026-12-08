/** The layer's business alerts, adjusted for what only the dashboard knows. */
export const useDashboardAlerts = () => {
  const t = useNuxtApp().$i18n.t
  const { business, businessAlerts, businessIdentifier } = storeToRefs(useBusinessStore())
  const permissionsStore = useBusinessPermissionsStore()
  const { isCompetentAuthority } = useCompetentAuthority()
  const { withRole } = useDashboardParties()

  const { data: taskData, isPending: isTasksPending } = useBusinessQuery().tasks(
    () => businessIdentifier.value || '',
    { enabled: () => !!businessIdentifier.value }
  )

  // unknown while the tasks load: the alert waits, so it does not show and then go
  const hasReviewTodo = computed(() => !isCompetentAuthority.value && (
    isTasksPending.value || hasReviewImportedDataTodo(taskData.value?.tasks || [], permissionsStore.isAuthorized)
  ))

  const alerts = computed<BusinessAlertItem[]>(() => {
    const warnings = business.value?.warnings || []
    // the Review Imported Data to-do, when shown, already lists the office / director address warnings
    const list = businessAlerts.value.filter(alert =>
      alert.alertType !== BusinessAlert.MISSINGINFO
      || !hasReviewTodo.value
      || hasMissingInfoOutsideReviewTodo(warnings)
    )
    if (withRole(RoleType.RECEIVER).length) {
      list.push({
        alertType: BusinessAlert.RECEIVERSHIP,
        contentExtra: [{ path: 'default' }],
        icon: 'i-mdi-alert',
        label: t(`businessAlert.${BusinessAlert.RECEIVERSHIP}.label`),
        showContact: true,
        ui: { leadingIcon: 'text-warning' }
      })
    }
    return list
  })

  return { alerts }
}
