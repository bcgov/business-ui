<script setup lang="ts">
import { z } from 'zod'

const store = useAgmExtensionStore()
const businessStore = useBusinessStore()
const { t } = useI18n()
defineProps<{
  viewOnly?: boolean
}>()

const reviewRows = computed(() => [
  { label: t('page.agmExtension.isFirstAgm'),
    value: store.formState.isFirstAgm ? t('label.yes') : t('label.no') },
  ...(store.formState.isFirstAgm === false
    ? [
      { label: t('label.agmYear'), value: store.formState.year },
      {
        label: t('page.agmExtension.prevAgmDate'),
        value: store.formState.prevAgmDate ? toReadableDate(store.formState.prevAgmDate) : ''
      }
    ]
    : []),
  { label: t('page.agmExtension.isPrevExtension'),
    value: store.formState.isPrevExtension ? t('label.yes') : t('label.no') },
  ...(store.formState.isPrevExtension
    ? [{
      label: t('page.agmExtension.prevExpiryDate'),
      value: store.formState.prevExpiryDate ? toReadableDate(store.formState.prevExpiryDate) : ''
    }]
    : [])
])
</script>

<template>
  <UForm
    :state="store.formState"
    :schema="z.any()"
    novalidate
    class="space-y-6 sm:space-y-10"
  >
    <FormReviewWrapper :view-only="viewOnly">
      <ConnectPageSection
        data-testid="review-agm-extension-business"
        :heading="{ label: $t('page.agmExtension.businessDetail'), icon: 'i-mdi-domain' }"
      >
        <FormAgmExtensionBusinessDetails />
      </ConnectPageSection>

      <ConnectPageSection
        data-testid="review-agm-extension-detail"
        :heading="{ label: $t('page.agmExtension.extensionDetail'), icon: 'i-mdi-calendar-range' }"
      >
        <FormReviewList>
          <FormReviewRow
            v-for="row in reviewRows"
            :key="row.label"
            :label="row.label"
          >
            {{ row.value }}
          </FormReviewRow>
        </FormReviewList>
      </ConnectPageSection>

      <template #submission-fields>
        <FormFolio
          v-if="store.formState.folio"
          v-model="store.formState.folio"
          data-testid="form-section-folio-number"
          name="folio"
        />

        <FormConfirmAuthorization
          v-if="store.formState.authorization"
          v-model="store.formState.authorization"
          data-testid="form-section-authorization"
          :entity-type="getCorpFullDescription(businessStore.business?.legalType, businessStore.business?.legalType)"
          :show-completing-party="store.isStaff"
          name="authorization"
        />
      </template>
    </FormReviewWrapper>
  </UForm>
</template>
