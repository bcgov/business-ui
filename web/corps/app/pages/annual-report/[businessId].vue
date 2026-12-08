<script setup lang="ts">
import { z } from 'zod'

const store = useAnnualReportStore()
const { initializing } = storeToRefs(store)
const businessStore = useBusinessStore()
const staffPayFormRef = useTemplateRef<StaffPaymentFieldsetRef>('staff-pay-ref')
const { t } = useI18n()

definePageMeta({
  // the Cancel / Confirm and Pay buttons sit under the fee summary, as in the design
  layout: 'connect-pay-tombstone-buttons-stacked',
  middleware: ['connect-auth']
})

const { filingText, onError, submitFiling } = useFilingPage({
  store,
  filingType: FilingType.ANNUAL_REPORT,
  formId: 'annual-report-filing',
  i18nPrefix: 'page.annualReport',
  i18nParams: () => ({ year: store.arYear ?? '' }),
  watchers: [
    [() => store.initialFormState, () => store.formState]
  ],
  // the filing has no user editable data - it is submittable as soon as the page has initialized
  submitCondition: () => !initializing.value,
  submitGuard: 'silent',
  preferApiMessageOnError: true,
  // there is no user input worth saving - Confirm and Pay / Cancel only
  saveEnabled: false,
  staffPayRef: staffPayFormRef,
  watcher: {
    buttonLayout: 'stackedDefault',
    cancelFiling: { removeAlertSpacing: true },
    submitFiling: { label: t('label.confirmAndPay'), removeAlertSpacing: true, class: 'min-w-[300px] justify-center' }
  }
})
</script>

<template>
  <div>
    <ConnectSpinner v-if="initializing" fullscreen />
    <UForm
      id="annual-report-filing"
      ref="annual-report-filing"
      :state="store.formState"
      :schema="z.any()"
      novalidate
      class="py-6 space-y-6 sm:py-10 sm:space-y-10"
      :aria-label="filingText.h1"
      @error="onError"
      @submit="submitFiling"
    >
      <div class="space-y-4">
        <h1>{{ filingText.h1 }}</h1>
        <ConnectI18nHelper as="p" translation-path="page.annualReport.desc" />
      </div>
      <AlertDraftRebase />

      <section
        class="flex flex-col gap-2 sm:flex-row sm:gap-6 bg-white rounded shadow-xs padding-xy-default"
        aria-labelledby="ar-date-heading"
        data-testid="ar-date-section"
      >
        <h2 id="ar-date-heading" class="text-base leading-6 sm:basis-1/4">
          {{ $t('page.annualReport.arDate') }}
        </h2>
        <p data-testid="ar-date-value">
          {{ store.asOfDate ? toReadableDate(store.asOfDate) : '' }}
        </p>
      </section>

      <!-- the offices and directors are the business's current ones (as of today) - read only -->
      <ManageOffices
        variant="readonly"
        data-testid="office-addresses-section"
        :loading="initializing"
        :empty-text="$t('label.noOffices')"
        :table-title="$t('label.officeAddresses')"
        icon="i-bcreg-office-address"
      />

      <ManageParties
        variant="readonly"
        data-testid="directors-section"
        :loading="initializing"
        :empty-text="$t('label.noDirectors')"
        :table-title="$t('label.directors')"
        :columns-to-display="['name', 'mailing', 'delivery', 'effectiveDates']"
      />

      <FormFolio
        v-if="!store.isStaff && store.formState.folio"
        v-model="store.formState.folio"
        data-testid="form-section-folio-number"
        :disabled="initializing"
        name="folio"
      />

      <FormConfirmAuthorization
        v-if="store.formState.authorization"
        v-model="store.formState.authorization"
        data-testid="form-section-authorization"
        :entity-type="getCorpFullDescription(businessStore.business?.legalType, businessStore.business?.legalType)"
        name="authorization"
        :show-completing-party="store.isStaff"
      />

      <StaffPaymentFieldset
        v-if="store.isStaff && store.formState.staffPayment"
        ref="staff-pay-ref"
        v-model="store.formState.staffPayment"
        :initializing
      />
    </UForm>
  </div>
</template>
