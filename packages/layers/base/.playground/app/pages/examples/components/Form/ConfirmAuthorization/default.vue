<script setup lang="ts">
import type { FormSubmitEvent, Form, FormError } from '@nuxt/ui'
import * as z from 'zod'

definePageMeta({
  layout: 'connect-auth',
  breadcrumbs: [{ to: '/', label: 'Examples' }, { label: 'Form Confirm Authorization' }]
})

const schema = z.object({
  entityType: z.string().min(1, $t('connect.validation.fieldRequired'))
})

type Schema = z.output<typeof schema>
type FullSchema = { confirmAuthorization: ConfirmAuthorizationSchema } & Schema

const staffFiling = ref(false)

const state = reactive<FullSchema>({
  entityType: 'Corporation',
  confirmAuthorization: {
    isAuthorized: false,
    completingParty: ''
  }
})

const formRef = useTemplateRef<Form<FullSchema>>('form-ref')

const entityTypeError = computed<FormError | undefined>(() => {
  const errors = formRef.value?.getErrors()
  return errors?.find(e => e.name?.startsWith('entityType'))
})

// loses typing here
// only accepts FormSubmitEvent<Schema> (not FullSchema)
// cast type to get type completion if necessary
async function onSubmit(event: FormSubmitEvent<unknown>) {
  const data = event.data as FullSchema
  console.info('Form data: ', data)
}
</script>

<template>
  <UForm
    ref="form-ref"
    :state="state"
    :schema="schema"
    novalidate
    class="py-10 flex flex-col gap-10 items-center"
    @submit="onSubmit"
    @error="onFormSubmitError"
  >
    <div class="w-full max-w-5xl bg-white rounded p-4 flex flex-col gap-6">
      <UCheckbox
        v-model="staffFiling"
        label="Staff filing on behalf of a client"
      />
      <ConnectFieldset label="Entity Type" :error="entityTypeError">
        <ConnectFormInput
          v-model="state.entityType"
          label="Entity Type"
          input-id="entity-type-input"
          name="entityType"
          required
        />
      </ConnectFieldset>
    </div>
    <div class="w-full max-w-5xl bg-white rounded pb-8">
      <div class="gap-6 flex flex-col">
        <FormConfirmAuthorization
          v-model="state.confirmAuthorization"
          :entity-type="state.entityType"
          :include-completing-party="staffFiling"
          name="confirmAuthorization"
        />
        <div class="flex gap-6 justify-end padding-x-default">
          <UButton type="submit" :label="$t('label.done')" />
          <UButton
            variant="outline"
            :label="$t('label.cancel')"
            @click="formRef?.clear()"
          />
        </div>
      </div>
    </div>
  </UForm>
</template>
