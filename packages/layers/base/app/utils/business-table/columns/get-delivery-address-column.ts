import { TableColumnDeliveryAddress } from '#components'
import { h } from 'vue'
import { CEASED_CLASS, DELETED_CLASS } from './constants'

export function getDeliveryAddressColumn<T extends { address: AddressSchema, actions: ActionType[] }>(
  metaOption: TableColumnMetaOption = 'default',
  invalidAddressLabel?: string,
  asOfDate?: string
): TableBusinessColumn<T> {
  const t = useNuxtApp().$i18n.t
  const meta = getColumnMeta<T>(metaOption)

  const deliveryColumn: TableBusinessColumn<T> = {
    id: 'deliveryAddress',
    header: t('label.deliveryAddress'),
    meta,
    cell: ({ row }) => {
      const isRemoved = getIsRowRemoved(row)
      const defaultClass = 'min-w-48 max-w-48 overflow-clip break-words'

      return h(
        TableColumnDeliveryAddress,
        {
          data: row.original.new.address,
          invalidLabel: invalidAddressLabel,
          class: [defaultClass, isRemoved ? DELETED_CLASS : '', getIsRowCeased(row, asOfDate) ? CEASED_CLASS : '']
        },
        () => []
      )
    }
  }

  return deliveryColumn
}
