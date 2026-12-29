<script setup lang="ts">
import type { FormErrorEvent } from '@nuxt/ui'
import { z } from 'zod'

const store = useDirectorsStore()
const { initializing } = storeToRefs(store)
const businessStore = useBusinessStore()
const staffPayFormRef = useTemplateRef<StaffPaymentFieldsetRef>('staff-pay-ref')

defineProps<{
  viewOnly?: boolean
}>()

const entityType = computed(() =>
  getCorpFullDescription(businessStore.business?.legalType, businessStore.business?.legalType)
)

// the staff payment option needs its own focus handling
function onError(event: FormErrorEvent) {
  if (event?.errors?.[0]?.name === 'staffPayment.option') {
    staffPayFormRef.value?.setFocusOnError()
  } else {
    onFormSubmitError(event)
  }
}
</script>

<template>
  <UForm
    :state="store.formState"
    :schema="z.any()"
    novalidate
    class="space-y-6 sm:space-y-10"
    @error="onError"
  >
    <FormReviewWrapper :view-only="viewOnly">
      <ConnectPageSection
        :heading="{
          label: $t('label.changeDate'),
          icon: 'i-mdi-calendar'
        }"
        data-testid="review-effective-date"
      >
        <FormReviewList>
          <FormReviewRow :label="$t('label.directorChangeDate')">
            {{ toReadableDate(store.effectiveDate) }}
          </FormReviewRow>
        </FormReviewList>
      </ConnectPageSection>

      <ManageParties
        variant="readonly"
        :role-type="RoleTypeUi.DIRECTOR"
        :show-ceased-tab="true"
        :loading="initializing"
        :empty-text="$t('label.noDirectors')"
        :table-title="$t('label.directors')"
        :columns-to-display="['name', 'mailing', 'delivery', 'effectiveDates']"
        data-testid="review-directors"
      />

      <template #submission-fields>
        <FormFolio
          v-if="!store.isStaff && store.formState.folio"
          v-model="store.formState.folio"
          data-testid="form-section-folio-number"
          name="folio"
        />

        <FormConfirmAuthorization
          v-if="store.formState.authorization"
          v-model="store.formState.authorization"
          data-testid="form-section-authorization"
          :entity-type="entityType"
          :show-completing-party="store.isStaff"
          name="authorization"
        />

        <!-- coops certify with a legal name instead of the authorization checkbox -->
        <FormCertify
          v-if="!store.isStaff && store.config.certify === 'certified-by' && store.formState.certify"
          v-model="store.formState.certify"
          data-testid="form-section-certify"
          :entity-type="entityType"
          name="certify"
        />

        <StaffPaymentFieldset
          v-if="store.isStaff && store.formState.staffPayment"
          ref="staff-pay-ref"
          v-model="store.formState.staffPayment"
          data-testid="form-section-staff-payment"
          :initializing
        />
      </template>
    </FormReviewWrapper>
  </UForm>
</template>
