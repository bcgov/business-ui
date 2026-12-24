<script setup lang="ts">
const { t } = useI18n()
const store = useDirectorsStore()
const { initializing } = storeToRefs(store)
const { setAlert: setSubFormAlert } = useFilingAlerts('manage-parties')
const { hasChanges: hasDirectorChanges } = useManageParties()
const { setAlertText: setBtnCtrlAlert } = useConnectButtonControl()
const step1Ref = useTemplateRef('step-1')

const FORM_ID = 'manage-directors-filing'

definePageMeta({
  layout: 'connect-pay-tombstone-buttons-stacked',
  middleware: ['connect-auth']
})

// a director open in the party details sub form must be completed before saving or submitting
async function checkActiveSubForm() {
  if (store.formState.activeParty !== undefined) {
    setSubFormAlert('party-details-form', t('text.finishTaskBeforeOtherChanges'))
    return true
  }
  try {
    // step 1 only: the date field is not mounted on the review step
    await step1Ref.value?.effectiveDateForm?.formRef?.validate()
  } catch {
    return true
  }
  return false
}

async function reviewAndConfirm() {
  setBtnCtrlAlert(undefined)
  if (await checkActiveSubForm()) {
    return
  }
  if (!canSubmit()) {
    // index 1 = the primary button, so the alert sits under it
    setBtnCtrlAlert(t('text.noChangesToSubmit'), 'right', 1)
    return
  }
  nextStep()
}

const { canSubmit, currentStep, filingText, nextStep, submitFiling, viewOnly: isViewOnly } = useFilingPage({
  store,
  filingType: FilingType.CHANGE_OF_DIRECTORS,
  formId: FORM_ID,
  i18nPrefix: 'page.changeOfDirectors',
  watchers: [
    [() => store.initialFormState, () => store.formState],
    [() => store.initialDirectors, () => store.directors]
  ],
  // a director change must change at least one director to be submittable
  submitCondition: hasDirectorChanges,
  preTaskGuard: checkActiveSubForm,
  watcher: {
    backButton: { removeAlertSpacing: true },
    saveFiling: {
      removeAlertSpacing: true,
      class: 'min-w-[300px] justify-center'
    },
    cancelFiling: { removeAlertSpacing: true },
    submitFiling: {
      removeAlertSpacing: true,
      class: 'min-w-[300px] justify-center'
    },
    steps: [
      {
        cancelFiling: { class: 'min-w-[300px] justify-center' },
        submitFiling: {
          label: t('label.reviewAndConfirm'),
          onClick: reviewAndConfirm
        }
      },
      {
        submitFiling: {
          form: FORM_ID,
          type: 'submit'
        }
      }
    ],
    buttonLayout: 'stackedDefault'
  }
})

// sync paid/free fee when the directors table changes
watch(() => store.directors, async (directors) => {
  await syncDirectorChangeFee(directors, {
    paidCode: store.config.paidFeeCode,
    freeCode: store.config.freeFeeCode
  })
}, { deep: true })
</script>

<template>
  <div class="py-6 space-y-6 sm:py-10 sm:space-y-10">
    <ConnectSpinner v-if="initializing" fullscreen />

    <div class="space-y-4">
      <h1>{{ currentStep === 1 ? filingText.h1 : $t('page.changeOfDirectors.reviewH1') }}</h1>
      <p v-if="currentStep === 1">
        {{ filingText.desc }}
      </p>
    </div>
    <AlertDraftRebase />

    <ManageDirectorsStep1
      v-if="currentStep === 1"
      ref="step-1"
      :aria-label="filingText.h1"
    />
    <ManageDirectorsStep2
      v-if="currentStep === 2"
      :id="FORM_ID"
      data-testid="manage-directors-review-form"
      :view-only="isViewOnly"
      :aria-label="$t('page.changeOfDirectors.reviewH1')"
      @submit="submitFiling"
    />
  </div>
</template>
