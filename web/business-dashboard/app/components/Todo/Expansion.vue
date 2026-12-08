<script setup lang="ts">
defineProps<{ todo: DashboardTodo }>()

const permissionsStore = useBusinessPermissionsStore()
const { businessName } = storeToRefs(useBusinessStore())

const hasContactInfo = computed(() => !permissionsStore.isAuthorized(AuthorizedAction.NO_CONTACT_INFO))

// a heading and two lines about where the payment stands
const PAYMENT_TEXTS: Partial<Record<TodoExpansion, string>> = {
  paymentPending: 'todo.expansion.paymentPending',
  paymentUnsuccessful: 'todo.expansion.paymentUnsuccessful'
}
</script>

<template>
  <div :data-testid="`todo-expansion-${todo.expansion}`">
    <TodoExpansionAffiliation
      v-if="todo.expansion === 'affiliation' && todo.affiliation"
      :additional-message="todo.affiliation.additionalMessage"
      :business-name="businessName || ''"
      :from-org-name="todo.affiliation.fromOrgName"
    />
    <TodoExpansionNameRequest
      v-else-if="todo.expansion === 'nameRequest' && todo.nameRequest"
      :name-request="todo.nameRequest"
    />
    <TodoExpansionOnlineBanking v-else-if="todo.expansion === 'onlineBanking'" :name="todo.displayName" />
    <TodoWarnings
      v-else-if="todo.expansion === 'conversion'"
      text-path="todo.expansion.conversion"
      :warnings="todo.warnings"
    />
    <div v-else-if="todo.expansion === 'correction'" class="space-y-3">
      <p>
        {{ $t('todo.expansion.correction.inReview') }}<br>
        {{ $t('todo.expansion.correction.processingTimes') }}
      </p>
      <template v-if="todo.comment">
        <p class="flex items-center gap-1 border-t border-line-muted pt-3">
          <UIcon name="i-mdi-message-text-outline" />
          {{ $t('label.detail') }}
        </p>
        <p class="whitespace-pre-line">
          {{ todo.comment }}
        </p>
      </template>
    </div>
    <div v-else-if="todo.expansion === 'changeRequested'" class="space-y-3">
      <p>{{ $t('todo.expansion.changeRequested') }}</p>
      <p class="rounded-sm bg-shade px-5 py-3" data-testid="todo-expansion-review-comment">
        {{ todo.latestReviewComment }}
      </p>
      <BusinessHelpContact />
    </div>
    <div v-else-if="todo.expansion === 'paid'" class="space-y-3">
      <p>{{ $t('text.paidButStillBeingProcessed', { name: todo.displayName }) }}</p>
      <template v-if="hasContactInfo">
        <p>{{ $t('text.ifThisIssueContinues') }}</p>
        <BusinessHelpContact hide-header />
      </template>
    </div>
    <div v-else-if="todo.expansion === 'paymentIncomplete'" class="space-y-3">
      <p class="font-bold">
        {{ $t('todo.expansion.paymentIncomplete', { title: todo.payError?.title }) }}
      </p>
      <!-- the pay api's description: html with links -->
      <p v-sanitize="todo.payError?.detail || ''" />
    </div>
    <div v-else-if="PAYMENT_TEXTS[todo.expansion!]" class="space-y-3">
      <p class="font-bold">
        {{ $t(`${PAYMENT_TEXTS[todo.expansion!]}.title`) }}
      </p>
      <p>{{ $t(`${PAYMENT_TEXTS[todo.expansion!]}.status`, { name: todo.displayName }) }}</p>
      <p>{{ $t(`${PAYMENT_TEXTS[todo.expansion!]}.next`) }}</p>
    </div>
  </div>
</template>
