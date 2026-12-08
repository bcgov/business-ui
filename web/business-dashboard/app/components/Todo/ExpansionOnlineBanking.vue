<script setup lang="ts">
defineProps<{
  /** the filing's name */
  name: string
}>()

const accountStore = useConnectAccountStore()
const service = useDashboardService()

const STEPS = ['logIn', 'payee', 'accountNumber', 'processingTime', 'untilReceived', 'creditCard']

// the payee account number the bank asks for
const cfsAccountNumber = ref<string>()

onMounted(async () => {
  try {
    cfsAccountNumber.value = await service.getCfsAccountNumber(accountStore.currentAccount.id)
  } catch (e) {
    console.error('Failed to load the online banking account number.', e)
  }
})
</script>

<template>
  <div class="space-y-3">
    <p class="font-bold">
      {{ $t('todo.expansion.onlineBanking.title') }}
    </p>
    <p>{{ $t('todo.expansion.onlineBanking.status', { name }) }}</p>
    <ul class="ml-8 list-disc">
      <li v-for="step in STEPS" :key="step">
        <ConnectI18nHelper :name="name" :translation-path="`todo.expansion.onlineBanking.steps.${step}`" />
        <strong v-if="step === 'accountNumber'" data-testid="todo-expansion-cfs-account">
          {{ cfsAccountNumber }}
        </strong>
      </li>
    </ul>
  </div>
</template>
