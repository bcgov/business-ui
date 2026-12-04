<script setup lang="ts">
defineProps<{
  additionalMessage: string
  businessName: string
  fromOrgName: string
}>()

const ALLOWED_ACTIONS = ['directors', 'dissolution', 'annualReports', 'recordsOffice', 'otherAccounts']
</script>

<template>
  <div class="space-y-4">
    <p>{{ $t('todo.affiliation.request', { business: businessName }) }}</p>
    <p class="font-bold">
      {{ fromOrgName }}
    </p>
    <p>{{ $t('todo.affiliation.onlyIfRecognized') }}</p>
    <p>{{ $t('todo.affiliation.allows', { account: fromOrgName, business: businessName }) }}</p>
    <ul class="list-disc pl-5">
      <li v-for="action in ALLOWED_ACTIONS" :key="action">
        {{ $t(`todo.affiliation.allowed.${action}`) }}
      </li>
    </ul>
    <template v-if="additionalMessage">
      <p>{{ $t('todo.affiliation.requestorMessage') }}</p>
      <p data-testid="todo-expansion-affiliation-message">
        {{ additionalMessage }}
      </p>
    </template>
  </div>
</template>
