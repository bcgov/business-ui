/** The layer's business alerts, adjusted for what only the dashboard knows. */
export const useDashboardAlerts = () => {
  const t = useNuxtApp().$i18n.t
  const { business, businessAlerts } = storeToRefs(useBusinessStore())
  const { withRole } = useDashboardParties()

  const alerts = computed<BusinessAlertItem[]>(() => {
    const warnings = business.value?.warnings || []
    // the Review Imported Data to-do already lists the office / director address warnings
    const list = businessAlerts.value.filter(alert =>
      alert.alertType !== BusinessAlert.MISSINGINFO || hasMissingInfoOutsideReviewTodo(warnings)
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
