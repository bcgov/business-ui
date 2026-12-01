<script setup lang="ts">
const props = defineProps<{
  address?: Partial<ApiBaseAddressObj>
  iconsShown?: boolean
  /** shown for an address that is not there (default: not entered) */
  placeholder?: string
}>()

const { t } = useI18n()

const hasAddress = (address?: ApiAddress) => !!address?.streetAddress

const rows = computed(() => {
  const delivery = props.address?.deliveryAddress
  const mailing = props.address?.mailingAddress
  const isMailingSame = hasAddress(delivery) && hasAddress(mailing)
    && isEqualOmit(delivery, mailing, ['id', 'addressType'])
  return [
    { address: delivery, icon: 'i-mdi-truck', isSame: false, label: t('label.deliveryAddress'), name: 'delivery' },
    {
      address: mailing,
      icon: 'i-mdi-email-outline',
      isSame: isMailingSame,
      label: t('label.mailingAddress'),
      name: 'mailing'
    }
  ]
})
</script>

<template>
  <div class="space-y-3 text-sm">
    <div
      v-for="row in rows"
      :key="row.name"
      class="flex gap-4"
      :data-testid="`side-address-${row.name}`"
    >
      <UIcon
        v-if="iconsShown"
        class="size-6 shrink-0 text-primary"
        :name="row.icon"
      />
      <div>
        <p class="pb-1 text-neutral-highlighted">
          {{ row.label }}
        </p>
        <span v-if="row.isSame">{{ $t('label.sameAsDeliveryAddress') }}</span>
        <ConnectAddressDisplay v-else-if="hasAddress(row.address)" :address="formatAddressUi(row.address)" />
        <span v-else>{{ placeholder || $t('label.notEntered') }}</span>
      </div>
    </div>
  </div>
</template>
