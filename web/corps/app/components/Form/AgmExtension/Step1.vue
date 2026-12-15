<script setup lang="ts">
import type { z } from 'zod'
import type { Form, RadioGroupItem } from '@nuxt/ui'
import { DateTime } from 'luxon'

const { t } = useI18n()
const store = useAgmExtensionStore()
const businessStore = useBusinessStore()
const { originalDeadline, prevExpiryDateMin, prevExpiryDateMax } = storeToRefs(store)
const formRef = useTemplateRef<Form<z.output<ReturnType<typeof getAgmExtensionValidationSchema>>>>('agm-extension-form')

const foundingDate = computed(() => businessStore.business?.foundingDate || '')
const validationSchema = computed(() =>
  getAgmExtensionValidationSchema(
    foundingDate.value,
    store.currentDate,
    originalDeadline.value
  )
)
const fieldErrors = computed(() => {
  const errors = formRef.value?.getErrors()

  return {
    isFirstAgm: errors?.find(error => error.name === 'isFirstAgm'),
    isPrevExtension: errors?.find(error => error.name === 'isPrevExtension')
  }
})
const isFirstAgmQuestionVisible = computed(() => {
  const founded = DateTime.fromISO(foundingDate.value, { zone: 'America/Vancouver' })
  const today = DateTime.fromISO(store.currentDate, { zone: 'America/Vancouver' })
  return founded.isValid && today.isValid && today.diff(founded, 'months').months < 30
})
const yearRange = computed(() => getAgmExtensionYearRange(foundingDate.value, store.currentDate))
const yearItems = computed(() =>
  Array.from(
    { length: yearRange.value.maxYear - yearRange.value.minYear + 1 },
    (_, index) => String(yearRange.value.maxYear - index)
  )
)
const isFirstAgmOptions = computed<RadioGroupItem[]>(() => [
  { label: t('label.yes'), value: true },
  { label: t('page.agmExtension.no'), value: false }
])
const isPrevExtensionOptions = computed<RadioGroupItem[]>(() => [
  { label: t('label.yes'), value: true },
  { label: t('label.no'), value: false }
])

const previousAgmMinDate = computed(() => {
  const date = DateTime.fromISO(foundingDate.value, { zone: 'America/Vancouver' })
  return date.isValid ? date.toISODate() ?? undefined : undefined
})

watchEffect(() => {
  if (!store.initializing && foundingDate.value && !isFirstAgmQuestionVisible.value) {
    store.formState.isFirstAgm = false
  }
}, { flush: 'post' })

watch(() => store.formState.isFirstAgm, (isFirstAgm, previousIsFirstAgm) => {
  formRef.value?.clear(/^(year|prevAgmDate)$/)
  if (isFirstAgm === true) {
    store.formState.year = String(yearRange.value.foundingYear)
    store.formState.prevAgmDate = ''
  } else if (isFirstAgm === false && previousIsFirstAgm === true) {
    store.formState.year = ''
  }
})

watch(() => store.formState.isPrevExtension, (hasPreviousExtension) => {
  formRef.value?.clear('prevExpiryDate')
  if (hasPreviousExtension === false) {
    store.formState.prevExpiryDate = ''
  }
})

const formattedDateOfIncorporation = computed(() =>
  foundingDate.value ? toReadableDate(foundingDate.value) : ''
)
</script>

<template>
  <UForm
    ref="agm-extension-form"
    :state="store.formState"
    :schema="validationSchema"
    novalidate
    class="space-y-6 sm:space-y-10"
  >
    <ConnectPageSection
      :heading="{ label: $t('page.agmExtension.businessDetail'), icon: 'i-mdi-domain', level: 'h2' }"
    >
      <ConnectFieldset
        body-variant="card"
        orientation="vertical"
        class="[&>div]:gap-0"
      >
        <dl class="divide-y divide-line-muted">
          <div class="flex flex-col gap-2 padding-xy-default sm:flex-row sm:gap-6">
            <dt class="font-bold text-neutral-highlighted sm:w-64 sm:shrink-0">
              {{ $t('page.agmExtension.businessGoodStanding') }}
            </dt>
            <dd>
              {{ businessStore.business?.goodStanding
                ? $t('label.yes')
                : $t('label.no') }}
            </dd>
          </div>
          <div class="flex flex-col gap-2 padding-xy-default sm:flex-row sm:gap-6">
            <dt class="font-bold text-neutral-highlighted sm:w-64 sm:shrink-0">
              {{ $t('label.incorporationDate') }}
            </dt>
            <dd>{{ formattedDateOfIncorporation }}</dd>
          </div>
        </dl>
      </ConnectFieldset>
    </ConnectPageSection>

    <ConnectPageSection
      :heading="{ label: $t('page.agmExtension.extensionDetail'), icon: 'i-mdi-calendar-range', level: 'h2' }"
    >
      <ConnectFieldset
        body-variant="card"
        orientation="vertical"
        class="[&>div]:gap-0"
        data-testid="agm-extension-request"
      >
        <div class="divide-y divide-line-muted">
          <ConnectFormFieldWrapper
            :label="isFirstAgmQuestionVisible ? $t('page.agmExtension.isFirstAgm') : ''"
            orientation="horizontal"
            padding-class="xy-default"
            :error="fieldErrors.isFirstAgm"
            required
          >
            <div class="space-y-4">
              <UFormField v-if="isFirstAgmQuestionVisible" name="isFirstAgm">
                <URadioGroup
                  v-model="store.formState.isFirstAgm"
                  :items="isFirstAgmOptions"
                  :ui="{ fieldset: 'gap-y-2', item: 'items-center gap-4 text-base' }"
                />
              </UFormField>

              <div
                v-if="!store.initializing && (!isFirstAgmQuestionVisible || store.formState.isFirstAgm === false)"
                class="ml-10 space-y-4"
              >
                <UFormField
                  name="year"
                  :label="$t('label.agmYear')"
                  :ui="{ label: 'font-normal text-neutral' }"
                >
                  <ConnectSelect
                    id="agm-extension-year-input"
                    v-model="store.formState.year"
                    class="w-full"
                    :label="$t('label.annualGeneralMeetingYear')"
                    :items="yearItems"
                    :disabled="store.initializing"
                  />
                </UFormField>

                <UFormField
                  name="prevAgmDate"
                  :label="$t('page.agmExtension.prevAgmDate')"
                  :ui="{ label: 'font-normal text-neutral' }"
                >
                  <ConnectInputDatePicker
                    v-model="store.formState.prevAgmDate"
                    data-testid="previous-agm-date"
                    :label="$t('page.agmExtension.prevAgmDate')"
                    :min-date="previousAgmMinDate"
                    :max-date="store.currentDate"
                    :disabled="store.initializing"
                  />
                </UFormField>
              </div>
            </div>
          </ConnectFormFieldWrapper>

          <ConnectFormFieldWrapper
            :label="$t('page.agmExtension.isPrevExtension')"
            orientation="horizontal"
            padding-class="xy-default"
            :error="fieldErrors.isPrevExtension"
            required
          >
            <div class="flex flex-col gap-4">
              <UFormField name="isPrevExtension">
                <URadioGroup
                  v-model="store.formState.isPrevExtension"
                  :items="isPrevExtensionOptions"
                  :ui="{ fieldset: 'gap-y-2', item: 'items-start gap-4 text-base' }"
                >
                  <template #label="{ item }">
                    <div v-if="item.value" class="flex flex-col gap-4">
                      <span>{{ item.label }}</span>
                      <UFormField
                        v-if="store.formState.isPrevExtension"
                        name="prevExpiryDate"
                        :label="$t('page.agmExtension.currentExpiryDate')"
                        :ui="{ label: 'font-normal text-neutral' }"
                      >
                        <ConnectInputDatePicker
                          :key="prevExpiryDateMin"
                          v-model="store.formState.prevExpiryDate"
                          data-testid="previous-extension-expiry-date"
                          :label="$t('page.agmExtension.prevExpiryDate')"
                          :initial-view-date="prevExpiryDateMin"
                          :min-date="prevExpiryDateMin"
                          :max-date="prevExpiryDateMax"
                          :disabled="store.initializing"
                        />
                      </UFormField>
                    </div>
                    <span v-else>{{ item.label }}</span>
                  </template>
                </URadioGroup>
              </UFormField>
            </div>
          </ConnectFormFieldWrapper>
        </div>
      </ConnectFieldset>
    </ConnectPageSection>
  </UForm>
</template>
