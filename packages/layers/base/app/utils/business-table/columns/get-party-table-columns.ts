export function getPartyTableColumns<T extends PartySchema = PartySchema>(
  columns: TablePartyColumnName[] = ['name', 'mailing', 'delivery', 'actions'],
  badgeLabelOverrides?: Partial<Record<ActionType, string>>,
  showFormerName = true,
  invalidAddressLabel?: string,
  asOfDate?: string
): TableBusinessColumn<T>[] {
  const columnMap: Record<TablePartyColumnName, TableBusinessColumn<T>> = {
    name: getPartyNameColumn<T>('first', badgeLabelOverrides, showFormerName, asOfDate),
    roles: getPartyRolesColumn<T>(),
    delivery: getDeliveryAddressColumn<T>('default', invalidAddressLabel, asOfDate),
    mailing: getMailingAddressColumn<T>('default', invalidAddressLabel, asOfDate),
    effectiveDates: getEffectiveDatesColumn<T>('default', asOfDate),
    email: getEmailColumn<T>(),
    actions: getActionsColumn<T>()
  }

  return columns.map(c => columnMap[c])
}
