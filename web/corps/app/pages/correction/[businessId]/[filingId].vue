<script setup lang="ts">
const { t } = useI18n()
const store = useCorrectionStore()
const route = useRoute()
const { breadcrumbs, dashboardUrl } = useFilingNavigation(t('page.correction.h1'))
const modal = useFilingModals()
const { handleButtonLoading, setAlertText: setBtnCtrlAlert } = useConnectButtonControl()

const businessId = route.params.businessId as string
const filingId = route.params.filingId as string // the pre-created correction draft filing ID
const FILING_TYPE = FilingType.CORRECTION

const { hasAnyChanges, triggerActiveSubFormAlerts } = useCorrectionHelper()

const {
  canSubmit,
  canSave,
  canCancel,
  initBeforeUnload,
  revokeBeforeUnload
} = useFilingTaskGuards(
  [
    [() => store.initialFormState, () => store.formState],
    [() => store.initialDirectors, () => store.directors],
    [() => store.initialReceivers, () => store.receivers],
    [() => store.initialLiquidators, () => store.liquidators],
    [() => store.initialCustodians, () => store.custodians],
    [() => store.initialOffices, () => store.offices],
    [() => store.initialShareClasses, () => store.shareClasses],
    [() => store.initialNameTranslations, () => store.nameTranslations],
    [() => store.initialResolutionDates, () => store.resolutionDates],
    [() => store.initialCourtOrders, () => store.courtOrders],
    [() => store.initialAmalgamation, () => store.amalgamation],
    [() => store.initialAmalStmnt, () => store.amalStmnt]
  ],
  // At least one correctable section must have changes to allow submission
  () => hasAnyChanges.value
)

definePageMeta({
  layout: 'connect-pay-tombstone-buttons-stacked',
  middleware: ['connect-auth']
})

useHead({
  title: t('page.correction.title')
})

function reviewAndConfirm() {
  setBtnCtrlAlert(undefined)
  if (triggerActiveSubFormAlerts()) {
    return
  }
  if (!canSubmit()) {
    return setBtnCtrlAlert(t('text.noChangesToSubmit'), 'right', 1)
  }
  nextStep()
}

async function submitFiling() {
  try {
    setBtnCtrlAlert(undefined)
    if (triggerActiveSubFormAlerts()) {
      return
    }
    if (!canSubmit()) {
      return setBtnCtrlAlert(t('text.noChangesToSubmit'), 'right', 1)
    }
    handleButtonLoading(true, 'right', 1)
    await store.submit(true)
    revokeBeforeUnload()
    await navigateTo(dashboardUrl.value, { external: true })
    handleButtonLoading(false)
  } catch (error) {
    modal.openSaveFilingErrorModal(error)
    handleButtonLoading(false)
    initBeforeUnload()
  }
}

async function saveFiling(resumeLater = false, enableUnsavedChangesBlock = true) {
  try {
    if (enableUnsavedChangesBlock) {
      setBtnCtrlAlert(undefined)
      if (triggerActiveSubFormAlerts()) {
        return
      }
      if (!canSave()) {
        return setBtnCtrlAlert(t('text.noChangesToSave'), 'right', 1)
      }
    }
    await store.submit(false)
    revokeBeforeUnload()
    if (resumeLater) {
      await navigateTo(dashboardUrl.value, { external: true })
    }
  } catch (error) {
    if (enableUnsavedChangesBlock) {
      modal.openSaveFilingErrorModal(error)
      initBeforeUnload()
    }
  }
}

async function cancelFiling() {
  if (!canCancel()) {
    return
  }
  await navigateTo(dashboardUrl.value, { external: true })
}

const { currentStep, nextStep } = useFilingPageWatcher({
  store,
  businessId,
  filingType: FILING_TYPE,
  draftId: filingId, // route param filingId = the pre-created correction draft's filing ID
  breadcrumbs,
  setOnBeforeSessionExpired: async () => {
    if (canSave()) {
      await saveFiling(false, false)
    }
  },
  backButton: { removeAlertSpacing: true },
  saveFiling: { onClick: () => saveFiling(true), removeAlertSpacing: true, class: 'min-w-[300px] justify-center' },
  cancelFiling: { onClick: cancelFiling, removeAlertSpacing: true },
  submitFiling: { removeAlertSpacing: true, class: 'min-w-[300px] justify-center' },
  steps: [
    {
      cancelFiling: { class: 'min-w-[300px] justify-center' },
      submitFiling: {
        label: t('label.reviewAndConfirm'),
        form: 'correction-filing-step-1',
        type: 'submit',
        onClick: undefined
      }
    },
    { submitFiling: { form: 'correction-filing-step-2', type: 'submit' } }
  ],
  buttonLayout: 'stackedDefault'
})

/** Step 1: "Correct {filing}", step 2: "Review and Confirm Correct {filing}" */
const heading = computed(() => {
  const filing = store.correctedFilingName
  if (currentStep.value === 2) {
    return filing ? t('page.correction.h1ReviewFiling', { filing }) : t('page.correction.h1Review')
  }
  return filing ? t('page.correction.h1Filing', { filing }) : t('page.correction.h1')
})
</script>

<template>
  <div class="py-6 space-y-6 sm:py-10 sm:space-y-10">
    <ConnectSpinner v-if="store.initializing" fullscreen />
    <div class="space-y-2">
      <h1 id="filing-h1">
        {{ heading }}
      </h1>
      <p v-if="currentStep === 2" class="text-sm">
        {{ $t('text.correctionReviewDescription') }}
      </p>
      <p v-else-if="store.correctedFilingDateDisplay" class="text-sm">
        <strong>{{ $t('label.originalFilingDate') }}:</strong> {{ store.correctedFilingDateDisplay }}
      </p>
    </div>
    <AlertDraftRebase />
    <FormCorrectionStep1
      v-if="currentStep === 1"
      id="correction-filing-step-1"
      @submit="reviewAndConfirm"
    />
    <FormCorrectionStep2
      v-if="currentStep === 2"
      id="correction-filing-step-2"
      @submit="submitFiling"
    />
  </div>
</template>
