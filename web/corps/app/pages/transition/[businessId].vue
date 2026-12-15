<script setup lang="ts">
import type { FormErrorEvent } from '@nuxt/ui'
import type { FetchError } from 'ofetch'
import { omit } from 'es-toolkit'

const { t } = useI18n()
const store = useTransitionStore()
const { initializing } = storeToRefs(store)
const urlParams = useUrlSearchParams('history')
const route = useRoute()
const { setAlert: setPartiesAlert } = useFilingAlerts('manage-parties')
const { setAlert: setOfficesAlert } = useFilingAlerts('manage-offices')
const { setAlert: setSharesAlert } = useFilingAlerts('manage-share-structure')
const { breadcrumbs, dashboardUrl } = useFilingNavigation(t('page.transition.h1'))
const modal = useFilingModals()
const {
  handleButtonLoading,
  setAlertText: setBtnCtrlAlert
} = useConnectButtonControl()

const businessId = route.params.businessId as string
const FILING_TYPE = FilingType.TRANSITION

const {
  canSave,
  canCancel,
  initBeforeUnload,
  revokeBeforeUnload
} = useFilingTaskGuards(
  [
    [
      () => omit(store.initialFormState, ['confirmDirectors', 'confirmOffices']),
      () => omit(store.formState, ['confirmDirectors', 'confirmOffices'])
    ],
    [() => store.initialOffices, () => store.offices],
    [() => store.initialDirectors, () => store.directors],
    [() => store.initialShareClasses, () => store.shareClasses]
  ]
)

definePageMeta({
  layout: 'connect-pay-tombstone-buttons-stacked',
  middleware: ['connect-auth']
})

useHead({
  title: t('page.transition.title')
})

function checkActiveSubForm() {
  const msg = t('text.finishTaskBeforeOtherChanges')
  const hasActiveSubForm
    = (store.formState.activeOffice && setOfficesAlert('office-address-form', msg))
      || (store.formState.activeDirector && setPartiesAlert('party-details-form', msg))
      || (store.formState.activeShareStructure && setSharesAlert('share-class-form', msg))
      || (store.formState.activeShareStructure && setSharesAlert('share-series-form', msg))

  return hasActiveSubForm
}

async function reviewAndConfirm() {
  try {
    if (checkActiveSubForm()) {
      return
    }
    if (store.shareClasses.filter(sc => !sc.new.actions.includes(ActionType.REMOVED)).length === 0) {
      setSharesAlert('share-structure-table', t('text.shareStructureMustContainAtleastOneClass'))
      throw new Error('missing-share-structure')
    }
    nextStep()
  } catch (e) {
    if (e && typeof e === 'object' && 'errors' in e) {
      onFormSubmitError(e as FormErrorEvent)
    }
    setBtnCtrlAlert(t('validation.pleaseCompleteRequiredInfo'), 'right', 1)
  }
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
    const e = error as FetchError<TransitionDraftState>
    // in case there was a failure and it saved a draft
    const filingResp = e.response?._data
    const urlParams = useUrlSearchParams()
    const savedDraftId = filingResp?.filing?.header?.filingId
    // a response without a filing (eg a stale draft 409) must keep the resumed draft's id in the url
    if (savedDraftId) {
      urlParams.draft = String(savedDraftId)
    }
    modal.openSaveFilingErrorModal(error)
    handleButtonLoading(false)
    initBeforeUnload()
  }
}

async function saveFiling(enableUnsavedChangesBlock = true) {
  if (isViewOnly.value) {
    return
  }

  try {
    if (enableUnsavedChangesBlock) {
      if (checkActiveSubForm()) {
        return
      }
      if (!canSave()) {
        return setBtnCtrlAlert(t('text.noChangesToSave'), 'right', 0)
      }
    }
    await store.submit(false)
    revokeBeforeUnload()
    await navigateTo(dashboardUrl.value, { external: true })
  } catch (error) {
    if (enableUnsavedChangesBlock) {
      await modal.openSaveFilingErrorModal(error)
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

const { currentStep, nextStep, viewOnly: isViewOnly } = useFilingPageWatcher({
  store,
  businessId,
  filingSubType: undefined,
  filingType: FILING_TYPE,
  draftId: urlParams.draft as string | undefined,
  filedByStaff: () => store.draftFilingState.filedByStaff,
  viewOnlyBackButton: { onClick: () => navigateTo(dashboardUrl.value, { external: true }) },
  breadcrumbs,
  setOnBeforeSessionExpired: async () => {
    if (!isViewOnly.value && canSave()) {
      await saveFiling(false)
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
        form: 'transition-filing-step-1',
        type: 'submit',
        onClick: undefined
      }
    },
    { submitFiling: { form: 'transition-filing-step-2', type: 'submit' } }
  ],
  buttonLayout: 'stackedDefault'
})
</script>

<template>
  <div class="py-6 space-y-6 sm:py-10 sm:space-y-10">
    <ConnectSpinner v-if="initializing" fullscreen />
    <div class="space-y-2">
      <h1 id="filing-h1">
        {{ $t('page.transition.h1') }}
      </h1>
      <ConnectI18nHelper
        as="p"
        translation-path="page.transition.desc"
      />
    </div>
    <AlertDraftRebase />
    <FormTransitionStep1
      v-if="currentStep === 1"
      id="transition-filing-step-1"
      @submit="reviewAndConfirm"
    />
    <FormTransitionStep2
      v-if="currentStep === 2"
      id="transition-filing-step-2"
      :view-only="isViewOnly"
      @submit="submitFiling"
    />
  </div>
</template>
