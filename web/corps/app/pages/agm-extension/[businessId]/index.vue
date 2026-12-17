<script setup lang="ts">
import type { FormErrorEvent } from '@nuxt/ui'
import type { FetchError } from 'ofetch'

const { t, tm, rt } = useI18n()
const store = useAgmExtensionStore()
const { initializing } = storeToRefs(store)
const route = useRoute()
const modal = useFilingModals()
const { handleButtonLoading } = useConnectButtonControl()
const urlParams = useUrlSearchParams('history')

const businessId = route.params.businessId as string
const filingType = FilingType.AGM_EXTENSION
const filingText = {
  breadcrumb: t('page.agmExtension.breadcrumb'),
  h1: t('page.agmExtension.h1'),
  reviewH1: t('page.agmExtension.reviewH1'),
  title: t('page.agmExtension.title')
}

const { breadcrumbs, dashboardUrl } = useFilingNavigation(filingText.breadcrumb)

definePageMeta({
  layout: 'connect-pay-tombstone-buttons',
  middleware: ['connect-auth']
})

useHead({ title: filingText.title })

const { canSave, canCancel, initBeforeUnload, revokeBeforeUnload } = useFilingTaskGuards([
  [() => store.initialFormState, () => store.formState]
])

function onStepError(event: FormErrorEvent) {
  onFormSubmitError(event)
}

function reviewAndConfirm() {
  nextStep()
}

async function submitFiling() {
  if (isViewOnly.value) {
    return
  }

  try {
    handleButtonLoading(true, 'right', 1)
    await store.submit(true)
    revokeBeforeUnload()
    await navigateTo(dashboardUrl.value, { external: true })
  } catch (error) {
    const filingError = error as FetchError<AgmExtensionDraftState>
    const savedDraftId = filingError.response?._data?.filing?.header?.filingId
    if (savedDraftId) {
      urlParams.draft = String(savedDraftId)
    }
    modal.openSaveFilingErrorModal(error)
    handleButtonLoading(false)
    initBeforeUnload()
  }
}

async function saveFiling() {
  if (isViewOnly.value) {
    return
  }

  try {
    await store.submit(false)
    revokeBeforeUnload()
    await navigateTo(dashboardUrl.value, { external: true })
  } catch (error) {
    console.error('Failed to save the AGM Extension draft before session expiry.', error)
  }
}

async function cancelFiling() {
  if (!canCancel()) {
    return
  }
  await navigateTo(dashboardUrl.value, { external: true })
}

const { currentStep, nextStep, viewOnly: isViewOnly } = useFilingPageWatcher({
  store,
  businessId,
  filingType,
  draftId: urlParams.draft as string | undefined,
  filedByStaff: () => store.draftFilingState.filedByStaff,
  viewOnlyBackButton: { onClick: () => navigateTo(dashboardUrl.value, { external: true }) },
  breadcrumbs,
  backButton: { removeAlertSpacing: true },
  saveFiling: null,
  cancelFiling: { onClick: cancelFiling, removeAlertSpacing: true, class: 'grow-0' },
  submitFiling: { removeAlertSpacing: true, class: 'justify-center grow-0 w-fit' },
  steps: [
    {
      submitFiling: {
        label: t('label.reviewAndConfirm'),
        form: 'agm-extension-filing-step-1',
        onClick: undefined,
        type: 'submit'
      }
    },
    {
      submitFiling: {
        label: store.isStaff ? t('page.agmExtension.submit') : t('page.agmExtension.submitForReview'),
        form: 'agm-extension-filing-step-2',
        type: 'submit'
      }
    }
  ],
  setOnBeforeSessionExpired: async () => {
    if (!isViewOnly.value && canSave()) {
      await saveFiling()
    }
  }
})
</script>

<template>
  <div class="py-6 space-y-6 sm:py-10 sm:space-y-10">
    <ConnectSpinner v-if="initializing" fullscreen />

    <div class="space-y-4">
      <h1>{{ currentStep === 1 ? filingText.h1 : filingText.reviewH1 }}</h1>
      <HelpExpansion v-if="currentStep === 1" :label="$t('page.agmExtension.helpLabel')">
        <h2 class="text-center text-lg font-bold">
          {{ $t('page.agmExtension.helpTitle') }}
        </h2>
        <p
          v-for="(item, index) in (tm('page.agmExtension.helpExceptions') as unknown[])"
          :key="index"
        >
          {{ rt(item as string) }}
        </p>
      </HelpExpansion>
    </div>
    <AlertDraftRebase />

    <FormAgmExtensionStep1
      v-if="currentStep === 1"
      id="agm-extension-filing-step-1"
      :aria-label="filingText.h1"
      @submit="reviewAndConfirm"
      @error="onStepError"
    />
    <FormAgmExtensionStep2
      v-if="currentStep === 2"
      id="agm-extension-filing-step-2"
      :view-only="isViewOnly"
      :aria-label="filingText.reviewH1"
      @submit="submitFiling"
      @error="onStepError"
    />
  </div>
</template>
