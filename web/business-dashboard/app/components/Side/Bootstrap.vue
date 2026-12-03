<script setup lang="ts">
type OfficeType = 'businessOffice' | 'recordsOffice' | 'registeredOffice'

const { t } = useI18n()
const {
  bootstrapFiling,
  bootstrapFilingStatus,
  bootstrapFilingType,
  bootstrapLegalType
} = storeToRefs(useBusinessBootstrapStore())

const isRegistration = computed(() => bootstrapFilingType.value === FilingType.REGISTRATION)

const filingData = computed(() => {
  const type = bootstrapFilingType.value
  const data = type ? bootstrapFiling.value?.filing[type] : undefined
  return data as { offices?: ApiEntityOfficeAddress, parties?: OrgPerson[] } | undefined
})

// offices show once the filing is paid
const offices = computed(() =>
  bootstrapFilingStatus.value === FilingStatus.PAID ? filingData.value?.offices : undefined
)
const officeRows = computed<{ title?: string, type: OfficeType }[]>(() => isRegistration.value
  ? [{ type: 'businessOffice' }]
  : [
    { title: t('officeType.registeredOffice'), type: 'registeredOffice' },
    { title: t('officeType.recordsOffice'), type: 'recordsOffice' }
  ]
)

const partyRole = computed(() => {
  if (!isRegistration.value) {
    return RoleType.DIRECTOR
  }
  return bootstrapLegalType.value === CorpTypeCd.SOLE_PROP ? RoleType.PROPRIETOR : RoleType.PARTNER
})
const partyTitles: Partial<Record<RoleType, string>> = {
  [RoleType.DIRECTOR]: t('label.currentDirectors'),
  [RoleType.PARTNER]: t('label.partners'),
  [RoleType.PROPRIETOR]: t('label.proprietor')
}
const partyNames = computed(() => (filingData.value?.parties || [])
  .filter(party => hasActiveRole(party, partyRole.value))
  .map(getPartyName)
)

// nothing can be changed until the business exists
const changeAction = { disabled: true, icon: 'i-mdi-pencil', label: t('label.change') }
</script>

<template>
  <div
    v-if="bootstrapFiling"
    class="flex flex-col gap-6"
    data-testid="side-bootstrap"
  >
    <SidePanel
      :action="changeAction"
      name="offices"
      :title="isRegistration ? $t('label.businessAddresses') : $t('label.officeAddresses')"
    >
      <div class="divide-y divide-line-muted">
        <div
          v-for="row in officeRows"
          :key="row.type"
          class="space-y-3 p-4"
        >
          <p v-if="row.title" class="font-bold">
            {{ row.title }}
          </p>
          <SideAddress
            :address="offices?.[row.type]"
            icons-shown
            :placeholder="$t('text.completeYourFiling')"
          />
        </div>
      </div>
    </SidePanel>

    <SidePanel
      :action="changeAction"
      name="parties"
      :title="partyTitles[partyRole] || ''"
    >
      <ul
        v-if="partyNames.length"
        class="space-y-3 p-4"
        data-testid="side-bootstrap-parties"
      >
        <li
          v-for="name, i in partyNames"
          :key="`${name}-${i}`"
          class="flex items-center gap-2 font-bold"
        >
          <UAvatar
            size="xs"
            :text="name.charAt(0)"
            :ui="{ fallback: 'text-white', root: 'bg-primary' }"
          />
          {{ name }}
        </li>
      </ul>
      <p v-else class="p-4 text-sm">
        {{ $t('text.completeYourFiling') }}
      </p>
    </SidePanel>
  </div>
</template>
