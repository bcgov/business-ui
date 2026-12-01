<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: ['connect-auth']
})

const { t } = useI18n()
const { load, loading } = useDashboardLoad()

useHead({ title: t('page.dashboard.title') })
useDashboardBreadcrumbs()
useDashboardTombstone(loading)

onMounted(() => load())
</script>

<template>
  <div data-testid="business-dashboard" class="py-6 sm:py-10">
    <ConnectSpinner v-if="loading" fullscreen />
  </div>
</template>
