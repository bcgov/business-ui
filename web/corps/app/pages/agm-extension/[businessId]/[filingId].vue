<script setup lang="ts">
import type { FormErrorEvent } from '@nuxt/ui'
import type { FetchError } from 'ofetch'

const { t } = useI18n()
const store = useAgmExtensionReviewStore()
const { initializing } = storeToRefs(store)
const route = useRoute()
const rtc = useRuntimeConfig().public
const accountStore = useConnectAccountStore()
const modal = useFilingModals()
const { handleButtonLoading, setAlertText: setBtnCtrlAlert, setButtonControl } = useConnectButtonControl()

const businessId = route.params.businessId as string
const filingId = route.params.filingId as string // the submitted AGM extension request's filing ID

const filingText = {
  breadcrumb: t('page.agmExtension.breadcrumb'),
  h1: t('page.agmExtension.h1'),
  title: t('page.agmExtension.title')
}

definePageMeta({
  layout: 'tombstone-buttons',
  middleware: ['connect-auth']
})

useHead({ title: filingText.title })

const submitting = ref(false)

// staff come from, and go back to, the request list on the staff dashboard
const staffDashboardUrl = `${rtc.authWebUrl}staff/dashboard/active`
const breadcrumbs = computed(() => [
  { label: t('label.staffDashboard'), to: staffDashboardUrl, external: true, appendAccountId: true },
  { label: filingText.breadcrumb }
])

async function returnToStaffDashboard() {
  await navigateTo(`${staffDashboardUrl}?accountid=${accountStore.currentAccount.id}`, { external: true })
}

async function init(initBusinessId: string, initFilingId?: string) {
  await store.init(initBusinessId, initFilingId)

  // nothing to submit once the request is approved, or when it did not load
  if (!store.canDecide) {
    setButtonControl({
      leftGroup: {
        buttons: [{
          label: t('label.back'),
          variant: 'outline',
          icon: 'i-mdi-chevron-left',
          onClick: returnToStaffDashboard
        }]
      },
      rightGroup: { buttons: [] }
    })
  }
}

async function submitReview() {
  try {
    submitting.value = true
    handleButtonLoading(true, 'right', 1)
    await store.submit()
    await returnToStaffDashboard()
  } catch (error) {
    // the API explains why a decision was not saved (ex: the request was decided in the meantime)
    const message = (error as FetchError<{ message?: string }>).response?._data?.message
    if (message) {
      setBtnCtrlAlert(message, 'right', 1)
    } else {
      modal.openSaveFilingErrorModal(error)
    }
    handleButtonLoading(false)
    submitting.value = false
  }
}

function onReviewError(event: FormErrorEvent) {
  onFormSubmitError(event)
}

useFilingPageWatcher({
  store: { init },
  businessId,
  filingType: FilingType.AGM_EXTENSION,
  draftId: filingId, // route param filingId = the submitted request, loaded by the review store
  saveFiling: null,
  cancelFiling: { onClick: returnToStaffDashboard, removeAlertSpacing: true, class: 'grow-0' },
  submitFiling: {
    label: t('page.agmExtension.submit'),
    form: 'agm-extension-review-form',
    removeAlertSpacing: true,
    class: 'justify-center grow-0 w-fit'
  },
  breadcrumbs,
  // a decision is not saved until it is submitted
  setOnBeforeSessionExpired: async () => {}
})
</script>

<template>
  <div class="py-6 space-y-6 sm:py-10 sm:space-y-10">
    <ConnectSpinner v-if="initializing" fullscreen />
    <h1 id="filing-h1">
      {{ filingText.h1 }}
    </h1>

    <FormAgmExtensionStep2 view-only :aria-label="filingText.h1" />
    <FormAgmExtensionReview
      v-if="store.review"
      id="agm-extension-review-form"
      v-model="store.formState"
      :recommendation="store.recommendation"
      :review="store.review"
      :submitter="store.submitter"
      :current-deadline="store.currentDeadline"
      :disabled="submitting"
      :aria-label="$t('page.agmExtension.staffReview.heading')"
      @submit="submitReview"
      @error="onReviewError"
    />
  </div>
</template>
