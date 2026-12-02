<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: ['connect-auth']
})

const { t } = useI18n()
const { isTempReg, load, loading } = useDashboardLoad()
const { alerts } = useDashboardAlerts()
const { isPending: isPendingReview } = storeToRefs(useBusinessBootstrapStore())

useHead({ title: t('page.dashboard.title') })
useDashboardBreadcrumbs()
useDashboardTombstone(loading)
provideDashboardRefresh(() => load(true))

onMounted(() => load())
</script>

<template>
  <div data-testid="business-dashboard" class="py-6 sm:py-10">
    <ConnectSpinner v-if="loading" fullscreen />
    <div v-else class="flex flex-col gap-6 md:flex-row">
      <div class="flex min-w-0 flex-col gap-6 md:w-9/12" data-testid="dashboard-main">
        <BusinessAlerts v-if="alerts.length" :alerts="alerts" />
        <LedgerPending v-if="isPendingReview" />
        <LedgerHistory />
      </div>
      <aside class="flex flex-col gap-6 md:w-3/12" data-testid="dashboard-side">
        <SideBootstrap v-if="isTempReg" />
        <SideBusiness v-else />
      </aside>
    </div>
  </div>
</template>
