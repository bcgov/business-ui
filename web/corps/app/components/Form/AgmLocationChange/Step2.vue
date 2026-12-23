<script setup lang="ts">
import { getRegionLabel } from '#business/app/utils/jurisdiction'
import { z } from 'zod'

const { t } = useI18n()
const store = useAgmLocationChangeStore()
const businessStore = useBusinessStore()
defineProps<{
  viewOnly?: boolean
}>()

const entityType = computed(() =>
  getCorpFullDescription(businessStore.business?.legalType, businessStore.business?.legalType)
)

const reviewRows = computed(() => [
  { label: t('label.agmYear'), value: store.formState.year },
  { label: t('label.reason'), value: store.formState.reason },
  { label: t('label.agmLocation'),
    value: [
      store.formState.agmLocation.city,
      getRegionLabel(store.formState.agmLocation.country, store.formState.agmLocation.region),
      isoCountriesListSortedByName.find(c => c.alpha_2 === store.formState.agmLocation.country)?.name
    ].filter(Boolean).join(', ')
  }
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
        data-testid="review-location-change-detail"
        :heading="{ label: $t('page.agmLocationChange.locationChangeDetail'), icon: 'i-mdi-domain' }"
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
          data-testid="folio-section"
          name="folio"
        />

        <FormConfirmAuthorization
          v-if="store.formState.authorization"
          v-model="store.formState.authorization"
          :entity-type="entityType"
          :show-completing-party="store.isStaff"
          data-testid="form-section-authorization"
          name="authorization"
        />
      </template>
    </FormReviewWrapper>
  </UForm>
</template>
