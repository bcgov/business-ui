<script setup lang="ts">
definePageMeta({
  layout: 'connect-auth',
  middleware: ['connect-auth']
})

const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const rtc = useRuntimeConfig().public
const bootstrapStore = useBusinessBootstrapStore()
const permissionsStore = useBusinessPermissionsStore()
const { getFilingName } = useFiling()

const businessId = route.params.businessId as string
const isTempReg = isTempRegIdentifier(businessId)
const isInvalidNr = route.query.invalidNr === 'true'

const NR_MESSAGE_STATES = [
  NameRequestState.CONSUMED,
  NameRequestState.EXPIRED,
  NameRequestState.NEED_CONSENT,
  NameRequestState.NOT_APPROVED,
  NameRequestState.NOT_FOUND
]
const nrState = NR_MESSAGE_STATES.find(state => state === route.query.invalidNrType)

const subject = computed(() => {
  if (!isTempReg) {
    return t('label.business')
  }
  return bootstrapStore.bootstrapFilingType ? getFilingName(bootstrapStore.bootstrapFilingType) : t('label.filing')
})
const owner = t(`page.entityError.owner.${isTempReg ? 'account' : 'business'}`)

// the permissions may be what failed to load
const showContact = computed(() =>
  !permissionsStore.authorizedActions?.includes(AuthorizedAction.NO_CONTACT_INFO)
)

useHead({ title: t('page.entityError.title') })
useDashboardBreadcrumbs()
</script>

<template>
  <div data-testid="entity-error" class="py-6 space-y-6 sm:py-10">
    <template v-if="isInvalidNr">
      <h1>{{ $t('page.entityError.invalidNr.h1') }}</h1>
      <p data-testid="entity-error-nr-message">
        {{ $t(`page.entityError.invalidNr.${nrState}`) }}
      </p>
    </template>
    <template v-else>
      <h1>{{ $t('page.entityError.h1', { subject }) }}</h1>
      <p>{{ $t('page.entityError.desc', { subject }) }}</p>
      <ul class="list-disc list-outside ml-6 space-y-1">
        <li>{{ $t('page.entityError.reason.notAuthorized', { owner, subject }) }}</li>
        <li>{{ $t('page.entityError.reason.sessionTimedOut') }}</li>
        <li>{{ $t(`page.entityError.reason.${isTempReg ? 'invalidUrl' : 'invalidIdentifier'}`) }}</li>
      </ul>
    </template>
    <p>{{ $t('page.entityError.retryOrExit', { subject }) }}</p>
    <BusinessHelpContact v-if="showContact" />
    <div class="flex gap-4">
      <UButton
        data-testid="entity-error-exit-btn"
        external
        :label="$t('label.exit')"
        :to="`${rtc.registryHomeUrl}dashboard`"
        variant="outline"
      />
      <UButton
        data-testid="entity-error-retry-btn"
        :label="$t('label.retry')"
        :to="localePath(`/${businessId}`)"
      />
    </div>
  </div>
</template>
