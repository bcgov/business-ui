<script setup lang="ts">
import { FilingSubType, FilingType } from '#imports'

const { t } = useI18n()

const filing = inject<BusinessLedgerItem>('filing')!
const {
  isAgmExtensionInReview,
  isChangeOfOfficers,
  isFilingStatus,
  isFilingType,
  isFutureEffective,
  isFutureEffectiveAndPending,
  isStaffFiling
} = useBusinessLedger(filing)

const { businessIdentifier } = useBusinessStore()
const { bootstrapFilingType, bootstrapIdentifier } = useBusinessBootstrapStore()

const isFilingRejected = isFilingStatus(FilingStatus.REJECTED)
const isFilingPaidOrApproved = isFilingStatus(FilingStatus.PAID) || isFilingStatus(FilingStatus.APPROVED)
// payment completed, the filing is not processed yet
const isFilingPending = isFilingStatus(FilingStatus.PENDING)

const hasExpiry = !!filing.data?.consentAmalgamationOut?.expiry || !!filing.data?.consentContinuationOut?.expiry

const isMovedOutFiling = isFilingType(FilingType.AMALGAMATION_OUT) || isFilingType(FilingType.CONTINUATION_OUT)

const isLimitedRestorationWithBodyText = (
  isFilingType(undefined, FilingSubType.LIMITED_RESTORATION)
  || isFilingType(undefined, FilingSubType.LIMITED_RESTORATION_EXTENSION)
)

// It is the completed bootstrap filing and business is not loaded (page context is before business exists)
const showBootstrapDisplay = (
  !!bootstrapIdentifier
  && !businessIdentifier
  && isFilingStatus(FilingStatus.COMPLETED)
  && isFilingType(bootstrapFilingType)
)

const hasCompletedText = (
  hasExpiry
  || showBootstrapDisplay
  || isFilingType(FilingType.AGM_EXTENSION)
  || isFilingType(FilingType.ALTERATION)
  || isFilingType(undefined, FilingSubType.DISSOLUTION_VOLUNTARY)
  || isLimitedRestorationWithBodyText
  || isMovedOutFiling
)

const orderDetails = filing.data?.order?.orderDetails?.split('\n')
// the details are what staff entered on the filing, not a court order's
const hasStaffDetails = (
  isStaffFiling
  || isFilingType(FilingType.DISSOLUTION)
  || isFilingType(FilingType.PUT_BACK_OFF)
)

const courtOrderNumber = filing.data?.order?.fileNumber

const hasEffectOfOrder = !!filing.data?.order?.effectOfOrder

const showBcregContact = filing.availableOnPaperOnly
  || isFutureEffective
  || isFutureEffectiveAndPending
  || isFilingPaidOrApproved
  || isFilingPending
  || isFilingType(undefined, FilingSubType.LIMITED_RESTORATION)
  || isFilingType(undefined, FilingSubType.LIMITED_RESTORATION_EXTENSION)

const componentIsNotEmpty = (
  filing.availableOnPaperOnly
  || isFilingRejected
  || isAgmExtensionInReview
  || isFutureEffective
  || isFutureEffectiveAndPending
  || isFilingPaidOrApproved
  || isFilingPending
  || hasCompletedText
  || (orderDetails && orderDetails.length)
  || courtOrderNumber
  || hasEffectOfOrder
  || showBcregContact
)
</script>

<template>
  <div
    v-if="componentIsNotEmpty"
    class="space-y-4"
    data-testid="business-ledger-item-body-text"
  >
    <p v-if="filing.availableOnPaperOnly">
      {{ $t('text.filingAvailableOnPaperOnly') }}
    </p>

    <div v-else-if="isFilingRejected">
      <BusinessLedgerItemBodyTextSectionRejected />
    </div>

    <p v-else-if="isAgmExtensionInReview">
      {{ $t('text.agmExtensionInReview') }}
    </p>

    <div v-else-if="isFutureEffective || isFutureEffectiveAndPending">
      <BusinessLedgerItemBodyTextSectionFutureEffective />
    </div>

    <div v-else-if="isFilingPending">
      <p>
        {{ $t('text.paidButStillBeingProcessed', { name: filing.displayName || t('text.filing') }) }}
      </p>
      <p>{{ $t('text.ifThisIssueContinues') }}</p>
    </div>

    <div v-else-if="isFilingPaidOrApproved">
      <div v-if="isChangeOfOfficers">
        <p>{{ $t('text.pendingButNotCompletedByRegistry') }}</p>
        <p>{{ $t('text.pendingButNotCompletedByRegistry1') }}</p>
      </div>
      <div v-else>
        <strong>{{ $t('label.filingPending') }}</strong>
        <p>
          {{ $t('text.paidButNotCompletedByRegistry', { name: filing.displayName || t('text.filing') }) }}
        </p>
        <p>{{ $t('text.refreshScreenOrContact') }}</p>
      </div>
    </div>

    <!-- completed -->
    <div v-else-if="hasCompletedText">
      <BusinessLedgerItemBodyTextSectionCompletedConsentExpiry v-if="hasExpiry" />
      <BusinessLedgerItemBodyTextSectionCompletedBootstrap v-else-if="showBootstrapDisplay" />
      <BusinessLedgerItemBodyTextSectionCompletedLimitedRestoration v-else-if="isLimitedRestorationWithBodyText" />
      <BusinessLedgerItemBodyTextSectionCompletedMovedOut v-else-if="isMovedOutFiling" />
      <BusinessLedgerItemBodyTextSectionCompletedAgmExtension v-else-if="isFilingType(FilingType.AGM_EXTENSION)" />
      <BusinessLedgerItemBodyTextSectionCompletedAlteration v-else-if="isFilingType(FilingType.ALTERATION)" />
      <BusinessLedgerItemBodyTextSectionCompletedDissolutionVoluntary
        v-else-if="isFilingType(undefined, FilingSubType.DISSOLUTION_VOLUNTARY)"
      />
    </div>

    <p v-if="courtOrderNumber" data-testid="business-ledger-item-court-order-number">
      <strong>{{ $t('label.courtOrderNumber') }}:</strong> {{ courtOrderNumber }}
    </p>

    <p v-if="hasEffectOfOrder">
      {{ $t('label.pursuantToPlanOfArrangement') }}
    </p>

    <div v-if="orderDetails && orderDetails.length" data-testid="business-ledger-item-court-order-detail">
      <p v-for="order, i of orderDetails" :key="`order-${i}`">
        <strong v-if="i === 0 && !hasStaffDetails">{{ $t('label.courtOrderDetail') }}:</strong> {{ order }}
      </p>
    </div>

    <BusinessHelpContact v-if="showBcregContact" />
  </div>
</template>
