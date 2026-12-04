<script setup lang="ts">
const { t } = useI18n()
const { bootstrapFiling, bootstrapFilingType, linkedNr } = storeToRefs(useBusinessBootstrapStore())
const { bootstrapDescription } = useBootstrapDescription()

const expanded = ref(true)

const header = computed(() => bootstrapFiling.value?.filing.header)
const submittedDate = computed(() => toDate(header.value?.date || ''))

const nameRequestText = computed(() => {
  if (!linkedNr.value) {
    return undefined
  }
  const days = getNrExpiryDays(linkedNr.value.expirationDate)
  const expiry = days === undefined ? t('text.nrExpired') : t('text.nrExpires', { days }, days)
  return t('text.nrApproved', { expiry })
})
</script>

<template>
  <section data-testid="ledger-pending">
    <h2 data-testid="ledger-pending-title">
      {{ $t('label.pending') }} (1)
    </h2>
    <div class="rounded-sm bg-shade-inverted px-6 py-3" data-testid="ledger-pending-item">
      <div class="flex flex-wrap items-center gap-x-2">
        <strong data-testid="ledger-pending-item-title">{{ bootstrapDescription }}</strong>
        <UButton
          :aria-expanded="expanded"
          class="px-2"
          data-testid="ledger-pending-item-toggle"
          :label="expanded ? $t('label.hideDetails') : $t('label.viewDetails')"
          leading-icon="i-mdi-information-outline"
          variant="ghost"
          @click="expanded = !expanded"
        />
      </div>
      <div class="text-sm" data-testid="ledger-pending-item-subtitle">
        <Divide>
          <span>{{ $t('label.pendingStaffReview') }}</span>
          <span>
            {{ $t('text.SubmittedBySubmitterOn', { submitter: header?.submitter }) }}
            <DateTooltip v-if="submittedDate" :date="submittedDate" />
          </span>
        </Divide>
        <p v-if="nameRequestText">
          {{ nameRequestText }}
        </p>
      </div>
      <ConnectTransitionCollapse>
        <div
          v-if="expanded && bootstrapFilingType === FilingType.CONTINUATION_IN"
          class="mt-3 space-y-4 border-t border-line-muted py-3"
          data-testid="ledger-pending-item-body"
        >
          <p>{{ $t('text.continuationInReview') }}</p>
          <BusinessHelpContact />
        </div>
      </ConnectTransitionCollapse>
    </div>
  </section>
</template>
