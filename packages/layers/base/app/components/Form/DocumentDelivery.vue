<script setup lang="ts">
import type { FormError, Form } from '@nuxt/ui'

const {
  name,
  registeredOfficeEmail = useNuxtApp().$i18n.t('label.notAvailable'),
  loading
} = defineProps<{
  name?: string
  registeredOfficeEmail?: string
  loading?: boolean
}>()

const schema = getDocumentDeliverySchema()

const model = defineModel<DocumentDeliverySchema>({ required: true })

const formRef = useTemplateRef<Form<DocumentDeliverySchema>>('doc-delivery-form')

const formError = computed<FormError | undefined>(() => {
  const errors = formRef.value?.getErrors()
  return errors && errors[0]
})

defineExpose({
  formRef
})
</script>

<template>
  <div class="bg-shade rounded" data-testid="document-delivery-section">
    <UForm
      ref="doc-delivery-form"
      class="bg-white rounded w-full padding-x-default py-8 space-y-8"
      :schema
      :name
      nested
    >
      <h2 class="flex items-center gap-2.5 text-base border-b border-line-highlighted pb-4">
        <UIcon name="i-ic-outline-task" class="size-6 shrink-0 text-midnightBlue-900" />
        {{ $t('label.documentDelivery') }}
      </h2>
      <div class="flex flex-col gap-6">
        <ConnectFormFieldWrapper
          :label="$t('officeType.registeredOffice')"
          orientation="horizontal"
          padding-class=""
        >
          <USkeleton v-if="loading" class="h-6 w-48" />
          <span v-else>{{ registeredOfficeEmail }}</span>
        </ConnectFormFieldWrapper>
        <ConnectFormFieldWrapper
          :label="$t('label.completingParty')"
          orientation="horizontal"
          padding-class=""
          :error="formError"
        >
          <ConnectFormInput
            v-model="model.completingPartyEmail"
            input-id="completing-party-email-input"
            :label="$t('label.emailAddressOpt')"
            name="completingPartyEmail"
          />
        </ConnectFormFieldWrapper>
      </div>
    </UForm>
  </div>
</template>
