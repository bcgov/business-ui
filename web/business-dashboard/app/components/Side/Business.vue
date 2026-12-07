<script setup lang="ts">
const { t } = useI18n()
const { baseModal } = useModal()
const businessStore = useBusinessStore()
const { business } = storeToRefs(businessStore)
const { isFlagListed } = useDashboardFlags()
const { addressChangeUrl, partyChangeUrl } = useFilingRoutes()
const { isPending: isPartiesPending, withRole } = useDashboardParties()
const { isPending: isOfficesPending, offices, pendingCoa, pendingCoaEffective } = useDashboardOffices()

const isHistorical = computed(() => business.value?.state === EntityState.HISTORICAL)
const isManagedInColin = computed(() =>
  isFlagListed(LDFlag.BusinessesToManageInColin, business.value?.identifier)
)

const custodians = computed(() => isHistorical.value ? withRole(RoleType.CUSTODIAN) : [])
const directors = computed(() => withRole(RoleType.DIRECTOR))
const partners = computed(() => withRole(RoleType.PARTNER))
const proprietors = computed(() => withRole(RoleType.PROPRIETOR))
const hasDirectorsPanel = computed(() =>
  businessStore.isBaseCompany() || businessStore.isLegalType([CorpTypeCd.COOP]) || !!directors.value.length
)

// offices of a historical business wait for the parties: a custodian panel decides whether they open
const isOfficesLoading = computed(() => isOfficesPending.value || (isHistorical.value && isPartiesPending.value))
const hasBusinessOffice = computed(() =>
  isOfficesPending.value ? businessStore.isFirm() : !!offices.value?.businessOffice
)
const firmPartiesTitle = computed(() =>
  businessStore.isLegalType([CorpTypeCd.SOLE_PROP]) ? t('label.proprietor') : t('label.partners')
)

// firms change their addresses and parties in one filing
const isAllowed = (filingType: FilingType) =>
  !!(business.value as BusinessData | undefined)?.allowedActions
  && businessStore.isAllowedFiling(businessStore.isFirm() ? FilingType.CHANGE_OF_REGISTRATION : filingType)

const changeAction = (filingType: FilingType, isAdd = false) => ({
  disabled: !isAllowed(filingType),
  icon: isAdd ? 'i-mdi-plus' : 'i-mdi-pencil',
  label: isAdd ? t('label.add') : t('label.change')
})

const officesAction = computed(() =>
  isHistorical.value || isManagedInColin.value ? undefined : changeAction(FilingType.CHANGE_OF_ADDRESS)
)
const directorsAction = computed(() => isPartiesPending.value || isHistorical.value || isManagedInColin.value
  ? undefined
  : changeAction(FilingType.CHANGE_OF_DIRECTORS, !directors.value.length)
)
const firmPartiesAction = computed(() =>
  isHistorical.value ? undefined : changeAction(FilingType.CHANGE_OF_DIRECTORS)
)

const goTo = (url: string) => navigateTo(url, { external: true })

function changeAddress() {
  if (!businessStore.isBaseCompany()) {
    return goTo(addressChangeUrl.value)
  }
  // an address change blocks other filings until it takes effect
  baseModal.open({
    buttons: [
      { label: t('modal.coa.cancel'), shouldClose: true, variant: 'outline' },
      { external: true, label: t('modal.coa.continue'), to: addressChangeUrl.value }
    ],
    description: t('modal.coa.description'),
    dismissible: true,
    title: t('modal.coa.title')
  })
}
</script>

<template>
  <div
    :aria-busy="isOfficesLoading || isPartiesPending"
    class="flex flex-col gap-6"
    data-testid="side-business"
  >
    <SidePanel
      v-if="custodians.length"
      name="custodian"
      :title="$t('label.custodianOfRecords')"
    >
      <SideParties
        expand-top
        name="custodian"
        :parties="custodians"
      />
    </SidePanel>

    <SidePanel
      :action="officesAction"
      name="offices"
      :title="hasBusinessOffice ? $t('label.businessAddresses') : $t('label.officeAddresses')"
      @action="changeAddress"
    >
      <template v-if="pendingCoa" #badge>
        <UTooltip :text="$t('tooltip.pendingAddressChange', { date: pendingCoaEffective })">
          <UBadge
            class="bg-[#ffeb3b] text-neutral-highlighted"
            color="warning"
            data-testid="side-offices-pending-badge"
            :label="$t('badge.pending')"
            size="sm"
            tabindex="0"
          />
        </UTooltip>
      </template>
      <SideSkeleton v-if="isOfficesLoading" name="offices" />
      <SideOffices
        v-else
        :expand-top="!custodians.length"
        :offices="offices"
        :pending="!!pendingCoa"
      />
    </SidePanel>

    <SidePanel
      v-if="hasDirectorsPanel"
      :action="directorsAction"
      name="directors"
      :title="$t('label.currentDirectors')"
      @action="goTo(partyChangeUrl)"
    >
      <SideSkeleton
        v-if="isPartiesPending"
        name="directors"
        :rows="3"
      />
      <SideParties
        v-else-if="directors.length"
        name="directors"
        :parties="directors"
      />
      <p
        v-else
        class="p-4 text-sm italic"
        data-testid="side-directors-none"
      >
        {{ $t('text.noDirectors') }}
      </p>
    </SidePanel>

    <SidePanel
      v-if="isPartiesPending && businessStore.isFirm()"
      name="firm-parties"
      :title="firmPartiesTitle"
    >
      <SideSkeleton name="firm-parties" />
    </SidePanel>

    <SidePanel
      v-if="partners.length"
      :action="firmPartiesAction"
      name="partners"
      :title="$t('label.partners')"
      @action="goTo(partyChangeUrl)"
    >
      <SideParties
        email-shown
        name="partners"
        :parties="partners"
      />
    </SidePanel>

    <SidePanel
      v-if="proprietors.length"
      :action="firmPartiesAction"
      name="proprietor"
      :title="$t('label.proprietor')"
      @action="goTo(partyChangeUrl)"
    >
      <SideParties
        email-shown
        name="proprietor"
        :parties="proprietors"
      />
    </SidePanel>
  </div>
</template>
