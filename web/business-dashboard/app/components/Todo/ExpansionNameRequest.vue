<script setup lang="ts">
const props = defineProps<{ nameRequest: NameRequest }>()

const { t } = useI18n()

const applicant = computed(() => props.nameRequest.applicants)
const consentState = computed(() => getNrConsentState(props.nameRequest))
const isApproved = computed(() =>
  [NameRequestState.APPROVED, NameRequestState.CONDITIONAL].includes(props.nameRequest.state)
)

const entityType = computed(() => {
  const { legalType } = props.nameRequest
  const description = getCorpFullDescription(legalType)
  return legalType === CorpTypeCd.SOLE_PROP ? t('todo.nameRequest.soleProp', { description }) : description
})

const requestType = computed(() => {
  const key = getNrRequestType(props.nameRequest)
  return key ? t(`todo.nameRequest.requestType.${key}`) : ''
})

const expiryDate = computed(() => {
  const date = toDate(props.nameRequest.expirationDate || '')
  return date ? toPacificDateTime(date) : ''
})

const details = computed(() => [
  { label: t('label.entityType'), name: 'entity-type', value: entityType.value },
  { label: t('label.requestType'), name: 'request-type', value: requestType.value },
  { label: t('label.expiryDate'), name: 'expiry-date', value: expiryDate.value },
  {
    icon: isApproved.value ? 'ok' : undefined,
    label: t('label.status'),
    name: 'status',
    value: props.nameRequest.state
  },
  {
    icon: consentState.value === 'notReceived' ? 'missing' : 'ok',
    label: t('todo.nameRequest.conditionConsent'),
    name: 'consent',
    value: t(`todo.nameRequest.consent.${consentState.value}`)
  }
])

const applicantDetails = computed(() => [
  { label: t('label.name'), name: 'name', value: getNrApplicantName(applicant.value) },
  { label: t('label.address'), name: 'address', value: getNrApplicantAddress(applicant.value) },
  { label: t('label.email'), name: 'email', value: applicant.value?.emailAddress },
  { label: t('label.phone'), name: 'phone', value: applicant.value?.phoneNumber }
])

const columns = computed(() => [
  { items: details.value, name: 'details', title: t('label.nameRequest') },
  { items: applicantDetails.value, name: 'applicant', title: t('todo.nameRequest.applicant') }
])
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2">
    <div
      v-for="column in columns"
      :key="column.name"
      :data-testid="`todo-expansion-nr-${column.name}`"
    >
      <h3 class="pb-2">
        {{ column.title }}
      </h3>
      <ul class="space-y-1">
        <li
          v-for="item in column.items"
          :key="item.name"
          class="flex items-start gap-1"
          :data-testid="`todo-expansion-nr-${item.name}`"
        >
          <span class="shrink-0 font-bold">{{ item.label }}:</span>
          <span>{{ item.value }}</span>
          <UIcon
            v-if="'icon' in item && item.icon"
            class="size-5 shrink-0"
            :class="item.icon === 'ok' ? 'text-success' : 'text-error'"
            :name="item.icon === 'ok' ? 'i-mdi-check' : 'i-mdi-close'"
          />
        </li>
      </ul>
    </div>
  </div>
</template>
