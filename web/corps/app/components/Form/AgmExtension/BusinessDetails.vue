<script setup lang="ts">
const businessStore = useBusinessStore()
</script>

<template>
  <FormReviewList>
    <FormReviewRow :label="$t('page.agmExtension.businessGoodStanding')">
      {{ businessStore.business?.goodStanding ? $t('label.yes') : $t('label.no') }}
    </FormReviewRow>
    <FormReviewRow :label="$t('label.incorporationDate')">
      {{ businessStore.business?.foundingDate ? toReadableDate(businessStore.business.foundingDate) : '' }}
    </FormReviewRow>
  </FormReviewList>
</template>
