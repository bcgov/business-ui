<script setup lang="ts">
// the reusable template makes this multi-root, so attrs are bound to the rendered card explicitly
defineOptions({ inheritAttrs: false })

defineProps<{
  order?: number | string
  initializing: boolean
  /** Drops the numbered section title: one card with the field labelled "Staff Payment" */
  hideTitle?: boolean
}>()

const [DefinePaymentField, PaymentField] = createReusableTemplate<{ label: string }>()

const formRef = useTemplateRef<StaffPaymentFormRef>('staff-pay-ref')
const staffPayment = defineModel<StaffPaymentSchema>({ required: true })

defineExpose({
  setFocusOnError: () => formRef.value?.setFocusOnError(),
  formRef: formRef.value?.formRef
})
</script>

<template>
  <DefinePaymentField v-slot="{ label }">
    <ConnectFieldset
      :label
      orientation="horizontal"
      padding-class="xy-default"
      :show-error-msg="formRef?.formRef?.getErrors()[0]?.message === $t('validation.selectAPaymentOption')"
      :error="formRef?.formRef?.getErrors()[0]"
    >
      <StaffPayment
        ref="staff-pay-ref"
        v-model="staffPayment"
        :disabled="initializing"
        :show-priority="true"
        name="staffPayment"
        :enable-auto-reset="!initializing"
        :hide-no-option-error-text="true"
      />
    </ConnectFieldset>
  </DefinePaymentField>

  <div
    v-if="hideTitle"
    data-testid="staff-payment-section"
    class="bg-white rounded"
    v-bind="$attrs"
  >
    <PaymentField :label="$t('label.staffPayment')" />
  </div>
  <ConnectFieldset
    v-else
    data-testid="staff-payment-section"
    :label="order ? `${order}. ${$t('label.staffPayment')}` : $t('label.staffPayment')"
    body-variant="card"
    orientation="vertical"
    v-bind="$attrs"
  >
    <PaymentField :label="$t('label.payment')" />
  </ConnectFieldset>
</template>
