<script setup lang="ts">
import type { FormErrorEvent } from '@nuxt/ui'
import { z } from 'zod'

const store = useTransitionStore()
const businessStore = useBusinessStore()
const staffPayFormRef = useTemplateRef<StaffPaymentFieldsetRef>('staff-pay-ref')
defineProps<{
  viewOnly?: boolean
}>()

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
    ref="ta-form-step-2"
    :state="store.formState"
    :schema="z.any()"
    novalidate
    class="space-y-6 sm:space-y-10"
    @error="onError"
  >
    <FormReviewWrapper :view-only="viewOnly">
      <section class="space-y-6" data-testid="review-section">
        <div>
          <h2 class="text-base">
            1. {{ $t('label.reviewAndConfirm') }}
          </h2>
          <p>{{ $t('text.officeDirectorsSharesMustBeCorrectBeforeFiling') }}</p>
        </div>

        <ManageOffices
          variant="readonly"
          data-testid="office-addresses-section"
          :loading="store.initializing"
          :empty-text="$t('label.noOffices')"
          :table-title="$t('label.offices')"
        />

        <ManageParties
          data-testid="current-directors-section"
          :loading="store.initializing"
          :empty-text="$t('label.noDirectors')"
          :table-title="$t('label.directors')"
          variant="readonly"
          :columns-to-display="['name', 'mailing', 'delivery', 'effectiveDates']"
        />

        <ManageShareStructure
          data-testid="share-structure-section"
          :loading="store.initializing"
          :empty-text="$t('label.noShareClasses')"
          variant="readonly"
        />
      </section>

      <FormPreExistingCompanyProvisions order="2" data-testid="provisions-section" />

      <template #submission-fields>
        <!-- TEMPORARY: numbered heading and description until the transition design is updated -->
        <div v-if="store.formState.documentDelivery" class="flex flex-col gap-4 sm:gap-6">
          <div class="flex flex-col gap-1">
            <h2 class="text-base">
              3. {{ $t('label.documentDelivery') }}
            </h2>
            <p>{{ $t('text.transitionDocumentDeliveryDescription') }}</p>
          </div>
          <FormDocumentDelivery
            v-model="store.formState.documentDelivery"
            name="documentDelivery"
            :loading="store.initializing"
            :registered-office-email="businessStore.businessContact?.email"
          />
        </div>

        <FormFolio
          v-if="!store.isStaff && store.formState.folio"
          v-model="store.formState.folio"
          data-testid="folio-section"
          order="4"
          name="folio"
        />

        <FormCertify
          v-if="!store.isStaff && store.formState.certify"
          v-model="store.formState.certify"
          :entity-type="getCorpFullDescription(businessStore.business?.legalType, businessStore.business?.legalType)"
          name="certify"
        />

        <StaffPaymentFieldset
          v-if="store.isStaff && store.formState.staffPayment"
          ref="staff-pay-ref"
          v-model="store.formState.staffPayment"
          order="4"
          :initializing="store.initializing"
        />
      </template>
    </FormReviewWrapper>
  </UForm>
</template>
