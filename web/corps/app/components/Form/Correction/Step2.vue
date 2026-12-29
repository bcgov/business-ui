<script setup lang="ts">
import type { FormErrorEvent } from '@nuxt/ui'
import { z } from 'zod'
import { CORRECTION_DETAIL_COMMENT_MAX_LENGTH } from '~/utils/schemas/correction'
import { CORPS } from '~/utils'

const store = useCorrectionStore()
const businessStore = useBusinessStore()
const { business, businessContact } = storeToRefs(businessStore)
const staffPayFormRef = useTemplateRef<StaffPaymentFieldsetRef>('staff-pay-ref')
const partyColumns: TablePartyColumnName[] = ['name', 'mailing', 'delivery', 'effectiveDates']
const custodianColumns: TablePartyColumnName[] = ['name', 'mailing', 'delivery', 'email']

const {
  hasDirectorChange,
  hasReceiverChange,
  hasLiquidatorChange,
  hasCustodianChange,
  hasOfficeChange,
  hasShareStructureChange,
  hasCourtOrderChange,
  hasAmalgamationChange
} = useCorrectionHelper()

/** Client corrections are always authorized by the completing party, staff corrections only for corps */
const requiresAuthorization = computed(() => {
  if (!store.isStaffCorrectionType) {
    return true
  }
  const legalType = businessStore.business?.legalType as CorpTypeCd | undefined
  return legalType ? CORPS.includes(legalType) : false
})

const yourCompanyFieldOverrides = computed(() => getYourCompanyFieldOverrides(
  store.correctedFilingType,
  store.correctedFilingSubType as FilingSubType
))

function onError(event: FormErrorEvent) {
  const firstError = event?.errors?.[0]

  if (firstError?.name === 'staffPayment.option') {
    staffPayFormRef.value?.setFocusOnError()
  } else {
    onFormSubmitError(event)
  }
}
</script>

<template>
  <UForm
    ref="correction-form-step-2"
    :state="store.formState"
    :schema="z.any()"
    novalidate
    class="space-y-6 sm:space-y-10"
    @error="onError"
  >
    <!-- Review Section: Only show changed sections -->
    <section class="space-y-6" data-testid="review-section">
      <div>
        <h2 class="text-base">
          {{ $t('label.reviewAndConfirm') }}
        </h2>
        <p>{{ $t('text.correctionReviewDescription') }}</p>
      </div>

      <!-- Your Company (readonly, always displayed) -->
      <ManageYourCompany
        data-testid="review-your-company-section"
        :loading="store.initializing"
        :business
        :contact="businessContact"
        :field-overrides="yourCompanyFieldOverrides"
        variant="correct-readonly"
      />

      <!-- Office Addresses (readonly, only if changed) -->
      <ManageOffices
        v-if="hasOfficeChange"
        data-testid="review-office-addresses-section"
        :loading="store.initializing"
        :empty-text="$t('label.noOffices')"
        :table-title="$t('label.offices')"
        variant="correct-readonly"
      />

      <!-- Directors (readonly, only if changed) -->
      <ManageParties
        v-if="hasDirectorChange"
        :show-ceased-tab="true"
        :show-ceased-tab-when-empty="true"
        :loading="store.initializing"
        :empty-text="$t('label.noDirectors')"
        :table-title="$t('label.directors')"
        :columns-to-display="partyColumns"
        data-testid="review-current-directors-section"
        :role-type="RoleTypeUi.DIRECTOR"
        variant="correct-readonly"
        state-key="manage-directors"
      />

      <!-- Receivers (readonly, only if changed) -->
      <ManageParties
        v-if="hasReceiverChange"
        :show-ceased-tab="true"
        :show-ceased-tab-when-empty="true"
        :loading="store.initializing"
        :empty-text="$t('label.noReceivers')"
        :table-title="$t('label.receivers')"
        :columns-to-display="partyColumns"
        data-testid="review-receivers-section"
        :role-type="RoleTypeUi.RECEIVER"
        variant="correct-readonly"
        state-key="manage-receivers"
      />

      <!-- Liquidators (readonly, only if changed) -->
      <ManageParties
        v-if="hasLiquidatorChange"
        state-key="manage-liquidators"
        :show-ceased-tab="true"
        :show-ceased-tab-when-empty="true"
        :loading="store.initializing"
        :empty-text="$t('label.noLiquidators')"
        :table-title="$t('label.liquidators')"
        :columns-to-display="partyColumns"
        data-testid="review-liquidators-section"
        :role-type="RoleTypeUi.LIQUIDATOR"
        variant="correct-readonly"
      />

      <!-- Custodians (readonly, only if changed) -->
      <ManageParties
        v-if="hasCustodianChange"
        state-key="manage-custodians"
        :show-ceased-tab="true"
        :show-ceased-tab-when-empty="true"
        :loading="store.initializing"
        :empty-text="$t('label.noCustodians')"
        :table-title="$t('label.custodians')"
        :columns-to-display="custodianColumns"
        data-testid="review-custodians-section"
        :role-type="RoleTypeUi.CUSTODIAN"
        variant="correct-readonly"
      />

      <!-- Share Structure (readonly, only if changed) -->
      <ManageShareStructure
        v-if="hasShareStructureChange"
        data-testid="review-share-structure-section"
        :loading="store.initializing"
        :empty-text="$t('label.noShareClasses')"
        variant="correct-readonly"
      />

      <ManageCourtOrders
        v-if="hasCourtOrderChange"
        data-testid="review-court-orders-section"
        :loading="store.initializing"
        variant="correct-readonly"
      />

      <ManageAmalgamation
        v-if="hasAmalgamationChange && store.correctedFilingType === FilingType.AMALGAMATION_APPLICATION"
        data-testid="review-amalgamation-section"
        :loading="store.initializing"
        variant="correct-readonly"
      />
    </section>

    <!-- Correction Detail Comment -->
    <FormDetail
      v-model="store.correctionComment"
      name="comment"
      :filing-name="store.correctedFilingName"
      :filing-date="store.correctedFilingDateDisplay"
      :max-length="CORRECTION_DETAIL_COMMENT_MAX_LENGTH"
      data-testid="correction-comment-section"
    />

    <!-- Document Delivery -->
    <FormDocumentDelivery
      v-if="store.formState.documentDelivery"
      v-model="store.formState.documentDelivery"
      name="documentDelivery"
      :loading="store.initializing"
      :registered-office-email="businessStore.businessContact?.email"
    />

    <!-- Certify (client only) -->
    <FormCertify
      v-if="!store.isStaffCorrectionType && store.formState.certify"
      v-model="store.formState.certify"
      :entity-type="getCorpFullDescription(businessStore.business?.legalType, businessStore.business?.legalType)"
      name="certify"
    />

    <!-- Authorization (staff, corps only) or Completing Authorization (client) -->
    <FormConfirmAuthorization
      v-if="requiresAuthorization && store.formState.authorization"
      v-model="store.formState.authorization"
      :entity-type="getCorpFullDescription(businessStore.business?.legalType, businessStore.business?.legalType)"
      :include-completing-party="!store.isStaffCorrectionType"
      name="authorization"
    />

    <!-- Staff Payment -->
    <StaffPaymentFieldset
      v-if="store.formState.staffPayment"
      ref="staff-pay-ref"
      v-model="store.formState.staffPayment"
      hide-title
      :initializing="store.initializing"
    />
  </UForm>
</template>
