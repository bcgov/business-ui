<script setup lang="ts">
import type { FormError, Form } from '@nuxt/ui'

const props = withDefaults(defineProps<{
  name?: string
  filingName?: string
  filingDate?: string
  maxLength?: number
}>(), {
  maxLength: 1932
})

const model = defineModel<DetailSchema>({ required: true })
const formRef = useTemplateRef<Form<DetailSchema>>('detail-form')
const formDetailTextareaId = useId()
const detailSchema = computed(() => getDetailSchema(props.maxLength))
const characterCount = computed(() => model.value?.detail?.length ?? 0)

const formError = computed<FormError | undefined>(() => {
  const errors = formRef.value?.getErrors()
  return errors?.find(e => e.name === 'detail')
})

defineExpose({
  formRef
})
</script>

<template>
  <UForm
    ref="detail-form"
    :schema="detailSchema"
    nested
    :name="props.name"
  >
    <div class="bg-white rounded">
      <ConnectFormFieldWrapper
        :label="$t('label.filingDetail')"
        :error="formError"
        padding-class="xy-default"
      >
        <div class="flex w-full flex-col gap-2">
          <ConnectI18nHelper
            v-if="props.filingName && props.filingDate"
            as="p"
            translation-path="text.correctionForFilingFiledOn"
            :filing="props.filingName"
            :date="props.filingDate"
          />
          <UFormField
            name="detail"
            eager-validation
            class="grow flex-1"
          >
            <template #default="{ error }">
              <ConnectTextarea
                :id="formDetailTextareaId"
                v-model="model.detail"
                :label="$t('text.detailInputLabel')"
                autoresize
              />
              <div
                v-if="!error"
                class="h-4 mt-1"
              />
            </template>
          </UFormField>
          <div
            class="text-right text-sm"
            :class="characterCount > props.maxLength ? 'text-error' : 'text-neutral'"
          >
            {{ characterCount }} / {{ props.maxLength }}
          </div>
        </div>
      </ConnectFormFieldWrapper>
    </div>
  </UForm>
</template>
