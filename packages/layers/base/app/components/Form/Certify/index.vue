<script setup lang="ts">
import type { FormError, Form } from '@nuxt/ui'

const props = defineProps<{
  name?: string
  entityType?: string
}>()

const certifySchema = getCertifySchema()

const model = defineModel<CertifySchema>({ required: true })

const formRef = useTemplateRef<Form<CertifySchema>>('certify-form')

const formError = computed<FormError | undefined>(() => {
  const errors = formRef.value?.getErrors()
  return errors?.find(e => e.name === 'isCertified')
})

const today = getToday()

defineExpose({
  formRef
})
</script>

<template>
  <div class="bg-shade rounded">
    <UForm
      ref="certify-form"
      class="bg-white rounded w-full"
      :schema="certifySchema"
      nested
      :name
    >
      <div class="padding-x-default pt-8 space-y-8">
        <h2 class="flex items-center gap-2.5 text-base border-b border-line-highlighted pb-4">
          <UIcon name="i-mdi-shield-check-outline" class="size-6 shrink-0 text-midnightBlue-900" />
          {{ $t('label.certify') }}
        </h2>
        <p>{{ $t('text.certifyDescription', { entityType: props.entityType || '[entity type]' }) }}</p>
      </div>
      <ConnectFieldset
        :label="$t('label.certifyConfirmation')"
        :error="formError"
        :show-error-msg="true"
        padding-class="padding-x-default py-8"
        data-testid="certify-section"
      >
        <UFormField
          name="isCertified"
          :ui="{
            error: 'sr-only'
          }"
        >
          <template #default>
            <div class="bg-shade rounded p-4">
              <UCheckbox
                v-model="model.isCertified"
                aria-describedby="certify-description"
                :ui="{ label: 'group-has-[button[aria-invalid=true]]:text-inherit' }"
                :label="$t('text.certifyIsAuthorized', { entitytype: props.entityType || '[entity type]' })"
              />
            </div>
            <div class="flex flex-col text-base gap-2 mt-4">
              <div>
                <span class="font-bold">{{ $t('label.date') }}:</span>
                {{ today }}
              </div>
              <ConnectI18nHelper
                id="certify-description"
                as="p"
                translation-path="text.offenceToMakeMisleadingStatement"
                :entitytype="props.entityType || '[entity type]'"
              />
            </div>
          </template>
        </UFormField>
      </ConnectFieldset>
    </UForm>
  </div>
</template>
