<script setup lang="ts">
import { z } from 'zod'
import { DateTime } from 'luxon'

const { t } = useI18n()

const store = useDirectorsStore()
const { initializing, loadingDirectors } = storeToRefs(store)
const businessStore = useBusinessStore()
const effectiveDateFormRef = useTemplateRef<FormEffectiveDateRef>('effective-date-form')

defineExpose({ effectiveDateForm: effectiveDateFormRef })

const directorChangeProps = computed(() =>
  getDirectorChangeManagePartiesProps(
    businessStore.business?.legalType !== 'CP',
    store.effectiveDate
  )
)

/** Effective date model bridging store.effectiveDate ↔ FormEffectiveDate's EffectiveDateSchema. */
const effectiveDateModel = ref<EffectiveDateSchema>({ dateInput: store.effectiveDate })

// sync the local model when init completes (e.g. draft restores a date)
watch(() => store.initializing, (isInitializing) => {
  if (!isInitializing) {
    effectiveDateModel.value = { dateInput: store.effectiveDate }
  }
})

const hasDirectorChanges = computed(() =>
  store.directors.some(director => director.new.actions.length > 0)
)

const pendingEffectiveDate = ref<IsoDatePacific | ''>()

const modal = useFilingModals()

watch(effectiveDateModel, async (val) => {
  const dateInput = val.dateInput ?? ''

  // Allow an empty date (cleared using the X), but ignore incomplete/invalid input.
  if (dateInput && !/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    return
  }

  const newDate = dateInput as IsoDatePacific | ''

  // Nothing to do if the selected date hasn't changed.
  if (newDate === store.effectiveDate) {
    return
  }

  if (hasDirectorChanges.value) {
    pendingEffectiveDate.value = newDate

    const cancelReset = () => {
      pendingEffectiveDate.value = undefined
      effectiveDateModel.value = { dateInput: store.effectiveDate }
      effectiveDateInputKey.value++
    }

    const confirmReset = async () => {
      const confirmedDate = pendingEffectiveDate.value
      if (confirmedDate === undefined) {
        return
      }

      pendingEffectiveDate.value = undefined
      store.effectiveDate = confirmedDate

      if (confirmedDate) {
        await store.loadDirectorsForDate(confirmedDate)
      } else {
        store.clearDirectors()
      }
    }

    await modal.openResetDirectorListModal(confirmReset, cancelReset)
    return
  }

  // No table changes: apply the date change immediately.
  store.effectiveDate = newDate

  if (newDate) {
    await store.loadDirectorsForDate(newDate)
  } else {
    store.clearDirectors()
  }
})

/** Min/max bounds for the effective date picker, driven by the business type config. */
const effectiveDateBounds = computed<DateBounds>(() => {
  const business = businessStore.business as BusinessData | undefined
  if (!business) {
    return { max: { date: getToday() } }
  }

  const foundingDate = business.foundingDate?.split('T')[0]
  let minDate: string | undefined

  if (store.config.minDateSource === 'latestOfCodAr') {
    // coops: latest of last director change or last annual report
    const candidates = [business.lastDirectorChangeDate, business.lastAnnualReportDate].filter(Boolean)
    minDate = candidates.sort().at(-1) ?? foundingDate
  }
  else {
    // corps: backdating is allowed all the way to the founding date
    minDate = foundingDate
  }

  return {
    min: minDate ? { date: minDate } : undefined,
    max: { date: getToday() }
  }
})

const warning = computed(() => getDirectorWarning(store.directors, store.config.warnings))

const hasSelectedEffectiveDate = computed(() =>
  Boolean(store.effectiveDate)
)

const directorsTableTitle = computed(() => {
  if (!hasSelectedEffectiveDate.value) {
    return ''
  }

  const date = DateTime.fromISO(store.effectiveDate)

  return t('label.directorsAsOf', { date: date.toFormat('MMMM d, yyyy') })
})

const incorporationDateLabel = computed(() => {
  const date = businessStore.business?.foundingDate?.split('T')[0]
  return date
    ? DateTime.fromISO(date).toFormat('MMMM d, yyyy')
    : ''
})

const effectiveDateInputKey = ref(0)
</script>

<template>
  <UForm
    data-testid="manage-directors-form"
    :state="store.formState"
    :schema="z.any()"
    novalidate
    class="space-y-6 sm:space-y-10"
  >
    <UAlert
      v-if="!initializing"
      data-testid="manage-directors-date-alert"
      icon="i-mdi-information-outline"
      color="info"
      variant="subtle"
      :ui="{ root: 'bg-white ring-info-500' }"
      :description="$t('text.directorChangeDateDesc', { date: incorporationDateLabel })"
    />

    <!-- Effective Date -->
    <ConnectPageSection
      ui-body="px-4 py-4 sm:px-6"
      data-testid="effective-date-section"
    >
      <FormEffectiveDate
        v-if="!initializing"
        :key="effectiveDateInputKey"
        ref="effective-date-form"
        v-model="effectiveDateModel"
        :bounds="effectiveDateBounds"
        :label="$t('label.directorChangeDate')"
        :input-label="$t('label.enterOrSelectDate')"
        data-testid="effective-date-input"
      />
    </ConnectPageSection>

    <!-- Directors -->
    <template v-if="hasSelectedEffectiveDate">
      <UAlert
        v-if="warning && !initializing && !loadingDirectors"
        color="warning"
        variant="subtle"
        icon="i-mdi-alert"
        :description="warning.message"
        data-testid="director-warning"
      />

      <ManageParties
        v-model:active-subject="store.formState.activeParty"
        v-bind="directorChangeProps"
        :loading="initializing || loadingDirectors"
        :empty-text="initializing || loadingDirectors ? $t('label.loading') : $t('label.noDirectors')"
        :table-title="directorsTableTitle"
        :effective-date="store.effectiveDate"
        subject="Director"
        data-testid="manage-directors"
      />
    </template>
  </UForm>
</template>
