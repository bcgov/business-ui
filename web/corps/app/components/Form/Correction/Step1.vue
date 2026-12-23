<script setup lang="ts">
const { t } = useI18n()
const store = useCorrectionStore()
const { hasActiveSubForm } = useCorrectionHelper()
const { business, businessContact } = storeToRefs(useBusinessStore())
const partyColumns: TablePartyColumnName[] = ['name', 'mailing', 'delivery', 'effectiveDates', 'actions']
const custodianColumns: TablePartyColumnName[] = ['name', 'mailing', 'delivery', 'email', 'actions']
// a custodian can only be corrected - adding or removing (ceasing) one is not part of a custodian correction
const custodianAllowedActions = [
  ManageAllowedAction.NAME_CHANGE,
  ManageAllowedAction.ADDRESS_CHANGE,
  ManageAllowedAction.EMAIL_CHANGE
]

// the later of the original filing's filing and effective dates - a future effective filing (e.g. an amalgamation)
// takes effect after it was filed, and the business is founded on that effective date
const latestDirectorDate = computed(() => {
  const filingDate = store.correctedFilingDate || getToday()
  const effectiveDate = toPacificDateStr(store.correctedFiling?.filing.header.effectiveDate)
  return effectiveDate && effectiveDate > filingDate
    ? { date: effectiveDate, isEffectiveDate: true }
    : { date: filingDate, isEffectiveDate: false }
})

// a director can't be appointed before the business existed, or appointed or ceased after the original filing
const directorFormProps = computed(() => {
  const foundingDate = toPacificDateStr(business.value?.foundingDate)
  const { date, isEffectiveDate } = latestDirectorDate.value
  const readableDate = { date: toReadableDate(date) }
  return {
    effectiveDateBounds: {
      min: {
        date: foundingDate,
        message: t('validation.appointmentDateBeforeFounding', { date: toReadableDate(foundingDate ?? '') })
      },
      max: {
        date,
        message: isEffectiveDate
          ? t('validation.appointmentDateAfterEffective', readableDate)
          : t('validation.appointmentDateAfterFiling', readableDate)
      }
    },
    cessationDateBounds: {
      max: {
        date,
        message: isEffectiveDate
          ? t('validation.cessationDateAfterEffective', readableDate)
          : t('validation.cessationDateAfterFiling', readableDate)
      }
    }
  }
})

const yourCompanyFieldOverrides = computed(() => getYourCompanyFieldOverrides(
  store.correctedFilingType,
  store.correctedFilingSubType as FilingSubType
))

// transient signal for child-initiated prevented actions
const actionPreventedSignal = ref(0)
function onActionPrevented() {
  actionPreventedSignal.value++
}
</script>

<template>
  <UForm
    ref="correction-form-step-1"
    :state="store.formState"
    novalidate
    class="space-y-6 sm:space-y-10"
    @error="onFormSubmitError"
  >
    <!-- sections are shown based on the fields correctable for the corrected filing (see getCorrectableSections) -->
    <ManageYourCompany
      v-if="store.isCorrectable(CorrectionSection.YOUR_COMPANY)"
      v-model:active-subject="store.formState.activeYourCompany"
      v-model:active-nt="store.formState.activeNameTranslation"
      :loading="store.initializing"
      :business
      :filing-type="FilingType.CORRECTION"
      :contact="businessContact"
      :prevent-actions="hasActiveSubForm"
      :field-overrides="yourCompanyFieldOverrides"
      variant="correct"
      :action-prevented-signal="actionPreventedSignal"
      @action-prevented="onActionPrevented"
    />

    <ManageOffices
      v-if="store.isCorrectable(CorrectionSection.OFFICES)"
      v-model:active-subject="store.formState.activeOffice"
      data-testid="office-addresses-section"
      model-name="activeOffice"
      :loading="store.initializing"
      :empty-text="$t('label.noOffices')"
      :table-title="$t('label.officeAddresses')"
      subject=""
      variant="correct"
      :address-form-props="{ bcCanadaOnly: 'delivery', noPoBox: true }"
      :allowed-actions="[ManageAllowedAction.ADDRESS_CHANGE]"
      :prevent-actions="hasActiveSubForm"
      :action-prevented-signal="actionPreventedSignal"
      @action-prevented="onActionPrevented"
    />

    <ManageParties
      v-if="store.isCorrectable(CorrectionSection.DIRECTORS)"
      v-model:active-subject="store.formState.activeParty"
      state-key="manage-directors"
      model-name="activeParty"
      :show-ceased-tab="true"
      :show-ceased-tab-when-empty="true"
      :loading="store.initializing"
      :empty-text="$t('label.noDirectors')"
      :table-title="$t('label.directors')"
      :subject="$t('label.director')"
      :columns-to-display="partyColumns"
      data-testid="current-directors-section"
      :role-type="RoleTypeUi.DIRECTOR"
      :prevent-actions="hasActiveSubForm"
      variant="correct"
      :party-form-props="directorFormProps"
      :action-prevented-signal="actionPreventedSignal"
      @action-prevented="onActionPrevented"
    />

    <!-- FUTURE: conditionally show receivers? -->
    <ManageParties
      v-if="store.isCorrectable(CorrectionSection.RECEIVERS)"
      v-model:active-subject="store.formState.activeParty"
      state-key="manage-receivers"
      model-name="activeParty"
      :show-ceased-tab="true"
      :show-ceased-tab-when-empty="true"
      :loading="store.initializing"
      :empty-text="$t('label.noReceivers')"
      :table-title="$t('label.receivers')"
      :subject="$t('label.receiver')"
      :columns-to-display="partyColumns"
      data-testid="receivers-section"
      :role-type="RoleTypeUi.RECEIVER"
      :prevent-actions="hasActiveSubForm"
      variant="correct"
      :party-form-props="{
        partyNameProps: { allowBusinessName: true, allowPreferredName: false }
      }"
      :action-prevented-signal="actionPreventedSignal"
      @action-prevented="onActionPrevented"
    />

    <!-- FUTURE: conditionally show liquidators? -->
    <ManageParties
      v-if="store.isCorrectable(CorrectionSection.LIQUIDATORS)"
      v-model:active-subject="store.formState.activeParty"
      state-key="manage-liquidators"
      model-name="activeParty"
      :show-ceased-tab="true"
      :show-ceased-tab-when-empty="true"
      :loading="store.initializing"
      :empty-text="$t('label.noLiquidators')"
      :table-title="$t('label.liquidators')"
      :subject="$t('label.liquidator')"
      :columns-to-display="partyColumns"
      data-testid="liquidators-section"
      :role-type="RoleTypeUi.LIQUIDATOR"
      :prevent-actions="hasActiveSubForm"
      variant="correct"
      :party-form-props="{
        partyNameProps: { allowBusinessName: true, allowPreferredName: false }
      }"
      :action-prevented-signal="actionPreventedSignal"
      @action-prevented="onActionPrevented"
    />

    <ManageParties
      v-if="store.isCorrectable(CorrectionSection.CUSTODIANS)"
      v-model:active-subject="store.formState.activeParty"
      state-key="manage-custodians"
      model-name="activeParty"
      :show-ceased-tab="true"
      :show-ceased-tab-when-empty="true"
      :loading="store.initializing"
      :empty-text="$t('label.noCustodians')"
      :table-title="$t('label.custodians')"
      :subject="$t('label.custodian')"
      :columns-to-display="custodianColumns"
      data-testid="custodians-section"
      :role-type="RoleTypeUi.CUSTODIAN"
      :prevent-actions="hasActiveSubForm"
      variant="correct"
      :allowed-actions="custodianAllowedActions"
      :party-form-props="{
        partyNameProps: { allowBusinessName: false, allowPreferredName: false },
        addressFormProps: { bcCanadaOnly: 'delivery', noPoBox: true },
        hideRemove: true
      }"
      :action-prevented-signal="actionPreventedSignal"
      @action-prevented="onActionPrevented"
    />

    <ManageShareStructure
      v-if="store.isCorrectable(CorrectionSection.SHARE_STRUCTURE)"
      v-model:active-subject="store.formState.activeShareStructure"
      v-model:rd="store.formState.resolutionDate"
      data-testid="share-structure-section"
      :loading="store.initializing"
      :empty-text="$t('label.noSubjectAddedYet', { subject: $t('label.shareClasses') })"
      :prevent-actions="hasActiveSubForm"
      variant="correct"
      model-name="activeShareStructure.value"
      :action-prevented-signal="actionPreventedSignal"
      @action-prevented="onActionPrevented"
    />

    <ManageCourtOrders
      v-if="store.isCorrectable(CorrectionSection.COURT_ORDERS)"
      v-model:active-subject="store.formState.activeCourtOrder"
      data-testid="court-orders-section"
      variant="correct"
      model-name="activeCourtOrder"
      :loading="store.initializing"
      :add-default-values="{ filingId: store.correctedFilingId, filingType: store.correctedFilingType }"
      :empty-text="$t('label.noSubjectAddedYet', { subject: $t('label.courtOrders') })"
      :prevent-actions="hasActiveSubForm"
      :action-prevented-signal="actionPreventedSignal"
      :identifier="business?.identifier"
      :entity-type="business?.legalType!"
      @action-prevented="onActionPrevented"
    />

    <ManageAmalgamation
      v-if="store.isCorrectable(CorrectionSection.AMALGAMATION)"
      v-model:active-subject="store.formState.activeAmal"
      data-testid="amalgamation-section"
      variant="correct"
      model-name="activeAmal.value"
      :loading="store.initializing"
      :empty-text="$t('label.noSubjectAddedYet', { subject: $t('label.amalgamations') })"
      :prevent-actions="hasActiveSubForm"
      :action-prevented-signal="actionPreventedSignal"
      @action-prevented="onActionPrevented"
    />
  </UForm>
</template>
