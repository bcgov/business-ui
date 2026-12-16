<script setup lang="ts">
import type { FormErrorEvent } from '@nuxt/ui'
import { z } from 'zod'

const store = useCourtOrderStore()
const staffPayFormRef = useTemplateRef<StaffPaymentFieldsetRef>('staff-pay-ref')

// only documents that will be submitted with the filing are reviewed
const activeDocs = computed(() => (store.formState.courtOrder.files ?? []).filter(file =>
  file.action !== CourtOrderFileAction.DELETED
  && [CourtOrderFileStatus.SUCCESS, CourtOrderFileStatus.IDLE].includes(file.status)
))
const courtOrderDocs = computed(() => activeDocs.value.filter(file => file.type === DocumentTypeClient.COURT_ORDER))
const supportingDocs = computed(() =>
  activeDocs.value.filter(file => file.type === DocumentTypeClient.SUPPORTING_DOCUMENT)
)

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
    :state="store.formState"
    :schema="z.any()"
    novalidate
    class="space-y-6 sm:space-y-10"
    @error="onError"
  >
    <FormReviewWrapper>
      <section class="space-y-6" data-testid="review-section">
        <div>
          <h2 class="text-base">
            {{ $t('label.reviewAndConfirm') }}
          </h2>
          <p>{{ $t('page.courtOrder.descReview') }}</p>
        </div>

        <ConnectPageSection
          data-testid="review-court-order-section"
          :heading="{ label: $t('label.courtOrderAndPoa'), icon: 'i-mdi-home-city-outline' }"
        >
          <FormReviewList :divided="false">
            <FormReviewRow :label="$t('label.courtOrder')">
              <p data-testid="review-court-order-number" class="break-words">
                {{ store.formState.courtOrder.fileNumber }}
              </p>
            </FormReviewRow>

            <FormReviewRow :label="$t('label.planOfArrangement')">
              <p data-testid="review-court-order-poa">
                {{ $t(store.formState.courtOrder.effectOfOrder ? 'label.yes' : 'label.no') }}
              </p>
            </FormReviewRow>

            <FormReviewRow :label="$t('label.courtOrderDetails')">
              <p data-testid="review-court-order-details">
                {{ store.formState.courtOrder.orderDetails?.trim() }}
              </p>
            </FormReviewRow>

            <FormReviewRow :label="$t('label.courtOrderDocument')">
              <div data-testid="review-court-order-document" class="min-w-0">
                <FormCourtOrderPoaFullFileUploadList
                  v-if="courtOrderDocs.length"
                  :aria-label="$t('label.uploadedCourtOrders')"
                >
                  <FormCourtOrderPoaFullFileUploadItem
                    v-for="doc in courtOrderDocs"
                    :key="doc.id"
                    v-bind="doc"
                    readonly
                  />
                </FormCourtOrderPoaFullFileUploadList>
                <p v-else>
                  {{ $t('label.none') }}
                </p>
              </div>
            </FormReviewRow>

            <FormReviewRow
              v-if="supportingDocs.length"
              :label="$t('label.supportingDocuments')"
            >
              <div data-testid="review-supporting-documents" class="min-w-0">
                <FormCourtOrderPoaFullFileUploadList :aria-label="$t('label.uploadedSupportingDocs')">
                  <FormCourtOrderPoaFullFileUploadItem
                    v-for="doc in supportingDocs"
                    :key="doc.id"
                    v-bind="doc"
                    readonly
                  />
                </FormCourtOrderPoaFullFileUploadList>
              </div>
            </FormReviewRow>
          </FormReviewList>
        </ConnectPageSection>
      </section>

      <template #submission-fields>
        <StaffPaymentFieldset
          ref="staff-pay-ref"
          v-model="store.formState.staffPayment"
          :initializing="store.initializing"
        />
      </template>
    </FormReviewWrapper>
  </UForm>
</template>
