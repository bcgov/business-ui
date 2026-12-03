<script setup lang="ts">
const props = defineProps<{
  expandTop?: boolean
  offices?: ApiEntityOfficeAddress
  pending?: boolean
}>()

const { t } = useI18n()

const items = computed(() => (['registeredOffice', 'recordsOffice'] as const)
  .filter(type => !!props.offices?.[type])
  .map(type => ({ address: props.offices?.[type], label: t(`officeType.${type}`), value: type }))
)
</script>

<template>
  <div :class="{ 'bg-[#ffeb3b1a]': pending }" data-testid="side-offices">
    <SideAddress
      v-if="offices?.businessOffice"
      :address="offices.businessOffice"
      class="p-4"
      data-testid="side-offices-business"
      icons-shown
    />
    <UAccordion
      v-else
      :default-value="expandTop ? items[0]?.value : undefined"
      :items="items"
      trailing-icon="i-mdi-chevron-down"
      :ui="{ body: 'px-4', label: 'font-bold text-neutral-highlighted', trigger: 'cursor-pointer px-4' }"
    >
      <template #body="{ item }">
        <SideAddress
          :address="item.address"
          :data-testid="`side-offices-${item.value}`"
          icons-shown
        />
      </template>
    </UAccordion>
  </div>
</template>
