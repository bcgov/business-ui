<script setup lang="ts">
import type { Form, RadioGroupItem } from '@nuxt/ui'
import { DateTime } from 'luxon'

const props = defineProps<{
  recommendation?: AgmExtensionRecommendation
  // the saved review - left out where the decision is recorded with a new request
  review?: AgmExtensionReview
  submitter?: string
  currentDeadline?: string
  disabled?: boolean
}>()

const model = defineModel<AgmExtensionReviewSchema>({ required: true })

const { t } = useI18n()
const formRef = useTemplateRef<Form<AgmExtensionReviewSchema>>('agm-extension-review-form')
const showRecommendation = ref(true)
const i18nPrefix = 'page.agmExtension.staffReview'

const canDecide = computed(() => !props.review || isAgmExtensionReviewOpen(props.review.status))
// a recorded decline can only be changed to an approval
const approveOnly = computed(() => props.review?.status === ReviewStatus.REJECTED)
const extensionDateRequired = computed(() =>
  isAgmExtensionDateRequired(props.recommendation, props.review?.status)
)
const showExtensionDate = computed(() =>
  model.value.decision === ReviewStatus.APPROVED && extensionDateRequired.value
)
const showDeclineReason = computed(() => model.value.decision === ReviewStatus.REJECTED)

const validationSchema = computed(() => getAgmExtensionReviewValidationSchema({
  approveOnly: approveOnly.value,
  extensionDateRequired: extensionDateRequired.value,
  currentDeadline: props.currentDeadline
}))

const fieldErrors = computed(() => {
  const errors = formRef.value?.getErrors()

  return {
    decision: errors?.find(error => error.name === 'decision')
  }
})

const decisionItems = computed<RadioGroupItem[]>(() => [
  { label: t(`${i18nPrefix}.approve`), value: ReviewStatus.APPROVED },
  { label: t(`${i18nPrefix}.decline`), value: ReviewStatus.REJECTED }
])

/** The first date staff can pick: the day after the current AGM deadline. */
const extensionDateMin = computed(() => {
  const deadline = DateTime.fromISO(props.currentDeadline || '', { zone: 'America/Vancouver' })
  return deadline.isValid ? deadline.plus({ days: 1 }).toISODate() ?? undefined : undefined
})

const recommendedDate = computed(() =>
  props.recommendation?.extensionDate ? toReadableDate(props.recommendation.extensionDate) : ''
)

/** The reason shown when there is only one. */
const declineReason = computed(() => {
  const [reason] = props.recommendation?.declineReasons ?? []
  return reason ? t(`${i18nPrefix}.notEligible.reason.${reason}`) : ''
})

/** The decisions already recorded, newest first, then the request itself. */
const correspondence = computed(() => {
  const review = props.review
  if (!review?.results?.length) {
    return []
  }

  const toRow = (date: ApiDateTimeUtc, action: string, name?: string) => {
    const dateTime = toDate(date)
    return [dateTime && toPacificDateTime(dateTime), action, name].filter(Boolean).join(', ')
  }

  return [
    ...[...review.results]
      .sort((a, b) => b.creationDate.localeCompare(a.creationDate))
      .map(result => toRow(
        result.creationDate,
        result.status === ReviewStatus.APPROVED
          ? t(`${i18nPrefix}.requestApproved`)
          : t(`${i18nPrefix}.requestDeclined`),
        result.reviewer
      )),
    toRow(review.submissionDate, t(`${i18nPrefix}.requestSubmitted`), props.submitter)
  ]
})

watch(() => model.value.decision, async () => {
  // the fields under the other decision need to leave the dom before their validation is cleared
  await nextTick()
  formRef.value?.clear()
})
</script>

<template>
  <UForm
    ref="agm-extension-review-form"
    :state="model"
    :schema="validationSchema"
    novalidate
  >
    <ConnectPageSection
      data-testid="agm-extension-review"
      :heading="{ label: $t(`${i18nPrefix}.heading`), icon: 'i-mdi-stamper', level: 'h2' }"
    >
      <div class="divide-y divide-line-muted">
        <div v-if="canDecide">
          <UAlert
            v-if="recommendation && showRecommendation"
            data-testid="agm-extension-recommendation"
            class="m-4 mb-0 w-auto ring-primary sm:m-6 sm:mb-0"
            color="neutral"
            variant="outline"
            :icon="recommendation.approve ? 'i-mdi-check' : 'i-mdi-alert'"
            :close="!recommendation.approve"
            :ui="{ icon: recommendation.approve ? '' : 'text-error', description: 'opacity-100' }"
            @update:open="showRecommendation = false"
          >
            <template #description>
              <template v-if="recommendation.approve && recommendation.scenario">
                <strong>{{ $t(`${i18nPrefix}.eligible.${recommendation.scenario}.title`) }}</strong>
                {{ $t(`${i18nPrefix}.eligible.${recommendation.scenario}.text`, { date: recommendedDate }) }}
              </template>
              <template v-else-if="recommendation.declineReasons.length > 1">
                <strong>{{ $t(`${i18nPrefix}.notEligible.titleSeveral`) }}</strong>
                <ol class="list-inside list-decimal">
                  <li v-for="reason in recommendation.declineReasons" :key="reason">
                    {{ $t(`${i18nPrefix}.notEligible.reason.${reason}`) }}
                  </li>
                </ol>
              </template>
              <template v-else>
                <strong>{{ $t(`${i18nPrefix}.notEligible.title`) }}</strong>
                {{ declineReason }}
              </template>
            </template>
          </UAlert>

          <ConnectFormFieldWrapper
            :label="$t(`${i18nPrefix}.decision`)"
            orientation="horizontal"
            padding-class="xy-default"
            :error="fieldErrors.decision"
          >
            <UFormField name="decision">
              <URadioGroup
                v-model="model.decision"
                data-testid="agm-extension-decision"
                :items="decisionItems"
                :disabled
                :ui="{ fieldset: 'gap-y-2', item: 'items-start gap-4 text-base' }"
              >
                <template #description="{ item }">
                  <UFormField
                    v-if="item.value === ReviewStatus.APPROVED && showExtensionDate"
                    name="extensionDate"
                    :label="$t(`${i18nPrefix}.extensionDate`)"
                    :ui="{ label: 'font-normal text-neutral' }"
                    class="mt-4 mb-2"
                  >
                    <ConnectInputDatePicker
                      :key="extensionDateMin"
                      v-model="model.extensionDate"
                      data-testid="agm-extension-date"
                      :label="$t(`${i18nPrefix}.extensionDateLabel`)"
                      :initial-view-date="model.extensionDate || extensionDateMin"
                      :min-date="extensionDateMin"
                      :disabled
                    />
                  </UFormField>
                  <UFormField
                    v-else-if="item.value === ReviewStatus.REJECTED && showDeclineReason"
                    name="comment"
                    :help="`${model.comment.length} / ${AGM_EXTENSION_DECLINE_REASON_MAX_LENGTH}`"
                    :ui="{ help: 'text-right' }"
                    class="mt-4"
                  >
                    <!-- grows with the text so a prefilled list of reasons is shown in full -->
                    <ConnectTextarea
                      id="agm-extension-decline-reason"
                      v-model="model.comment"
                      :label="$t(`${i18nPrefix}.declineReason`)"
                      :disabled="disabled || approveOnly"
                      autoresize
                    />
                  </UFormField>
                </template>
              </URadioGroup>
            </UFormField>
          </ConnectFormFieldWrapper>
        </div>

        <FormReviewList v-if="correspondence.length" data-testid="agm-extension-correspondence">
          <FormReviewRow :label="$t(`${i18nPrefix}.previousCorrespondence`)">
            <ul class="space-y-2">
              <li v-for="(row, index) in correspondence" :key="index">
                {{ row }}
              </li>
            </ul>
          </FormReviewRow>
        </FormReviewList>
      </div>
    </ConnectPageSection>
  </UForm>
</template>
