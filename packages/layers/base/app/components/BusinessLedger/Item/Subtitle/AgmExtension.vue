<script setup lang="ts">
const filing = inject<BusinessLedgerItem>('filing')!
const { isFilingStatus } = useBusinessLedger(filing)

const isApproved = isFilingStatus(FilingStatus.COMPLETED)
const isDeclined = isFilingStatus(FilingStatus.REJECTED)
</script>

<template>
  <Divide data-testid="business-ledger-item-header-subtitle">
    <span v-if="isApproved" class="font-bold text-success">{{ $t('label.APPROVED') }}</span>
    <span v-else-if="isDeclined" class="font-bold text-error">{{ $t('label.DECLINED') }}</span>
    <span v-else>{{ $t('label.PENDINGSTAFFREVIEW') }}</span>
    <span>
      {{ $t('text.SubmittedBySubmitterOn', { submitter: filing.submitter }) }}
      <DateTooltip :date="new Date(filing.submittedDate)" />
    </span>
  </Divide>
</template>
