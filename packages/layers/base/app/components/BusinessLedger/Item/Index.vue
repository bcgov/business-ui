<script setup lang="ts">
import { FilingStatus, FilingType } from '#imports'

const props = defineProps<{
  filing: BusinessLedgerItem
  setExpanded: boolean
  hideReceipts?: boolean
}>()

provide<BusinessLedgerItem>('filing', props.filing)

const overrideGetFilingDocumentsFn = inject<OverrideGetFilingDocumentUrlsFn>('overrideGetFilingDocumentsFn')
const getItemActionsFn = inject<LedgerItemActionsFn | undefined>('getItemActionsFn', undefined)

// no drop-down button when there are no extra actions
const dropdownItems = computed(() => {
  const items = getItemActionsFn?.(props.filing)
  return items?.length ? items : undefined
})

const {
  commentsCount,
  commentsDenied,
  filingDetailComments,
  isFilingStatus,
  isFilingType,
  isAgmExtensionReviewed,
  isCourtOrder,
  isFutureEffective,
  isStaffFiling,
  loadComments,
  loadDocuments
} = useBusinessLedger(props.filing)

const { getFilingName } = useFiling()

const showBody = ref(false)
const loadingDetails = ref(false)

// the Details count shows staff comments only; the filing's own comments are shown separately
const detailCommentsCount = computed(() =>
  commentsDenied.value ? 0 : commentsCount.value - filingDetailComments.value.length
)

const toggleDetails = async () => {
  loadingDetails.value = true
  showBody.value = !showBody.value
  await Promise.all([
    loadComments(),
    loadDocuments(props.hideReceipts, overrideGetFilingDocumentsFn)
  ])
  loadingDetails.value = false
}

const year = `(${
  props.filing.data?.annualReport?.annualReportFilingYear
  || (new Date(props.filing.effectiveDate)).getFullYear()
})`

const actionBtnLabel = computed(() => (
  props.filing.availableOnPaperOnly
    ? showBody.value
      ? $t('label.close')
      : $t('label.requestACopy')
    : showBody.value
      ? $t('label.hideDocuments')
      : $t('label.viewDocuments')
))

onMounted(() => {
  if (props.setExpanded) {
    toggleDetails()
  } else {
    // load the comments so the Details count is correct before the item is opened
    loadComments()
  }
})
</script>

<template>
  <div class="w-full bg-shade-inverted px-6 py-3 rounded-sm" data-testid="business-ledger-item">
    <div class="flex flex-col sm:flex-row" data-testid="business-ledger-item-header">
      <div class="flex flex-col">
        <strong data-testid="business-ledger-item-header-title">
          <UIcon
            v-if="isCourtOrder"
            class="mr-1"
            name="i-mdi-gavel"
          />
          {{ filing.displayName || getFilingName(filing.name, filing.filingSubType, year, filing.status) }}
        </strong>
        <div class="text-sm">
          <BusinessLedgerItemSubtitleStaff v-if="isStaffFiling" />
          <BusinessLedgerItemSubtitleAgmExtension v-else-if="isAgmExtensionReviewed" />
          <BusinessLedgerItemSubtitleFutureEffective
            v-else-if="isFutureEffective && !isFilingType(FilingType.CHANGE_OF_ADDRESS)"
          />
          <BusinessLedgerItemSubtitlePending v-else-if="isFilingStatus(FilingStatus.PAID)" />
          <BusinessLedgerItemSubtitlePaymentCompleted v-else-if="isFilingStatus(FilingStatus.PENDING)" />
          <BusinessLedgerItemSubtitleWithdrawn v-else-if="isFilingStatus(FilingStatus.WITHDRAWN)" />
          <BusinessLedgerItemSubtitleRejected v-else-if="isFilingStatus(FilingStatus.REJECTED)" />
          <BusinessLedgerItemSubtitle v-else />
        </div>
        <div>
          <UButton
            v-if="detailCommentsCount > 0"
            class="px-0 shrink"
            :label="`${$t('label.details')} (${detailCommentsCount})`"
            leading-icon="i-mdi-message-text-outline"
            :loading="loadingDetails"
            variant="link"
            data-testid="business-ledger-item-header-details-btn"
            @click.stop="toggleDetails"
          />
        </div>
      </div>
      <ButtonDropdown
        class="sm:ml-auto"
        :button-attrs="{
          label: actionBtnLabel,
          loading: loadingDetails,
          ui: { label: 'font-bold' },
          onClick: toggleDetails
        }"
        :dropdown-items="dropdownItems"
        data-testid="business-ledger-item-header-dropdown-btn"
      />
    </div>
    <ConnectTransitionCollapse>
      <BusinessLedgerItemBody
        v-if="showBody"
        :loading="loadingDetails"
      />
    </ConnectTransitionCollapse>
  </div>
</template>
