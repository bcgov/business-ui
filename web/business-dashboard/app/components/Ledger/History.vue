<script setup lang="ts">
const route = useRoute()
const { filings, getFilingDocuments, isPending } = useDashboardLedger()
const { addDetail, canAddDetail, getItemActions } = useLedgerItemActions()
const refresh = useDashboardRefresh()

const businessId = route.params.businessId as string
</script>

<template>
  <section :aria-busy="isPending" data-testid="ledger-history">
    <div class="flex min-h-10 flex-wrap items-center gap-x-2 pb-2">
      <h2 class="grow" data-testid="ledger-history-title">
        {{ $t('label.history') }}
        <span v-if="!isPending">({{ filings.length }})</span>
      </h2>
      <LedgerAddStaffFiling v-if="!isTempRegIdentifier(businessId)" @saved="refresh" />
    </div>
    <div
      v-if="isPending"
      class="flex flex-col gap-1.5"
      data-testid="ledger-history-loading"
    >
      <div
        v-for="row in 3"
        :key="row"
        class="space-y-3 rounded-sm bg-shade-inverted px-6 py-4"
      >
        <USkeleton class="h-5 w-1/3 rounded" />
        <USkeleton class="h-4 w-1/2 rounded" />
      </div>
    </div>
    <BusinessLedger
      v-else
      :add-detail-fn="canAddDetail ? addDetail : undefined"
      :business-identifier="businessId"
      :filings="filings"
      :get-item-actions-fn="getItemActions"
      :incomplete-business="isTempRegIdentifier(businessId)"
      :override-get-filing-documents-fn="getFilingDocuments"
      show-document-records
    />
  </section>
</template>
