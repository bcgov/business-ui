<template>
  <div class="flex items-center" data-testid="business-ledger-item-header-subtitle">
    <UIcon class="mr-1 size-4 text-warning" name="i-mdi-clock-outline" />
    <Divide>
      <span>{{ $t('label.PENDING') }}</span>
      <span>{{ $t('label.PAYMENTCOMPLETED') }}</span>
    </Divide>
  </div>
</template>
