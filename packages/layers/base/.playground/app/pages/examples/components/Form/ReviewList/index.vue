<script setup lang="ts">
definePageMeta({
  layout: 'connect-auth',
  breadcrumbs: [{ label: 'Examples', to: '/' }, { label: 'Form Review List' }]
})

const divided = ref(true)

const rows = [
  { label: 'AGM Year', value: '2025' },
  { label: 'Reason', value: 'First line of a longer reason.\nSecond line, to show line breaks are preserved.' },
  { label: 'AGM Location', value: 'Vancouver, British Columbia, Canada' }
]
</script>

<template>
  <div class="py-10 flex flex-col gap-10 items-center">
    <ConnectPageSection
      :heading="{ label: 'Form Review List' }"
      ui-body="p-10"
      class="w-full max-w-5xl"
    >
      <div class="mb-6 bg-shade p-4">
        <UCheckbox
          v-model="divided"
          label="Divided rows"
        />
      </div>

      <ConnectPageSection :heading="{ label: 'Review Content' }">
        <FormReviewList :divided="divided">
          <FormReviewRow
            v-for="row in rows"
            :key="row.label"
            :label="row.label"
          >
            {{ row.value }}
          </FormReviewRow>
        </FormReviewList>
      </ConnectPageSection>
    </ConnectPageSection>
  </div>
</template>
