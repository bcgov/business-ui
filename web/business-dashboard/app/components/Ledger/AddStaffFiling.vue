<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()
const { menu, openFormType, run } = useStaffFilings()

const testId = (entry: StaffMenuEntry) => `staff-filing-${entry.id}`

// group triggers take no attributes, so their test id goes on the label
const toItem = (entry: StaffMenuEntry): DropdownMenuItem => entry.children
  ? { children: entry.children.map(toItem), label: t(entry.labelKey), testId: testId(entry) }
  : {
    'data-testid': testId(entry),
    'disabled': entry.disabled,
    'label': t(entry.labelKey),
    'onSelect': () => run(entry.id as StaffFilingAction)
  }

const items = computed(() => menu.value.map(toItem))
const isFreezeOpen = computed(() => openFormType.value === FilingType.ADMIN_FREEZE)
const formType = computed(() => isFreezeOpen.value ? undefined : openFormType.value as StaffFormType | undefined)

const close = () => {
  openFormType.value = undefined
}

function onSaved() {
  close()
  emit('saved')
}
</script>

<template>
  <div v-if="items.length" data-testid="add-staff-filing">
    <UDropdownMenu
      :content="{ align: 'end' }"
      :items
      :ui="{ content: 'min-w-[16rem]', item: 'text-primary data-[state=open]:text-primary' }"
    >
      <UButton
        class="px-2"
        data-testid="add-staff-filing-btn"
        icon="i-mdi-plus"
        :label="$t('staffFiling.addStaffFiling')"
        variant="ghost"
      />
      <template #item-label="{ item }">
        <span :data-testid="item.testId">{{ item.label }}</span>
      </template>
    </UDropdownMenu>
    <ModalFreezeUnfreeze
      v-if="isFreezeOpen"
      @close="close"
      @saved="onSaved"
    />
    <ModalStaffFiling
      v-else-if="formType"
      :filing-type="formType"
      @close="close"
      @saved="onSaved"
    />
  </div>
</template>
