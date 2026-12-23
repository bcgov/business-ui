<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: ['connect-auth']
})

const { t } = useI18n()
const { isTempReg, load, loading } = useDashboardLoad()
const { alerts } = useDashboardAlerts()
const { isPending: isPendingReview } = storeToRefs(useBusinessBootstrapStore())
const { isCompetentAuthority } = useCompetentAuthority()

useHead({ title: t('page.dashboard.title') })
useDashboardBreadcrumbs()
useDashboardTombstone(loading)
provideDashboardRefresh(() => load(true))

// the toaster (app.config) lines up with the main column's right edge
const MAIN_RIGHT = '--dashboard-main-right'
const main = useTemplateRef<HTMLElement>('main')
const { right: mainRight } = useElementBounding(main)
const { width: windowWidth } = useWindowSize({ includeScrollbar: false })
const clearMainRight = () => document.documentElement.style.removeProperty(MAIN_RIGHT)
watchEffect(() => {
  if (!import.meta.client) {
    return
  }
  if (!mainRight.value) {
    clearMainRight()
    return
  }
  document.documentElement.style.setProperty(MAIN_RIGHT, `${windowWidth.value - mainRight.value}px`)
})
onUnmounted(clearMainRight)

onMounted(() => load())
</script>

<template>
  <div data-testid="business-dashboard" class="py-6 sm:py-10">
    <ConnectSpinner v-if="loading" fullscreen />
    <div v-else class="flex flex-col gap-6 md:flex-row">
      <div
        ref="main"
        class="flex min-w-0 flex-col gap-6 md:w-9/12"
        data-testid="dashboard-main"
      >
        <BusinessAlerts v-if="alerts.length" :alerts="alerts" />
        <TodoList v-if="!isCompetentAuthority" />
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
